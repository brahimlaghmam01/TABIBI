<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class HomeVisitTracking extends Model
{
    use HasFactory;

    public $timestamps = false;

    protected $table = 'home_visit_tracking';

    protected $fillable = [
        'home_visit_id',
        'latitude',
        'longitude',
        'recorded_at',
    ];

    protected $casts = [
        'latitude' => 'decimal:8',
        'longitude' => 'decimal:8',
        'recorded_at' => 'datetime',
    ];

    public function homeVisit()
    {
        return $this->belongsTo(HomeVisit::class);
    }
}

