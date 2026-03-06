<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Teleconsultation extends Model
{
    use HasFactory;

    protected $fillable = [
        'doctor_id',
        'patient_id',
        'scheduled_at',
        'duration_minutes',
        'price',
        'status',
        'room_id',
        'patient_symptoms',
        'doctor_notes',
        'diagnosis',
        'patient_consent',
        'consent_given_at',
        'started_at',
        'ended_at',
        'cancellation_reason',
    ];

    protected $casts = [
        'scheduled_at' => 'datetime',
        'price' => 'decimal:2',
        'patient_consent' => 'boolean',
        'consent_given_at' => 'datetime',
        'started_at' => 'datetime',
        'ended_at' => 'datetime',
    ];

    const STATUS_SCHEDULED = 'scheduled';
    const STATUS_IN_PROGRESS = 'in_progress';
    const STATUS_COMPLETED = 'completed';
    const STATUS_CANCELLED = 'cancelled';
    const STATUS_NO_SHOW = 'no_show';

    public function doctor()
    {
        return $this->belongsTo(Doctor::class);
    }

    public function patient()
    {
        return $this->belongsTo(User::class, 'patient_id');
    }

    public function chats()
    {
        return $this->hasMany(ConsultationChat::class);
    }

    public function files()
    {
        return $this->hasMany(ConsultationFile::class);
    }

    public function prescription()
    {
        return $this->hasOne(Prescription::class);
    }
}

