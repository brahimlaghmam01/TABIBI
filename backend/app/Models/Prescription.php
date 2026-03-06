<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Prescription extends Model
{
    use HasFactory;

    protected $fillable = [
        'prescription_number',
        'doctor_id',
        'patient_id',
        'teleconsultation_id',
        'home_visit_id',
        'appointment_id',
        'prescription_date',
        'valid_until',
        'diagnosis',
        'medical_recommendations',
        'pdf_path',
        'qr_code',
        'is_verified',
        'email_sent',
        'email_sent_at',
    ];

    protected $casts = [
        'prescription_date' => 'date',
        'valid_until' => 'date',
        'is_verified' => 'boolean',
        'email_sent' => 'boolean',
        'email_sent_at' => 'datetime',
    ];

    public function doctor()
    {
        return $this->belongsTo(Doctor::class);
    }

    public function patient()
    {
        return $this->belongsTo(User::class, 'patient_id');
    }

    public function teleconsultation()
    {
        return $this->belongsTo(Teleconsultation::class);
    }

    public function homeVisit()
    {
        return $this->belongsTo(HomeVisit::class);
    }

    public function appointment()
    {
        return $this->belongsTo(Appointment::class);
    }

    public function items()
    {
        return $this->hasMany(PrescriptionItem::class)->orderBy('sort_order');
    }

    public function verifications()
    {
        return $this->hasMany(PrescriptionVerification::class);
    }

    public static function generateNumber(): string
    {
        $prefix = 'RX';
        $date = date('Ymd');
        $random = strtoupper(substr(uniqid(), -6));
        return "{$prefix}{$date}{$random}";
    }
}

