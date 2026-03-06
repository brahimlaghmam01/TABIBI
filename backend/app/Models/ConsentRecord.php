<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ConsentRecord extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'consent_type',
        'related_type',
        'related_id',
        'consent_text',
        'ip_address',
        'user_agent',
        'given_at',
        'revoked_at',
    ];

    protected $casts = [
        'given_at' => 'datetime',
        'revoked_at' => 'datetime',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function isActive()
    {
        return is_null($this->revoked_at);
    }
}

