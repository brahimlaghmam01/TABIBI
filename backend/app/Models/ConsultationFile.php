<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class ConsultationFile extends Model
{
    use HasFactory;

    protected $fillable = [
        'teleconsultation_id',
        'uploaded_by',
        'filename',
        'original_name',
        'file_path',
        'file_type',
        'file_size',
        'category',
        'description',
    ];

    const CATEGORY_MEDICAL_REPORT = 'medical_report';
    const CATEGORY_LAB_RESULT = 'lab_result';
    const CATEGORY_IMAGING = 'imaging';
    const CATEGORY_PRESCRIPTION = 'prescription';
    const CATEGORY_OTHER = 'other';

    public function teleconsultation()
    {
        return $this->belongsTo(Teleconsultation::class);
    }

    public function uploader()
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }
}

