<?php

namespace App\Http\Controllers;

use App\Http\Requests\TopUpRequest;
use App\Models\CreditTransaction;
use App\Models\NowPaymentsPayment;
use App\Models\OpayPayment;
use App\Models\VirtualNumber;
use App\Services\NowPaymentsService;
use App\Services\OpayService;
use App\Services\TwilioService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Inertia\Inertia;
use Inertia\Response as InertiaResponse;

class TopUpController extends Controller
{
    public function __construct(
        protected NowPaymentsService $nowPayments,
        protected OpayService $opay,
        protected TwilioService $twilio
    ) {}

    /**
     * Display the top-up page.
     */
    public function index(): InertiaResponse
    {
        /** @var \App\Models\User $user */
        $user = Auth::user();

        return Inertia::render('settings/top-up', [
            'balance' => $user->credits_balance,
            'recentTransactions' => $user->creditTransactions()
                ->latest()
                ->limit(5)
                ->get(),
        ]);
    }

    /**
     * Initiate a top-up payment.
     */
    public function store(TopUpRequest $request): \Symfony\Component\HttpFoundation\Response
    {
        $user = $request->user();
        $amount = $request->input('amount');
        $paymentMethod = $request->input('payment_method');

        if ($paymentMethod === 'opay') {
            return $this->initiateOpayPayment($user, $amount);
        }

        return $this->initiateNowPaymentsPayment($user, $amount);
    }

    /**
     * Initiate NowPayments (crypto) payment.
     */
    protected function initiateNowPaymentsPayment($user, float $amount): \Symfony\Component\HttpFoundation\Response
    {
        $orderId = 'TOPUP_'.Str::random(10);

        $paymentData = [
            'price_amount' => $amount,
            'price_currency' => 'usd',
            'order_id' => $orderId,
            'order_description' => "Credit Top Up for user {$user->email}",
            'ipn_callback_url' => route('payments.nowpayments.webhook'),
            'success_url' => route('settings.top-up.index', ['success' => 1]),
            'cancel_url' => route('settings.top-up.index', ['cancel' => 1]),
        ];

        $payment = $this->nowPayments->createInvoice($paymentData);

        if (! $payment) {
            return back()->with('error', 'Failed to initiate payment. Please try again later.');
        }

        NowPaymentsPayment::create([
            'user_id' => $user->id,
            'payment_id' => $payment->id ?? null,
            'order_id' => $orderId,
            'price_amount' => $amount,
            'price_currency' => 'USD',
            'pay_amount' => $payment->pay_amount ?? null,
            'pay_currency' => $payment->pay_currency ?? null,
            'pay_address' => $payment->pay_address ?? null,
            'status' => 'waiting',
            'type' => 'topup',
        ]);

        return Inertia::location($payment->invoice_url);
    }

    /**
     * Initiate OPay payment.
     */
    protected function initiateOpayPayment($user, float $amount): \Symfony\Component\HttpFoundation\Response
    {
        $reference = 'TOPUP_'.Str::random(10);

        $paymentData = [
            'reference' => $reference,
            'amount' => $amount,
            'product_name' => 'RapHone Credit Top Up',
            'product_description' => "Credit Top Up for user {$user->email}",
            'phone' => $user->phone ?? '',
            'email' => $user->email,
            'user_id' => (string) $user->id,
            'user_name' => $user->name ?? '',
            'callback_url' => route('payments.opay.webhook'),
            'return_url' => route('settings.top-up.index', ['success' => 1]),
        ];

        $payment = $this->opay->initiatePayment($paymentData);

        if (! $payment['success']) {
            return back()->with('error', $payment['message'] ?? 'Failed to initiate OPay payment. Please try again later.');
        }

        OpayPayment::create([
            'user_id' => $user->id,
            'reference' => $reference,
            'order_no' => $payment['order_no'] ?? null,
            'amount' => $amount,
            'currency' => 'NGN',
            'status' => 'PENDING',
            'type' => 'topup',
        ]);

        return Inertia::location($payment['payment_url']);
    }

    /**
     * Handle NowPayments IPN Webhook.
     */
    public function webhook(Request $request)
    {
        $signature = $request->header('x-nowpayments-sig');
        $data = $request->all();

        if (! $signature || ! $this->nowPayments->verifyIpn($data, $signature)) {
            Log::warning('NowPayments Webhook: Invalid Signature', ['data' => $data]);

            return response()->json(['message' => 'Invalid signature'], 400);
        }

        $paymentId = $data['payment_id'] ?? null;
        $status = $data['payment_status'] ?? null;

        if (! $paymentId || ! $status) {
            return response()->json(['message' => 'Missing data'], 400);
        }

        $payment = NowPaymentsPayment::where('payment_id', $paymentId)->first();

        if (! $payment) {
            Log::warning('NowPayments Webhook: Payment Not Found', ['payment_id' => $paymentId]);

            return response()->json(['message' => 'Payment not found'], 404);
        }

        // Update status
        $payment->status = $status;
        $payment->save();

        if ($status === 'finished') {
            return $this->processNowPayment($payment);
        }

        return response()->json(['message' => 'Status updated']);
    }

    /**
     * Handle OPay Webhook/Callback.
     */
    public function opayWebhook(Request $request)
    {
        $data = $request->all();

        Log::info('OPay Webhook Received', ['data' => $data]);

        $reference = $data['data']['reference'] ?? $data['reference'] ?? null;
        $status = $data['data']['status'] ?? $data['status'] ?? null;

        if (! $reference || ! $status) {
            return response()->json(['message' => 'Missing data'], 400);
        }

        $payment = OpayPayment::where('reference', $reference)->first();

        if (! $payment) {
            Log::warning('OPay Webhook: Payment Not Found', ['reference' => $reference]);

            return response()->json(['message' => 'Payment not found'], 404);
        }

        // Update status
        $payment->status = $status;
        $payment->save();

        if ($status === 'SUCCESS' || $status === 'SUCCESSFUL') {
            return $this->processOpayPayment($payment);
        }

        return response()->json(['message' => 'Status updated']);
    }

    /**
     * Process the finished NowPayments payment.
     */
    protected function processNowPayment(NowPaymentsPayment $payment)
    {
        if ($payment->processed_at) {
            return response()->json(['message' => 'Already processed']);
        }

        return DB::transaction(function () use ($payment) {
            $user = $payment->user;

            if ($payment->type === 'topup') {
                $balanceBefore = $user->credits_balance;
                $user->increment('credits_balance', $payment->price_amount);
                $user->refresh();

                CreditTransaction::create([
                    'user_id' => $user->id,
                    'transaction_type' => 'purchase',
                    'amount' => $payment->price_amount,
                    'description' => "Credit Top Up (NowPayments #{$payment->payment_id})",
                    'balance_before' => $balanceBefore,
                    'balance_after' => $user->credits_balance,
                ]);
            } elseif ($payment->type === 'virtual_number') {
                $payload = $payment->payload;
                $phoneNumber = $payload['phone_number'];
                $duration = $payload['duration'];
                $monthlyCost = $payload['monthly_cost'];

                $twilioNumber = $this->twilio->purchaseNumber($phoneNumber);

                if ($twilioNumber) {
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
                } else {
                    Log::error('NowPayments Webhook: Failed to purchase Twilio number after payment', [
                        'payment_id' => $payment->payment_id,
                        'phone_number' => $phoneNumber,
                    ]);
                }
            }

            $payment->update(['processed_at' => now()]);

            return response()->json(['message' => 'Processed successfully']);
        });
    }

    /**
     * Process the successful OPay payment.
     */
    protected function processOpayPayment(OpayPayment $payment)
    {
        if ($payment->processed_at) {
            return response()->json(['message' => 'Already processed']);
        }

        return DB::transaction(function () use ($payment) {
            $user = $payment->user;

            // Convert NGN to USD (approximation - you may want to use actual exchange rates)
            $usdAmount = $payment->amount / 1600; // Approximate NGN to USD rate

            if ($payment->type === 'topup') {
                $balanceBefore = $user->credits_balance;
                $user->increment('credits_balance', $usdAmount);
                $user->refresh();

                CreditTransaction::create([
                    'user_id' => $user->id,
                    'transaction_type' => 'purchase',
                    'amount' => $usdAmount,
                    'description' => "Credit Top Up (OPay #{$payment->reference})",
                    'balance_before' => $balanceBefore,
                    'balance_after' => $user->credits_balance,
                ]);
            } elseif ($payment->type === 'virtual_number') {
                $payload = $payment->payload;
                $phoneNumber = $payload['phone_number'];
                $duration = $payload['duration'];
                $monthlyCost = $payload['monthly_cost'];

                $twilioNumber = $this->twilio->purchaseNumber($phoneNumber);

                if ($twilioNumber) {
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
                } else {
                    Log::error('OPay Webhook: Failed to purchase Twilio number after payment', [
                        'reference' => $payment->reference,
                        'phone_number' => $phoneNumber,
                    ]);
                }
            }

            $payment->update(['processed_at' => now()]);

            return response()->json(['message' => 'Processed successfully']);
        });
    }
}
