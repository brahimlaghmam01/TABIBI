<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class PasswordReset extends Model
{
    public $timestamps = false;

    protected $fillable = [
        'email',
        'token',
        'created_at',
    ];

    protected $casts = [
        'created_at' => 'datetime',
    ];

    /**
     * Find token by email and token
     */
    public static function findValidToken($email, $token)
    {
        $reset = static::where('email', $email)
            ->where('token', $token)
            ->first();

        if (!$reset) {
            return null;
        }

        // Check if token is expired (60 minutes)
        if ($reset->created_at->diffInMinutes(now()) > 60) {
            // Delete expired token
            $reset->delete();
            return null;
        }

        return $reset;
    }

    /**
     * Delete all tokens for an email
     */
    public static function deleteByEmail($email)
    {
        static::where('email', $email)->delete();
    }
}

