<?php

namespace App\Http\Controllers;

use App\Http\Requests\PurchaseVirtualNumberRequest;
use App\Http\Requests\SearchVirtualNumberRequest;
use App\Models\CreditTransaction;
use App\Models\NowPaymentsPayment;
use App\Models\OpayPayment;
use App\Models\VirtualNumber;
use App\Services\NowPaymentsService;
use App\Services\OpayService;
use App\Services\TwilioService;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response as InertiaResponse;

class VirtualNumberController extends Controller
{
    public function __construct(
        protected TwilioService $twilio,
        protected NowPaymentsService $nowPayments,
        protected OpayService $opay
    ) {}

    /**
     * Display a listing of the resource.
     */
    public function index(\Illuminate\Http\Request $request): InertiaResponse
    {
        return Inertia::render('settings/virtual-numbers', [
            'numbers' => $request->user()->virtualNumbers,
            'balance' => $request->user()->credits_balance,
        ]);
    }

    /**
     * Search for available virtual numbers.
     */
    public function search(SearchVirtualNumberRequest $request): \Illuminate\Http\JsonResponse
    {
        $countryCode = $request->input('country_code', 'US');
        $areaCode = $request->input('area_code');

        $options = [];
        if ($areaCode) {
            $options['area_code'] = $areaCode;
        }

        $numbers = $this->twilio->searchAvailableNumbers($countryCode, $options);

        return response()->json([
            'numbers' => $numbers,
        ]);
    }

    /**
     * Purchase a virtual number.
     */
    public function store(PurchaseVirtualNumberRequest $request): \Symfony\Component\HttpFoundation\Response
    {
        $user = $request->user();
        $phoneNumber = $request->input('phone_number');
        $countryCode = $request->input('country_code');
        $type = $request->input('type');
        $duration = (int) $request->input('duration', 3);
        $paymentMethod = $request->input('payment_method', 'credits');

        // Calculate cost based on country and type + 1 markup
        $prices = $this->twilio->getPricesForCountry($countryCode);
        $basePrice = $prices[$type] ?? ($type === 'local' ? 1.15 : 2.00);
        $monthlyCost = round($basePrice + 1, 2);

        // Apply duration multiplier
        $totalCost = round($monthlyCost * $duration, 2);

        if ($paymentMethod === 'credits') {
            return $this->purchaseWithCredits($user, $phoneNumber, $countryCode, $type, $duration, $monthlyCost, $totalCost);
        }

        if ($paymentMethod === 'opay') {
            return $this->purchaseWithOpay($user, $phoneNumber, $countryCode, $type, $duration, $monthlyCost, $totalCost);
        }

        // Default: NowPayments (crypto)
        return $this->purchaseWithNowPayments($user, $phoneNumber, $countryCode, $type, $duration, $monthlyCost, $totalCost);
    }

    /**
     * Purchase virtual number with credits.
     */
    protected function purchaseWithCredits($user, string $phoneNumber, string $countryCode, string $type, int $duration, float $monthlyCost, float $totalCost): \Symfony\Component\HttpFoundation\Response
    {
        if ($user->credits_balance < $totalCost) {
            return back()->with('error', "Insufficient credits. This number costs \${$totalCost} for {$duration} month(s). Please top up your balance.");
        }

        return DB::transaction(function () use ($user, $phoneNumber, $totalCost, $monthlyCost, $duration) {
            $twilioNumber = $this->twilio->purchaseNumber($phoneNumber);

            if (! $twilioNumber) {
                return back()->with('error', 'Failed to purchase number from Twilio. Please try again.');
            }

            // Deduct credits
            $balanceBefore = $user->credits_balance;
            $user->decrement('credits_balance', $totalCost);
            $user->refresh();

            CreditTransaction::create([
                'user_id' => $user->id,
                'transaction_type' => 'usage',
                'amount' => -$totalCost,
                'description' => "Purchase of virtual number {$phoneNumber} for {$duration} month(s)",
                'balance_before' => $balanceBefore,
                'balance_after' => $user->credits_balance,
            ]);

            VirtualNumber::create([
                'user_id' => $user->id,
                'phone_number' => $twilioNumber->phoneNumber,
                'twilio_sid' => $twilioNumber->sid,
                'country_code' => $twilioNumber->isoCountry ?? 'US',
                'friendly_name' => $twilioNumber->friendlyName,
                'is_active' => true,
                'monthly_cost' => $monthlyCost,
                'purchased_at' => now(),
                'expires_at' => now()->addMonths($duration),
            ]);

            return redirect()->route('settings.virtual-numbers.index')->with('success', "Number {$phoneNumber} purchased successfully!");
        });
    }

    /**
     * Purchase virtual number with NowPayments (crypto).
     */
    protected function purchaseWithNowPayments($user, string $phoneNumber, string $countryCode, string $type, int $duration, float $monthlyCost, float $totalCost): \Symfony\Component\HttpFoundation\Response
    {
        $orderId = 'VN_'.Str::random(10);

        $paymentData = [
            'price_amount' => $totalCost,
            'price_currency' => 'usd',
            'order_id' => $orderId,
            'order_description' => "Purchase of virtual number {$phoneNumber} for {$duration} month(s)",
            'ipn_callback_url' => route('payments.nowpayments.webhook'),
            'success_url' => route('settings.virtual-numbers.index', ['success' => 1]),
            'cancel_url' => route('settings.virtual-numbers.index', ['cancel' => 1]),
        ];

        $payment = $this->nowPayments->createInvoice($paymentData);

        if (! $payment) {
            return back()->with('error', 'Failed to initiate crypto payment. Please try again later.');
        }

        NowPaymentsPayment::create([
            'user_id' => $user->id,
            'payment_id' => $payment->id ?? null,
            'order_id' => $orderId,
            'price_amount' => $totalCost,
            'price_currency' => 'USD',
            'pay_amount' => $payment->pay_amount ?? null,
            'pay_currency' => $payment->pay_currency ?? null,
            'pay_address' => $payment->pay_address ?? null,
            'status' => 'waiting',
            'type' => 'virtual_number',
            'payload' => [
                'phone_number' => $phoneNumber,
                'country_code' => $countryCode,
                'type' => $type,
                'duration' => $duration,
                'monthly_cost' => $monthlyCost,
            ],
        ]);

        return Inertia::location($payment->invoice_url);
    }

    /**
     * Purchase virtual number with OPay.
     */
    protected function purchaseWithOpay($user, string $phoneNumber, string $countryCode, string $type, int $duration, float $monthlyCost, float $totalCost): \Symfony\Component\HttpFoundation\Response
    {
        $reference = 'VN_'.Str::random(10);

        // Convert USD to NGN (approximate rate - you may want to use real-time rates)
        $amountNgn = $totalCost * 1600;

        $paymentData = [
            'reference' => $reference,
            'amount' => $amountNgn,
            'product_name' => "Virtual Number: {$phoneNumber}",
            'product_description' => "Purchase of virtual number {$phoneNumber} for {$duration} month(s)",
            'phone' => $user->phone ?? '',
            'email' => $user->email,
            'user_id' => (string) $user->id,
            'user_name' => $user->name ?? '',
            'callback_url' => route('payments.opay.webhook'),
            'return_url' => route('settings.virtual-numbers.index', ['success' => 1]),
        ];

        $payment = $this->opay->initiatePayment($paymentData);

        if (! $payment['success']) {
            return back()->with('error', $payment['message'] ?? 'Failed to initiate OPay payment. Please try again later.');
        }

        OpayPayment::create([
            'user_id' => $user->id,
            'reference' => $reference,
            'order_no' => $payment['order_no'] ?? null,
            'amount' => $amountNgn,
            'currency' => 'NGN',
            'status' => 'PENDING',
            'type' => 'virtual_number',
            'payload' => [
                'phone_number' => $phoneNumber,
                'country_code' => $countryCode,
                'type' => $type,
                'duration' => $duration,
                'monthly_cost' => $monthlyCost,
            ],
        ]);

        return Inertia::location($payment['payment_url']);
    }
}
