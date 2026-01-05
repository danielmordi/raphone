<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\VirtualNumber>
 */
class VirtualNumberFactory extends Factory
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
            'phone_number' => $this->faker->e164PhoneNumber(),
            'twilio_sid' => 'PN'.$this->faker->sha1(),
            'country_code' => $this->faker->countryCode(),
            'friendly_name' => $this->faker->city().' Number',
            'is_active' => true,
            'monthly_cost' => 1.50,
            'purchased_at' => now(),
            'expires_at' => now()->addMonths(3),
        ];
    }
}
