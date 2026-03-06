<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class PrescriptionVerification extends Model
{
    use HasFactory;

    protected $fillable = [
        'prescription_id',
        'verified_by',
        'ip_address',
        'user_agent',
    ];

    public function prescription()
    {
        return $this->belongsTo(Prescription::class);
    }
}

