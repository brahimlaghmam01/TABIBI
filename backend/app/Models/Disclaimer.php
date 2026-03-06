<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Disclaimer extends Model
{
    use HasFactory;

    const TYPE_TELECONSULTATION = 'teleconsultation';
    const TYPE_HOME_VISIT = 'home_visit';
    const TYPE_PRESCRIPTION = 'prescription';
    const TYPE_GENERAL = 'general';
    const TYPE_PRIVACY = 'privacy';
    const TYPE_TERMS = 'terms';

    protected $fillable = [
        'type',
        'title_ar',
        'title_fr',
        'content_ar',
        'content_fr',
        'is_required',
        'is_active',
        'sort_order',
    ];

    protected $casts = [
        'is_required' => 'boolean',
        'is_active' => 'boolean',
    ];

    public function acceptances()
    {
        return $this->hasMany(DisclaimerAcceptance::class);
    }

    public function getTitleAttribute()
    {
        $locale = app()->getLocale();
        return $locale === 'ar' ? $this->title_ar : $this->title_fr;
    }

    public function getContentAttribute()
    {
        $locale = app()->getLocale();
        return $locale === 'ar' ? $this->content_ar : $this->content_fr;
    }
}

