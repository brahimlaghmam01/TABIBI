<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class DoctorHomeVisitSetting extends Model
{
    use HasFactory;

    protected $fillable = [
        'doctor_id',
        'is_available',
        'home_visit_price',
        'max_distance_km',
        'availability_schedule',
    ];

    protected $casts = [
        'is_available' => 'boolean',
        'home_visit_price' => 'decimal:2',
        'availability_schedule' => 'array',
    ];

    public function doctor()
    {
        return $this->belongsTo(Doctor::class);
    }
}

