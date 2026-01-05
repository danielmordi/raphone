<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class VirtualNumber extends Model
{
    /** @use HasFactory<\Database\Factories\VirtualNumberFactory> */
    use HasFactory;

    /**
     * The attributes that are mass assignable.
     *
     * @var list<string>
     */
    protected $fillable = [
        'user_id',
        'phone_number',
        'twilio_sid',
        'country_code',
        'friendly_name',
        'is_active',
        'monthly_cost',
        'purchased_at',
        'expires_at',
    ];

    /**
     * Get the attributes that should be cast.
     *
     * @return array<string, string>
     */
    protected function casts(): array
    {
        return [
            'is_active' => 'boolean',
            'monthly_cost' => 'decimal:2',
            'purchased_at' => 'datetime',
            'expires_at' => 'datetime',
        ];
    }

    /**
     * Get the user that owns the virtual number.
     */
    public function user(): \Illuminate\Database\Eloquent\Relations\BelongsTo
    {
        return $this->belongsTo(User::class);
    }

    /**
     * Get the calls made with this virtual number.
     */
    public function calls(): \Illuminate\Database\Eloquent\Relations\HasMany
    {
        return $this->hasMany(Call::class);
    }

    /**
     * Get the messages sent with this virtual number.
     */
    public function messages(): \Illuminate\Database\Eloquent\Relations\HasMany
    {
        return $this->hasMany(Message::class);
    }

    /**
     * Get the full phone number in E.164 format (country_code + phone_number).
     */
    public function getFullNumberAttribute(): string
    {
        $countryCode = ltrim($this->country_code, '+');
        $phoneNumber = ltrim($this->phone_number, '+');

        return '+'.$countryCode.$phoneNumber;
    }
}
