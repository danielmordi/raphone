<?php

use App\Models\User;
use App\Models\VirtualNumber;
use App\Services\TwilioService;
use Illuminate\Foundation\Testing\RefreshDatabase;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\mock;

uses(RefreshDatabase::class);

it('can view virtual numbers page', function () {
    $user = User::factory()->create();

    actingAs($user)
        ->get(route('settings.virtual-numbers.index'))
        ->assertOk();
});

it('can search for virtual numbers', function () {
    $user = User::factory()->create();

    mock(TwilioService::class)
        ->shouldReceive('searchAvailableNumbers')
        ->once()
        ->andReturn([
            ['phoneNumber' => '+1234567890', 'friendlyName' => '(123) 456-7890', 'locality' => 'New York', 'region' => 'NY'],
        ]);

    actingAs($user)
        ->get(route('settings.virtual-numbers.search', ['country_code' => 'US']))
        ->assertJsonCount(1, 'numbers')
        ->assertJsonFragment(['phoneNumber' => '+1234567890']);
});

it('can search for virtual numbers with empty area code', function () {
    $user = User::factory()->create();

    mock(TwilioService::class)
        ->shouldReceive('searchAvailableNumbers')
        ->once()
        ->andReturn([
            ['phoneNumber' => '+1234567890', 'friendlyName' => '(123) 456-7890', 'locality' => 'New York', 'region' => 'NY'],
        ]);

    actingAs($user)
        ->get(route('settings.virtual-numbers.search', ['country_code' => 'US', 'area_code' => '']))
        ->assertJsonCount(1, 'numbers')
        ->assertOk();
});

it('can purchase a virtual number', function () {
    $user = User::factory()->create(['credits_balance' => 10.00]);

    $twilio = mock(TwilioService::class);
    $twilio->shouldReceive('getPricesForCountry')
        ->once()
        ->andReturn(['local' => 1.15]);
    $twilio->shouldReceive('purchaseNumber')
        ->once()
        ->andReturn((object) [
            'phoneNumber' => '+1234567890',
            'sid' => 'PN123',
            'friendlyName' => '(123) 456-7890',
            'isoCountry' => 'US',
        ]);

    actingAs($user)
        ->post(route('settings.virtual-numbers.store'), [
            'phone_number' => '+1234567890',
            'country_code' => 'US',
            'type' => 'local',
            'duration' => 3,
            'payment_method' => 'credits',
        ])
        ->assertRedirect(route('settings.virtual-numbers.index'));

    expect(VirtualNumber::count())->toBe(1);
    expect($user->fresh()->credits_balance)->toBe('3.55');
});

it('cannot purchase a virtual number with insufficient credits', function () {
    /** @var \App\Models\User $user */
    $user = User::factory()->create(['credits_balance' => 1.00]);

    $twilio = mock(TwilioService::class);
    $twilio->shouldReceive('getPricesForCountry')
        ->once()
        ->andReturn(['local' => 1.15]);

    actingAs($user)
        ->from(route('settings.virtual-numbers.index'))
        ->post(route('settings.virtual-numbers.store'), [
            'phone_number' => '+1234567890',
            'country_code' => 'US',
            'type' => 'local',
            'duration' => 3,
            'payment_method' => 'credits',
        ])
        ->assertRedirect(route('settings.virtual-numbers.index'))
        ->assertSessionHas('error');

    expect(VirtualNumber::count())->toBe(0);
});

it('cannot purchase a virtual number with invalid duration', function () {
    $user = User::factory()->create(['credits_balance' => 10.00]);

    actingAs($user)
        ->post(route('settings.virtual-numbers.store'), [
            'phone_number' => '+1234567890',
            'country_code' => 'US',
            'type' => 'local',
            'duration' => 1,
            'payment_method' => 'credits',
        ])
        ->assertSessionHasErrors(['duration']);
});
