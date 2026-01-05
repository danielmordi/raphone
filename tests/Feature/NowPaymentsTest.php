<?php

use App\Models\NowPaymentsPayment;
use App\Models\User;
use App\Models\VirtualNumber;
use App\Services\NowPaymentsService;
use App\Services\TwilioService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Config;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\mock;
use function Pest\Laravel\postJson;

uses(RefreshDatabase::class);

beforeEach(function () {
    Config::set('services.nowpayments.api_key', 'test-api-key');
    Config::set('services.nowpayments.ipn_secret', 'test-ipn-secret');
});

it('can initiate a top-up payment', function () {
    $user = User::factory()->create();

    mock(NowPaymentsService::class)
        ->shouldReceive('createInvoice')
        ->once()
        ->andReturn((object) [
            'id' => 'PAY-123',
            'invoice_url' => 'https://nowpayments.io/invoice/123',
        ]);

    $response = actingAs($user)
        ->post(route('settings.top-up.store'), ['amount' => 15, 'payment_method' => 'nowpayments'], ['X-Inertia' => 'true']);

    if ($response->status() === 302) {
        $response->assertRedirect('https://nowpayments.io/invoice/123');
    } else {
        $response->assertStatus(409)
            ->assertHeader('X-Inertia-Location', 'https://nowpayments.io/invoice/123');
    }

    expect(NowPaymentsPayment::count())->toBe(1);
    $payment = NowPaymentsPayment::first();
    expect($payment->price_amount)->toBe('15.00');
    expect($payment->type)->toBe('topup');
});

it('can handle successful top-up IPN', function () {
    $user = User::factory()->create(['credits_balance' => 5.00]);
    $payment = NowPaymentsPayment::create([
        'user_id' => $user->id,
        'payment_id' => 'PAY-123',
        'order_id' => 'ORDER-123',
        'price_amount' => 10.00,
        'price_currency' => 'USD',
        'pay_amount' => 0.001,
        'pay_currency' => 'BTC',
        'pay_address' => 'bc1test',
        'status' => 'waiting',
        'type' => 'topup',
    ]);

    $data = [
        'payment_id' => 'PAY-123',
        'payment_status' => 'finished',
        'pay_amount' => 0.001,
        'pay_currency' => 'BTC',
    ];

    mock(NowPaymentsService::class)
        ->shouldReceive('verifyIpn')
        ->once()
        ->andReturn(true);

    postJson(route('payments.nowpayments.webhook'), $data, [
        'x-nowpayments-sig' => 'fake-sig',
    ])->assertOk();

    expect($user->fresh()->credits_balance)->toBe('15.00');
    expect($payment->fresh()->status)->toBe('finished');
    expect($payment->fresh()->processed_at)->not->toBeNull();
});

it('can initiate direct virtual number purchase via NowPayments', function () {
    $user = User::factory()->create();

    $twilio = mock(TwilioService::class);
    $twilio->shouldReceive('getPricesForCountry')->andReturn(['local' => 1.15]);

    mock(NowPaymentsService::class)
        ->shouldReceive('createInvoice')
        ->once()
        ->andReturn((object) [
            'id' => 'PAY-NUM-123',
            'invoice_url' => 'https://nowpayments.io/invoice/num123',
        ]);

    $response = actingAs($user)
        ->post(route('settings.virtual-numbers.store'), [
            'phone_number' => '+1234567890',
            'country_code' => 'US',
            'type' => 'local',
            'duration' => 6,
            'payment_method' => 'nowpayments',
        ], ['X-Inertia' => 'true']);

    if ($response->status() === 302) {
        $response->assertRedirect('https://nowpayments.io/invoice/num123');
    } else {
        $response->assertStatus(409)
            ->assertHeader('X-Inertia-Location', 'https://nowpayments.io/invoice/num123');
    }

    expect(NowPaymentsPayment::count())->toBe(1);
    $payment = NowPaymentsPayment::first();
    expect($payment->type)->toBe('virtual_number');
    expect($payment->payload['duration'])->toBe(6);
});

it('can handle direct number purchase IPN', function () {
    $user = User::factory()->create();
    $payment = NowPaymentsPayment::create([
        'user_id' => $user->id,
        'payment_id' => 'PAY-NUM-123',
        'order_id' => 'ORDER-NUM-123',
        'price_amount' => 6.45,
        'price_currency' => 'USD',
        'pay_amount' => 0.0005,
        'pay_currency' => 'BTC',
        'pay_address' => 'bc1test-num',
        'status' => 'waiting',
        'type' => 'virtual_number',
        'payload' => [
            'phone_number' => '+1234567890',
            'country_code' => 'US',
            'type' => 'local',
            'duration' => 3,
            'monthly_cost' => 2.15,
        ],
    ]);

    $data = [
        'payment_id' => 'PAY-NUM-123',
        'payment_status' => 'finished',
    ];

    mock(NowPaymentsService::class)
        ->shouldReceive('verifyIpn')
        ->once()
        ->andReturn(true);

    $twilio = mock(TwilioService::class);
    $twilio->shouldReceive('purchaseNumber')
        ->once()
        ->andReturn((object) [
            'phoneNumber' => '+1234567890',
            'sid' => 'PN123',
            'friendlyName' => '(123) 456-7890',
            'isoCountry' => 'US',
        ]);

    postJson(route('payments.nowpayments.webhook'), $data, [
        'x-nowpayments-sig' => 'fake-sig',
    ])->assertOk();

    expect(VirtualNumber::count())->toBe(1);
    $vn = VirtualNumber::first();
    expect($vn->phone_number)->toBe('+1234567890');
    expect($vn->expires_at->isAfter(now()->addMonths(2)))->toBeTrue();
    expect($payment->fresh()->processed_at)->not->toBeNull();
});
