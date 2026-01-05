<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Call>
 */
class CallFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        return [
            'user_id' => \App\Models\User::factory(),
            'virtual_number_id' => \App\Models\VirtualNumber::factory(),
            'contact_phone' => $this->faker->e164PhoneNumber(),
            'call_direction' => $this->faker->randomElement(['inbound', 'outbound']),
            'duration_seconds' => $this->faker->numberBetween(0, 3600),
            'status' => 'completed',
            'twilio_call_sid' => 'CA'.$this->faker->sha1(),
            'started_at' => now(),
            'ended_at' => now()->addMinutes(5),
        ];
    }
}
