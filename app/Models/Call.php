<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Call extends Model
{
    /** @use HasFactory<\Database\Factories\CallFactory> */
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
        'call_direction',
        'duration_seconds',
        'status',
        'cost_deducted',
        'twilio_call_sid',
        'country_code',
        'recording_url',
        'notes',
        'started_at',
        'ended_at',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'duration_seconds' => 'integer',
            'cost_deducted' => 'decimal:2',
            'started_at' => 'datetime',
            'ended_at' => 'datetime',
        ];
    }

    /**
     * Get the user that owns the call.
     */
    public function user(): \Illuminate\Database\Eloquent\Relations\BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the virtual number used for the call.
     */
    public function virtualNumber(): \Illuminate\Database\Eloquent\Relations\BelongsTo
    {
        return $this->belongsTo(VirtualNumber::class);
    }

    /**
     * Get the credit transaction for this call.
     */
    public function creditTransaction(): \Illuminate\Database\Eloquent\Relations\HasOne
    {
        return $this->hasOne(CreditTransaction::class, 'related_call_id');
    }
}
