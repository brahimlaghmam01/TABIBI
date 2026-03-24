<?php

namespace App\Http\Controllers;

use App\Models\DoctorProfile;
use App\Models\Doctor;
use App\Models\ScheduleException;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class DoctorProfileController extends Controller
{
    /**
     * Get current doctor's extended profile
     */
    public function myProfile()
    {
        $user = auth()->user();
        
        if (!$user->isDoctor()) {
            return $this->errorResponse('Only doctors can access this resource', 403);
        }

        $doctor = $user->doctor;
        $profile = $doctor->profile;

        if (!$profile) {
            // Create empty profile if not exists
            $profile = DoctorProfile::create([
                'doctor_id' => $doctor->id,
            ]);
        }

        return $this->successResponse($profile->load('doctor.user'));
    }

    /**
     * Get doctor's extended profile (public)
     */
    public function show($doctorId)
    {
        $doctor = Doctor::with('user', 'profile')->findOrFail($doctorId);
        
        if (!$doctor->profile) {
            return $this->errorResponse('Extended profile not found', 404);
        }

        return $this->successResponse($doctor->profile);
    }

    /**
     * Update current doctor's extended profile
     */
    public function update(Request $request)
    {
        $user = auth()->user();
        
        if (!$user->isDoctor()) {
            return $this->errorResponse('Only doctors can access this resource', 403);
        }

        $validator = Validator::make($request->all(), [
            'cabinet_name' => 'nullable|string|max:255',
            'cabinet_address' => 'nullable|string|max:500',
            'cabinet_city' => 'nullable|string|max:100',
            'cabinet_phone' => 'nullable|string|max:20',
            'cabinet_latitude' => 'nullable|numeric|between:-90,90',
            'cabinet_longitude' => 'nullable|numeric|between:-180,180',
            'offers_online_consultation' => 'nullable|boolean',
            'online_link' => 'nullable|string|max:500',
            'online_platform' => 'nullable|string|max:50',
            'certifications' => 'nullable|array',
            'education' => 'nullable|array',
            'languages' => 'nullable|array',
            'specializations' => 'nullable|array',
            'years_experience' => 'nullable|integer|min:0',
            'previous_hospitals' => 'nullable|array',
            'awards' => 'nullable|array',
            'publications' => 'nullable|array',
            'professional_memberships' => 'nullable|array',
            'license_number' => 'nullable|string|max:100',
            'license_issued_by' => 'nullable|string|max:255',
            'website' => 'nullable|string|max:255',
            'facebook' => 'nullable|string|max:255',
            'instagram' => 'nullable|string|max:255',
            'accepts_new_patients' => 'nullable|boolean',
            'show_in_search' => 'nullable|boolean',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Validation failed', 422, $validator->errors());
        }

        $doctor = $user->doctor;
        $profile = $doctor->profile;

        if (!$profile) {
            $profile = new DoctorProfile(['doctor_id' => $doctor->id]);
        }

        $profile->fill($request->all());
        $profile->save();

        return $this->successResponse($profile, 'Profile updated successfully');
    }

    /**
     * Get doctor's schedule exceptions
     */
    public function scheduleExceptions(Request $request, $doctorId = null)
    {
        $user = auth()->user();
        
        // If no doctorId provided, get current user's doctor profile
        if (!$doctorId) {
            if (!$user->isDoctor()) {
                return $this->errorResponse('Unauthorized', 403);
            }
            $doctorId = $user->doctor->id;
        }

        $query = ScheduleException::where('doctor_id', $doctorId);

        // Filter by date range
        if ($request->start_date && $request->end_date) {
            $query->inDateRange($request->start_date, $request->end_date);
        } elseif ($request->start_date) {
            $query->where('date', '>=', $request->start_date);
        } elseif ($request->end_date) {
            $query->where('date', '<=', $request->end_date);
        }

        // Filter by type
        if ($request->type) {
            $query->where('type', $request->type);
        }

        $exceptions = $query->orderBy('date', 'asc')->get();

        return $this->successResponse($exceptions);
    }

    /**
     * Add schedule exception
     */
    public function addScheduleException(Request $request)
    {
        $user = auth()->user();
        
        if (!$user->isDoctor()) {
            return $this->errorResponse('Only doctors can manage schedule exceptions', 403);
        }

        $validator = Validator::make($request->all(), [
            'date' => 'required|date|after_or_equal:today',
            'end_date' => 'nullable|date|after_or_equal:date',
            'start_time' => 'nullable|date_format:H:i',
            'end_time' => 'nullable|date_format:H:i|after:start_time',
            'type' => 'required|in:unavailable,holiday,sick_leave,special_hours,meeting,other',
            'reason' => 'nullable|string|max:500',
            'recurrence' => 'nullable|in:none,daily,weekly,monthly',
            'recurrence_end_date' => 'nullable|date|after:date',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Validation failed', 422, $validator->errors());
        }

        $doctor = $user->doctor;

        // Check for overlapping exceptions
        $overlapping = ScheduleException::where('doctor_id', $doctor->id)
            ->where(function ($query) use ($request) {
                $query->where(function ($q) use ($request) {
                    $q->where('date', '<=', $request->date)
                      ->where(function ($q2) use ($request) {
                          $q2->whereNull('end_date')
                             ->orWhere('end_date', '>=', $request->date);
                      });
                });
                if ($request->end_date) {
                    $query->orWhere(function ($q) use ($request) {
                        $q->where('date', '>=', $request->date)
                          ->where('date', '<=', $request->end_date);
                    });
                }
            })
            ->exists();

        if ($overlapping) {
            return $this->errorResponse('Schedule exception overlaps with existing exception', 400);
        }

        $exception = ScheduleException::create([
            'doctor_id' => $doctor->id,
            'date' => $request->date,
            'end_date' => $request->end_date,
            'start_time' => $request->start_time,
            'end_time' => $request->end_time,
            'type' => $request->type,
            'reason' => $request->reason,
            'recurrence' => $request->recurrence ?? 'none',
            'recurrence_end_date' => $request->recurrence_end_date,
        ]);

        return $this->successResponse($exception, 'Schedule exception added', 201);
    }

    /**
     * Update schedule exception
     */
    public function updateScheduleException(Request $request, $id)
    {
        $user = auth()->user();
        
        if (!$user->isDoctor()) {
            return $this->errorResponse('Only doctors can manage schedule exceptions', 403);
        }

        $validator = Validator::make($request->all(), [
            'date' => 'sometimes|date',
            'end_date' => 'nullable|date',
            'start_time' => 'nullable|date_format:H:i',
            'end_time' => 'nullable|date_format:H:i',
            'type' => 'sometimes|in:unavailable,holiday,sick_leave,special_hours,meeting,other',
            'reason' => 'nullable|string|max:500',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Validation failed', 422, $validator->errors());
        }

        $exception = ScheduleException::where('doctor_id', $user->doctor->id)->findOrFail($id);
        $exception->update($request->all());

        return $this->successResponse($exception, 'Schedule exception updated');
    }

    /**
     * Delete schedule exception
     */
    public function deleteScheduleException($id)
    {
        $user = auth()->user();
        
        if (!$user->isDoctor()) {
            return $this->errorResponse('Only doctors can manage schedule exceptions', 403);
        }

        $exception = ScheduleException::where('doctor_id', $user->doctor->id)->findOrFail($id);
        $exception->delete();

        return $this->successResponse(null, 'Schedule exception deleted');
    }

    /**
     * Check doctor availability for a specific date/time
     */
    public function checkAvailability(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'doctor_id' => 'required|exists:doctors,id',
            'date' => 'required|date',
            'time' => 'nullable|date_format:H:i',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Validation failed', 422, $validator->errors());
        }

        $isAvailable = ScheduleException::isDoctorAvailable(
            $request->doctor_id,
            $request->date,
            $request->time
        );

        return $this->successResponse([
            'available' => $isAvailable,
            'doctor_id' => $request->doctor_id,
            'date' => $request->date,
            'time' => $request->time,
        ]);
    }
}

