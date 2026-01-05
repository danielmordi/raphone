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
        Schema::create('calls', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->cascadeOnDelete();
            $table->foreignId('virtual_number_id')->constrained()->cascadeOnDelete();
            $table->string('contact_phone');
            $table->enum('call_direction', ['inbound', 'outbound']);
            $table->integer('duration_seconds')->default(0);
            $table->enum('status', ['queued', 'ringing', 'in-progress', 'completed', 'failed', 'no-answer', 'busy', 'declined', 'canceled']);
            $table->decimal('cost_deducted', 10, 2)->default(0);
            $table->string('twilio_call_sid')->unique()->nullable();
            $table->string('country_code')->nullable();
            $table->string('recording_url')->nullable();
            $table->text('notes')->nullable();
            $table->timestamp('started_at');
            $table->timestamp('ended_at')->nullable();
            $table->timestamp('created_at')->useCurrent();

            $table->index('user_id');
            $table->index('virtual_number_id');
            $table->index('started_at');
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('calls');
    }
};
