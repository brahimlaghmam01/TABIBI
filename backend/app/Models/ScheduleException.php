<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ScheduleException extends Model
{
    use HasFactory;

    protected $fillable = [
        'doctor_id',
        'date',
        'end_date',
        'start_time',
        'end_time',
        'type',
        'reason',
        'recurrence',
        'recurrence_end_date',
    ];

    protected $casts = [
        'date' => 'date',
        'end_date' => 'date',
        'start_time' => 'datetime:H:i',
        'end_time' => 'datetime:H:i',
        'recurrence_end_date' => 'date',
    ];

    // Exception type constants
    const TYPE_UNAVAILABLE = 'unavailable';
    const TYPE_HOLIDAY = 'holiday';
    const TYPE_SICK_LEAVE = 'sick_leave';
    const TYPE_SPECIAL_HOURS = 'special_hours';
    const TYPE_MEETING = 'meeting';
    const TYPE_OTHER = 'other';

    // Recurrence constants
    const RECURRENCE_NONE = 'none';
    const RECURRENCE_DAILY = 'daily';
    const RECURRENCE_WEEKLY = 'weekly';
    const RECURRENCE_MONTHLY = 'monthly';

    /**
     * Get the doctor this exception belongs to
     */
    public function doctor()
    {
        return $this->belongsTo(Doctor::class);
    }

    /**
     * Check if this exception is active on a specific date
     */
    public function isActiveOn($date)
    {
        $checkDate = \Carbon\Carbon::parse($date);
        
        if ($this->end_date) {
            return $checkDate->betweenIncluded($this->date, $this->end_date);
        }
        
        return $checkDate->isSameDay($this->date);
    }

    /**
     * Check if this exception affects a specific time on a date
     */
    public function affectsTime($date, $time)
    {
        if (!$this->isActiveOn($date)) {
            return false;
        }

        // If it's an all-day exception
        if (!$this->start_time && !$this->end_time) {
            return true;
        }

        // Check if time falls within the exception time range
        $checkTime = \Carbon\Carbon::parse($time);
        
        if ($this->start_time && $this->end_time) {
            return $checkTime->betweenIncluded($this->start_time, $this->end_time);
        }

        return false;
    }

    /**
     * Get formatted time range
     */
    public function getTimeRangeAttribute()
    {
        if ($this->start_time && $this->end_time) {
            return $this->start_time->format('H:i') . ' - ' . $this->end_time->format('H:i');
        }
        
        return null;
    }

    /**
     * Get formatted date range
     */
    public function getDateRangeAttribute()
    {
        if ($this->end_date && !$this->end_date->isSameDay($this->date)) {
            return $this->date->format('Y-m-d') . ' - ' . $this->end_date->format('Y-m-d');
        }
        
        return $this->date->format('Y-m-d');
    }

    /**
     * Scope for unavailable type
     */
    public function scopeUnavailable($query)
    {
        return $query->where('type', self::TYPE_UNAVAILABLE);
    }

    /**
     * Scope for holidays
     */
    public function scopeHolidays($query)
    {
        return $query->where('type', self::TYPE_HOLIDAY);
    }

    /**
     * Scope for a specific date range
     */
    public function scopeInDateRange($query, $startDate, $endDate)
    {
        return $query->where(function ($q) use ($startDate, $endDate) {
            $q->whereBetween('date', [$startDate, $endDate])
              ->orWhereBetween('end_date', [$startDate, $endDate])
              ->orWhere(function ($q2) use ($startDate, $endDate) {
                  $q2->where('date', '<=', $startDate)
                     ->where(function ($q3) use ($endDate) {
                         $q3->whereNull('end_date')
                            ->orWhere('end_date', '>=', $endDate);
                     });
              });
        });
    }

    /**
     * Scope for doctor's exceptions
     */
    public function scopeForDoctor($query, $doctorId)
    {
        return $query->where('doctor_id', $doctorId);
    }

    /**
     * Check if doctor is available on a specific date/time
     */
    public static function isDoctorAvailable($doctorId, $date, $time = null)
    {
        $exceptions = self::forDoctor($doctorId)
            ->where(function ($query) use ($date) {
                $query->where('date', $date)
                    ->orWhere(function ($q) use ($date) {
                        $q->where('date', '<=', $date)
                          ->where(function ($q2) use ($date) {
                              $q2->whereNull('end_date')
                                 ->orWhere('end_date', '>=', $date);
                          });
                    });
            })
            ->get();

        foreach ($exceptions as $exception) {
            if ($time) {
                if ($exception->affectsTime($date, $time)) {
                    return false;
                }
            } else {
                // Check if any exception makes the entire day unavailable
                if ($exception->type === self::TYPE_UNAVAILABLE || 
                    $exception->type === self::TYPE_HOLIDAY ||
                    $exception->type === self::TYPE_SICK_LEAVE) {
                    if (!$exception->start_time && !$exception->end_time) {
                        return false;
                    }
                }
            }
        }

        return true;
    }
}

