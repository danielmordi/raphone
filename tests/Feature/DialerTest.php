<?php

use App\Models\User;
use App\Models\VirtualNumber;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia as Assert;

use function Pest\Laravel\actingAs;
use function Pest\Laravel\get;

uses(RefreshDatabase::class);

it('renders the dialer page with virtual numbers', function () {
    $user = User::factory()->create();
    $activeNumber = VirtualNumber::factory()->create([
        'user_id' => $user->id,
        'phone_number' => '+15550001111',
        'is_active' => true,
    ]);
    $inactiveNumber = VirtualNumber::factory()->create([
        'user_id' => $user->id,
        'phone_number' => '+15550002222',
        'is_active' => false,
    ]);

    actingAs($user);

    $response = get(route('dialer'));

    $response->assertStatus(200);
    $response->assertInertia(fn (Assert $page) => $page
        ->component('dialer')
        ->has('virtualNumbers', 1)
        ->where('virtualNumbers.0.phone_number', '+15550001111')
    );
});
