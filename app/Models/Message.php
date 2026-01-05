<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Message extends Model
{
    /** @use HasFactory<\Database\Factories\MessageFactory> */
    use HasFactory;

    const UPDATED_AT = null;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'user_id',
        'virtual_number_id',
        'contact_phone',
        'message_direction',
        'body',
        'cost_deducted',
        'twilio_message_sid',
        'country_code',
        'status',
        'sent_at',
        'delivered_at',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'cost_deducted' => 'decimal:2',
            'sent_at' => 'datetime',
            'delivered_at' => 'datetime',
        ];
    }

    /**
     * Get the user that owns the message.
     */
    public function user(): \Illuminate\Database\Eloquent\Relations\BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the virtual number used for the message.
     */
    public function virtualNumber(): \Illuminate\Database\Eloquent\Relations\BelongsTo
    {
        return $this->belongsTo(VirtualNumber::class);
    }

    /**
     * Get the credit transaction for this message.
     */
    public function creditTransaction(): \Illuminate\Database\Eloquent\Relations\HasOne
    {
        return $this->hasOne(CreditTransaction::class, 'related_message_id');
    }
}
