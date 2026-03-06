<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Doctor extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'specialty',
        'bio',
        'bio_fr',
        'price',
        'address',
        'city',
        'latitude',
        'longitude',
        'experience_years',
        'is_featured',
        'is_verified',
        'rating',
        'total_reviews',
    ];

    protected $casts = [
        'price' => 'decimal:2',
        'latitude' => 'decimal:8',
        'longitude' => 'decimal:8',
        'is_featured' => 'boolean',
        'is_verified' => 'boolean',
        'rating' => 'decimal:2',
    ];

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function schedules()
    {
        return $this->hasMany(DoctorSchedule::class);
    }

    public function appointments()
    {
        return $this->hasMany(Appointment::class);
    }

    public function blockedDates()
    {
        return $this->hasMany(DoctorBlockedDate::class);
    }

    public function reviews()
    {
        return $this->hasMany(Review::class);
    }

    public function subscription()
    {
        return $this->hasOne(Subscription::class);
    }

    public function homeVisitSetting()
    {
        return $this->hasOne(DoctorHomeVisitSetting::class);
    }

    public function coverageAreas()
    {
        return $this->hasMany(DoctorCoverageArea::class);
    }

    public function homeVisits()
    {
        return $this->hasMany(HomeVisit::class);
    }

    public function teleconsultSetting()
    {
        return $this->hasOne(DoctorTeleconsultSetting::class);
    }

    public function teleconsultations()
    {
        return $this->hasMany(Teleconsultation::class);
    }

    public function prescriptions()
    {
        return $this->hasMany(Prescription::class);
    }
}

