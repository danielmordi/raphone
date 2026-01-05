<?php

use App\Services\TwilioService;
use Illuminate\Support\Facades\Config;

it('generates a valid access token', function () {
    // Mock configuration
    Config::set('services.twilio.sid', 'AC' . str_repeat('0', 32));
    Config::set('services.twilio.api_key', 'SK' . str_repeat('0', 32));
    Config::set('services.twilio.api_secret', 'secret' . str_repeat('0', 20));
    Config::set('services.twilio.app_sid', 'AP' . str_repeat('0', 32));

    $service = new TwilioService();
    $token = $service->generateAccessToken('test_identity');

    expect($token)->toBeString();
    expect(strlen($token))->toBeGreaterThan(20);
});

it('throws exception if credentials are not configured', function () {
    Config::set('services.twilio.sid', null);

    $service = new TwilioService();

    $service->generateAccessToken('test_identity');
})->throws(Exception::class, 'Twilio credentials (SID, API Key, API Secret) are not configured.');

it('throws exception if api key equals account sid', function () {
    $sid = 'AC' . str_repeat('0', 32);
    Config::set('services.twilio.sid', $sid);
    Config::set('services.twilio.api_key', $sid); // Invalid: same as SID
    Config::set('services.twilio.api_secret', 'some_secret');

    $service = new TwilioService();

    $service->generateAccessToken('test_identity');
})->throws(Exception::class, 'Twilio API Key cannot be the same as Account SID');
