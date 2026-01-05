<?php

use App\Models\Call;
use App\Models\User;
use App\Models\VirtualNumber;
use App\Services\TwilioService;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Mockery\MockInterface;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\getJson;
use function Pest\Laravel\post;
use function Pest\Laravel\postJson;

uses(RefreshDatabase::class);

it('handles incoming PSTN calls by routing to browser client', function () {
    $user = User::factory()->create();
    $virtualNumber = VirtualNumber::factory()->create([
        'user_id' => $user->id,
        'phone_number' => '+15550002222',
    ]);

    $response = post(route('twilio.incoming.call'), [
        'To' => '+15550002222',
        'From' => '+15550009999',
        'CallSid' => 'CA456',
    ]);

    $response->assertSuccessful()
        ->assertHeader('Content-Type', 'text/xml; charset=utf-8');

    expect($response->getContent())->toContain('<Dial>')
        ->toContain('<Client>user_'.$user->id.'</Client>');

    $this->assertDatabaseHas('calls', [
        'user_id' => $user->id,
        'twilio_call_sid' => 'CA456',
        'call_direction' => 'inbound',
    ]);
});

it('handles outgoing WebRTC calls and dials destination', function () {
    $user = User::factory()->create();
    $virtualNumber = VirtualNumber::factory()->create([
        'user_id' => $user->id,
        'phone_number' => '+15550001234',
    ]);

    $response = post(route('twilio.incoming.call'), [
        'From' => 'client:user_'.$user->id,
        'To' => '+15550009999',
        'FromVirtualNumber' => '+15550001234',
        'CallSid' => 'CA_WEBRTC_123',
    ]);

    $response->assertSuccessful()
        ->assertHeader('Content-Type', 'text/xml; charset=utf-8');

    expect($response->getContent())->toContain('<Dial callerId="+15550001234">')
        ->toContain('<Number>+15550009999</Number>');

    $this->assertDatabaseHas('calls', [
        'user_id' => $user->id,
        'twilio_call_sid' => 'CA_WEBRTC_123',
        'status' => 'initiated',
        'call_direction' => 'outbound',
    ]);
});


it('updates call status on callback', function () {
    $call = Call::factory()->create([
        'twilio_call_sid' => 'CA123',
        'status' => 'ringing',
    ]);

    $response = postJson(route('twilio.voice.status'), [
        'CallSid' => 'CA123',
        'CallStatus' => 'completed',
        'CallDuration' => '65',
    ]);

    $response->assertStatus(200);

    $call->refresh();
    expect($call->status)->toBe('completed')
        ->and($call->duration_seconds)->toBe(65);
});

it('returns call logs for authenticated user', function () {
    $user = User::factory()->create();
    Call::factory()->count(5)->create(['user_id' => $user->id]);

    actingAs($user);

    $response = getJson(route('voice.calls.index'));

    $response->assertStatus(200)
        ->assertJsonCount(5, 'data');
});

it('handles outgoing WebRTC calls when database number lacks plus prefix', function () {
    $user = User::factory()->create();
    // Create virtual number WITHOUT '+' prefix
    $virtualNumber = VirtualNumber::factory()->create([
        'user_id' => $user->id,
        'phone_number' => '15550001234',
    ]);

    $response = post(route('twilio.incoming.call'), [
        'From' => 'client:user_'.$user->id,
        'To' => '+15550009999',
        'FromVirtualNumber' => '+15550001234', // Request HAS '+' prefix
        'CallSid' => 'CA_WEBRTC_FUZZY',
    ]);

    $response->assertSuccessful();

    expect($response->getContent())->toContain('<Dial callerId="+15550001234">');

    $this->assertDatabaseHas('calls', [
        'user_id' => $user->id,
        'twilio_call_sid' => 'CA_WEBRTC_FUZZY',
        'virtual_number_id' => $virtualNumber->id,
    ]);
});
