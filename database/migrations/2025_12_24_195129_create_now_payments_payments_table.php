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
        Schema::create('now_payments_payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->string('payment_id')->unique()->nullable();
            $table->string('order_id')->unique();
            $table->decimal('price_amount', 10, 2);
            $table->string('price_currency', 10)->default('USD');
            $table->decimal('pay_amount', 20, 10)->nullable();
            $table->string('pay_currency', 10)->nullable();
            $table->string('pay_address')->nullable();
            $table->string('status')->default('waiting');
            $table->string('type')->default('topup'); // topup, virtual_number
            $table->json('payload')->nullable();
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('now_payments_payments');
    }
};
