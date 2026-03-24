<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class AppointmentLocation extends Model
{
    use HasFactory;

    protected $fillable = [
        'appointment_id',
        'type',
        'address',
        'city',
        'district',
        'building',
        'floor',
        'apartment',
        'latitude',
        'longitude',
        'instructions',
        'contact_phone',
        'is_saved',
    ];

    protected $casts = [
        'latitude' => 'decimal:8',
        'longitude' => 'decimal:8',
        'is_saved' => 'boolean',
    ];

    // Location type constants
    const TYPE_CABINET = 'cabinet';
    const TYPE_DOMICILE = 'domicile';
    const TYPE_ONLINE = 'online';

    /**
     * Get the appointment this location belongs to
     */
    public function appointment()
    {
        return $this->belongsTo(Appointment::class);
    }

    /**
     * Get the user (patient) who set this location
     */
    public function user()
    {
        return $this->hasOneThrough(User::class, Appointment::class, 'id', 'id')
            ->join('appointments', 'users.id', '=', 'appointments.patient_id')
            ->whereColumn('appointment_locations.appointment_id', 'appointments.id');
    }

    /**
     * Get formatted full address
     */
    public function getFullAddressAttribute()
    {
        $parts = array_filter([
            $this->address,
            $this->building,
            $this->floor,
            $this->apartment,
            $this->district,
            $this->city,
        ]);

        return implode(', ', $parts);
    }

    /**
     * Get Google Maps URL
     */
    public function getGoogleMapsUrlAttribute()
    {
        if ($this->latitude && $this->longitude) {
            return "https://www.google.com/maps?q={$this->latitude},{$this->longitude}";
        }
        
        if ($this->full_address) {
            return "https://www.google.com/maps?q=" . urlencode($this->full_address);
        }
        
        return null;
    }

    /**
     * Check if this is a domicile location
     */
    public function isDomicile()
    {
        return $this->type === self::TYPE_DOMICILE;
    }

    /**
     * Check if this is an online consultation
     */
    public function isOnline()
    {
        return $this->type === self::TYPE_ONLINE;
    }

    /**
     * Check if this is at a cabinet
     */
    public function isCabinet()
    {
        return $this->type === self::TYPE_CABINET;
    }

    /**
     * Scope to filter by type
     */
    public function scopeOfType($query, $type)
    {
        return $query->where('type', $type);
    }

    /**
     * Scope for domicile locations
     */
    public function scopeDomicile($query)
    {
        return $query->where('type', self::TYPE_DOMICILE);
    }

    /**
     * Scope for online locations
     */
    public function scopeOnline($query)
    {
        return $query->where('type', self::TYPE_ONLINE);
    }

    /**
     * Scope for cabinet locations
     */
    public function scopeCabinet($query)
    {
        return $query->where('type', self::TYPE_CABINET);
    }

    /**
     * Scope for saved locations
     */
    public function scopeSaved($query)
    {
        return $query->where('is_saved', true);
    }

    /**
     * Scope to filter by city
     */
    public function scopeInCity($query, $city)
    {
        return $query->where('city', $city);
    }

    /**
     * Get saved locations for a user
     */
    public static function getSavedLocationsForUser($userId)
    {
        return self::whereHas('appointment', function ($query) use ($userId) {
            $query->where('patient_id', $userId);
        })
        ->saved()
        ->orderBy('created_at', 'desc')
        ->get();
    }
}

