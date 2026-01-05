<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class NowPaymentsPayment extends Model
{
    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'user_id',
        'payment_id',
        'order_id',
        'price_amount',
        'price_currency',
        'pay_amount',
        'pay_currency',
        'pay_address',
        'status',
        'type',
        'payload',
        'processed_at',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'price_amount' => 'decimal:2',
            'pay_amount' => 'decimal:10',
            'payload' => 'array',
            'processed_at' => 'datetime',
        ];
    }

    /**
     * Get the user that owns the payment.
     */
    public function user(): \Illuminate\Database\Eloquent\Relations\BelongsTo
    {
        return $this->belongsTo(User::class);
    }
}
