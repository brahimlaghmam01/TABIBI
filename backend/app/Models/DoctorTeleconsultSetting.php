<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class DoctorTeleconsultSetting extends Model
{
    use HasFactory;

    protected $table = 'doctor_teleconsult_settings';

    protected $fillable = [
        'doctor_id',
        'is_available',
        'teleconsult_price',
        'session_duration_minutes',
        'video_enabled',
        'availability_schedule',
    ];

    protected $casts = [
        'is_available' => 'boolean',
        'teleconsult_price' => 'decimal:2',
        'video_enabled' => 'boolean',
        'availability_schedule' => 'array',
    ];

    public function doctor()
    {
        return $this->belongsTo(Doctor::class);
    }
}

