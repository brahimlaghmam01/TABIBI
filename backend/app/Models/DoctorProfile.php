<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class DoctorProfile extends Model
{
    use HasFactory;

    protected $fillable = [
        'doctor_id',
        'cabinet_name',
        'cabinet_address',
        'cabinet_city',
        'cabinet_phone',
        'cabinet_latitude',
        'cabinet_longitude',
        'offers_online_consultation',
        'online_link',
        'online_platform',
        'certifications',
        'education',
        'languages',
        'specializations',
        'years_experience',
        'previous_hospitals',
        'awards',
        'publications',
        'professional_memberships',
        'license_number',
        'license_issued_by',
        'website',
        'facebook',
        'instagram',
        'accepts_new_patients',
        'show_in_search',
    ];

    protected $casts = [
        'cabinet_latitude' => 'decimal:8',
        'cabinet_longitude' => 'decimal:8',
        'offers_online_consultation' => 'boolean',
        'certifications' => 'array',
        'education' => 'array',
        'languages' => 'array',
        'specializations' => 'array',
        'previous_hospitals' => 'array',
        'awards' => 'array',
        'publications' => 'array',
        'professional_memberships' => 'array',
        'accepts_new_patients' => 'boolean',
        'show_in_search' => 'boolean',
    ];

    /**
     * Get the doctor this profile belongs to
     */
    public function doctor()
    {
        return $this->belongsTo(Doctor::class);
    }

    /**
     * Get the associated user (through doctor)
     */
    public function user()
    {
        return $this->hasOneThrough(User::class, Doctor::class);
    }

    /**
     * Get formatted languages
     */
    public function getLanguagesListAttribute()
    {
        if (is_array($this->languages)) {
            return implode(', ', $this->languages);
        }
        return $this->languages;
    }

    /**
     * Get certifications list
     */
    public function getCertificationsListAttribute()
    {
        if (is_array($this->certifications)) {
            return $this->certifications;
        }
        return [];
    }

    /**
     * Get education list
     */
    public function getEducationListAttribute()
    {
        if (is_array($this->education)) {
            return $this->education;
        }
        return [];
    }

    /**
     * Check if doctor offers home visits
     */
    public function offersHomeVisits()
    {
        return $this->doctor && $this->doctor->homeVisitSetting !== null;
    }

    /**
     * Check if doctor offers online consultation
     */
    public function hasOnlineConsultation()
    {
        return $this->offers_online_consultation && $this->online_link;
    }

    /**
     * Get online consultation platform name
     */
    public function getOnlinePlatformNameAttribute()
    {
        return match ($this->online_platform) {
            'zoom' => 'Zoom',
            'google_meet' => 'Google Meet',
            'microsoft_teams' => 'Microsoft Teams',
            'skype' => 'Skype',
            'whatsapp' => 'WhatsApp',
            default => 'Online',
        };
    }

    /**
     * Scope to filter by city
     */
    public function scopeInCity($query, $city)
    {
        return $query->where('cabinet_city', $city);
    }

    /**
     * Scope to filter accepting new patients
     */
    public function scopeAcceptingNewPatients($query)
    {
        return $query->where('accepts_new_patients', true);
    }

    /**
     * Scope to filter visible in search
     */
    public function scopeVisible($query)
    {
        return $query->where('show_in_search', true);
    }

    /**
     * Scope to filter offering online consultation
     */
    public function scopeOfferingOnline($query)
    {
        return $query->where('offers_online_consultation', true);
    }
}

