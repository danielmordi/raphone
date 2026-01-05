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
        Schema::create('messages', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('virtual_number_id')->constrained()->cascadeOnDelete();
            $table->string('contact_phone');
            $table->enum('message_direction', ['inbound', 'outbound']);
            $table->text('body');
            $table->decimal('cost_deducted', 10, 2)->default(0);
            $table->string('twilio_message_sid')->unique()->nullable();
            $table->string('country_code')->nullable();
            $table->enum('status', ['sent', 'failed', 'received', 'pending']);
            $table->timestamp('sent_at')->nullable();
            $table->timestamp('delivered_at')->nullable();
            $table->timestamp('created_at')->useCurrent();

            $table->index('user_id');
            $table->index('virtual_number_id');
            $table->index('created_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('messages');
    }
};
