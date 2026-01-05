<?php

use App\Http\Controllers\ContactController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\DialerController;
use App\Http\Controllers\HomeController;
use App\Http\Controllers\MessageController;
use App\Http\Controllers\SettingsController;
use GuzzleHttp\Client;
use GuzzleHttp\Psr7\Request;
use Illuminate\Support\Facades\Route;

Route::get('/', [HomeController::class, 'index'])->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', [DashboardController::class, 'index'])->name('dashboard');
    Route::get('dialer', [DialerController::class, 'dialer'])->name('dialer');
    Route::get('messages', [MessageController::class, 'messages'])->name('messages');
    Route::get('contacts', [ContactController::class, 'contacts'])->name('contacts');
    Route::post('contacts', [ContactController::class, 'store'])->name('contacts.store');
    Route::get('settings', [SettingsController::class, 'settings'])->name('settings');

    Route::prefix('settings')->name('settings.')->group(function () {
        Route::get('virtual-numbers', [\App\Http\Controllers\VirtualNumberController::class, 'index'])->name('virtual-numbers.index');
        Route::get('virtual-numbers/search', [\App\Http\Controllers\VirtualNumberController::class, 'search'])->name('virtual-numbers.search');
        Route::post('virtual-numbers', [\App\Http\Controllers\VirtualNumberController::class, 'store'])->name('virtual-numbers.store');

        Route::get('top-up', [\App\Http\Controllers\TopUpController::class, 'index'])->name('top-up.index');
        Route::post('top-up', [\App\Http\Controllers\TopUpController::class, 'store'])->name('top-up.store');
    });
});

Route::post('webhooks/nowpayments', [\App\Http\Controllers\TopUpController::class, 'webhook'])->name('payments.nowpayments.webhook');
Route::post('webhooks/opay', [\App\Http\Controllers\TopUpController::class, 'opayWebhook'])->name('payments.opay.webhook');

require __DIR__.'/settings.php';

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('voice/token', [\App\Http\Controllers\VoiceController::class, 'getToken'])->name('voice.token');
    Route::get('voice/calls', [\App\Http\Controllers\VoiceController::class, 'index'])->name('voice.calls.index');
});

Route::post('webhooks/twilio/sms', function () {
    return response('<Response></Response>', 200)->header('Content-Type', 'text/xml');
})->name('twilio.incoming.sms');

Route::post('webhooks/twilio/voice', [\App\Http\Controllers\VoiceController::class, 'handleIncoming'])->name('twilio.incoming.call');
Route::post('webhooks/twilio/voice/status', [\App\Http\Controllers\VoiceController::class, 'handleStatus'])->name('twilio.voice.status');

Route::get('min-payment-amount', function () {
    $client = new Client;
    $headers = [
        'x-api-key' => config('services.nowpayments.api_key'),
    ];
    $request = new Request('GET', 'https://api.nowpayments.io/v1/min-amount?currency_from=usd&currency_to=usdt&fiat_equivalent=usd&is_fixed_rate=False&is_fee_paid_by_user=False', $headers);
    $res = $client->sendAsync($request)->wait();
    echo $res->getBody();
})->name('min-payment-amount');
