<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('virtual_numbers', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->string('phone_number')->unique();
            $table->string('twilio_sid')->unique()->nullable();
            $table->string('country_code');
            $table->string('friendly_name')->nullable();
            $table->boolean('is_active')->default(true);
            $table->decimal('monthly_cost', 10, 2)->default(9.99);
            $table->timestamp('purchased_at')->nullable()->useCurrent();
            $table->timestamp('expires_at')->nullable();
            $table->timestamps();

            $table->index('user_id');
            $table->index('phone_number');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('virtual_numbers');
    }
};
