<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class HomeVisit extends Model
{
    use HasFactory;

    protected $fillable = [
        'doctor_id',
        'patient_id',
        'city',
        'neighborhood',
        'full_address',
        'latitude',
        'longitude',
        'requested_date',
        'requested_time',
        'estimated_arrival',
        'price',
        'status',
        'patient_notes',
        'cancellation_reason',
        'accepted_at',
        'started_at',
        'completed_at',
    ];

    protected $casts = [
        'requested_date' => 'date',
        'price' => 'decimal:2',
        'latitude' => 'decimal:8',
        'longitude' => 'decimal:8',
        'accepted_at' => 'datetime',
        'started_at' => 'datetime',
        'completed_at' => 'datetime',
    ];

    const STATUS_PENDING = 'pending';
    const STATUS_ACCEPTED = 'accepted';
    const STATUS_ON_THE_WAY = 'on_the_way';
    const STATUS_ARRIVED = 'arrived';
    const STATUS_COMPLETED = 'completed';
    const STATUS_CANCELLED = 'cancelled';

    public function doctor()
    {
        return $this->belongsTo(Doctor::class);
    }

    public function patient()
    {
        return $this->belongsTo(User::class, 'patient_id');
    }

    public function tracking()
    {
        return $this->hasMany(HomeVisitTracking::class);
    }

    public function latestTracking()
    {
        return $this->hasOne(HomeVisitTracking::class)->latest('recorded_at');
    }

    public function prescription()
    {
        return $this->hasOne(Prescription::class);
    }
}

