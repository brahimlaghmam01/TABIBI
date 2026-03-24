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

    /**
     * Relationships
     */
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

    /**
     * New relationships
     */
    public function profile()
    {
        return $this->hasOne(DoctorProfile::class);
    }

    public function scheduleExceptions()
    {
        return $this->hasMany(ScheduleException::class);
    }

    public function payments()
    {
        return $this->hasMany(Payment::class);
    }

    public function completedPayments()
    {
        return $this->hasMany(Payment::class)->where('status', Payment::STATUS_COMPLETED);
    }

    /**
     * Get total earnings from completed payments
     */
    public function getTotalEarnings()
    {
        return $this->completedPayments()
            ->selectRaw('SUM(amount) as total')
            ->value('total') ?? 0;
    }

    /**
     * Get earnings for a specific period
     */
    public function getEarningsForPeriod($startDate, $endDate)
    {
        return $this->completedPayments()
            ->whereBetween('paid_at', [$startDate, $endDate])
            ->selectRaw('SUM(amount) as total')
            ->value('total') ?? 0;
    }

    /**
     * Get monthly earnings for charts
     */
    public function getMonthlyEarnings($months = 6)
    {
        return $this->completedPayments()
            ->selectRaw('MONTH(paid_at) as month, SUM(amount) as total')
            ->where('paid_at', '>=', now()->subMonths($months))
            ->groupBy('month')
            ->orderBy('month')
            ->get();
    }

    /**
     * Get patient count (unique patients)
     */
    public function getUniquePatientCount()
    {
        return $this->appointments()
            ->where('status', Appointment::STATUS_COMPLETED)
            ->distinct('patient_id')
            ->count('patient_id');
    }

    /**
     * Get upcoming appointments count
     */
    public function getUpcomingAppointmentsCount()
    {
        return $this->appointments()
            ->whereIn('status', [Appointment::STATUS_PENDING, Appointment::STATUS_CONFIRMED])
            ->where('appointment_date', '>=', now()->toDateString())
            ->count();
    }

    /**
     * Scope for verified doctors
     */
    public function scopeVerified($query)
    {
        return $query->where('is_verified', true);
    }

    /**
     * Scope for featured doctors
     */
    public function scopeFeatured($query)
    {
        return $query->where('is_featured', true);
    }

    /**
     * Scope for doctors in a specific city
     */
    public function scopeInCity($query, $city)
    {
        return $query->where('city', $city);
    }

    /**
     * Scope for doctors with a specific specialty
     */
    public function scopeOfSpecialty($query, $specialty)
    {
        return $query->where('specialty', $specialty);
    }
}

