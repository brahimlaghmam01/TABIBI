<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class DisclaimerAcceptance extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'disclaimer_id',
        'accepted_at',
        'ip_address',
        'user_agent',
    ];

    protected $casts = [
        'accepted_at' => 'datetime',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function disclaimer()
    {
        return $this->belongsTo(Disclaimer::class);
    }
}

