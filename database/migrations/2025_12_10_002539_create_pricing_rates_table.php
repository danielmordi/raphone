<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('pricing_rates', function (Blueprint $table) {
            $table->id();
            $table->string('country_code')->unique();
            $table->string('country_name');
            $table->decimal('call_rate_per_minute', 10, 4)->default(0.02);
            $table->decimal('sms_rate_per_message', 10, 4)->default(0.0067);
            $table->timestamp('updated_at')->nullable();

            $table->index('country_code');
        });

        // Seed initial pricing data
        DB::table('pricing_rates')->insert([
            ['country_code' => 'US', 'country_name' => 'United States', 'call_rate_per_minute' => 0.02, 'sms_rate_per_message' => 0.0067],
            ['country_code' => 'CA', 'country_name' => 'Canada', 'call_rate_per_minute' => 0.02, 'sms_rate_per_message' => 0.0067],
            ['country_code' => 'GB', 'country_name' => 'United Kingdom', 'call_rate_per_minute' => 0.02, 'sms_rate_per_message' => 0.0067],
            ['country_code' => 'AU', 'country_name' => 'Australia', 'call_rate_per_minute' => 0.02, 'sms_rate_per_message' => 0.0075],
            ['country_code' => 'IN', 'country_name' => 'India', 'call_rate_per_minute' => 0.02, 'sms_rate_per_message' => 0.0050],
            ['country_code' => 'BR', 'country_name' => 'Brazil', 'call_rate_per_minute' => 0.02, 'sms_rate_per_message' => 0.0080],
            ['country_code' => 'MX', 'country_name' => 'Mexico', 'call_rate_per_minute' => 0.02, 'sms_rate_per_message' => 0.0067],
            ['country_code' => 'DE', 'country_name' => 'Germany', 'call_rate_per_minute' => 0.02, 'sms_rate_per_message' => 0.0067],
            ['country_code' => 'FR', 'country_name' => 'France', 'call_rate_per_minute' => 0.02, 'sms_rate_per_message' => 0.0067],
            ['country_code' => 'JP', 'country_name' => 'Japan', 'call_rate_per_minute' => 0.02, 'sms_rate_per_message' => 0.0080],
        ]);
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('pricing_rates');
    }
};
