<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class DoctorCoverageArea extends Model
{
    use HasFactory;

    protected $fillable = [
        'doctor_id',
        'city',
        'neighborhood',
        'latitude',
        'longitude',
        'radius_km',
        'is_active',
    ];

    protected $casts = [
        'is_active' => 'boolean',
        'latitude' => 'decimal:8',
        'longitude' => 'decimal:8',
    ];

    public function doctor()
    {
        return $this->belongsTo(Doctor::class);
    }
}

