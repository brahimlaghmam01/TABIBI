<?php

namespace App\Http\Controllers;

use App\Models\Appointment;
use App\Models\Doctor;
use App\Models\Notification;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Log;

class AppointmentController extends Controller
{
    public function index(Request $request)
    {
        $user = auth()->user();
        
        $query = Appointment::with(['doctor.user:id,name,avatar', 'patient:id,name,email,phone']);

        if ($user->role === 'patient') {
            $query->where('patient_id', $user->id);
        } elseif ($user->role === 'doctor') {
            $doctorId = $user->doctor->id;
            $query->where('doctor_id', $doctorId);
        }

        // Filter by status
        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        // Filter by date range
        if ($request->has('from_date')) {
            $query->where('appointment_date', '>=', $request->from_date);
        }
        if ($request->has('to_date')) {
            $query->where('appointment_date', '<=', $request->to_date);
        }

        $appointments = $query->orderBy('appointment_date', 'desc')
            ->orderBy('start_time', 'desc')
            ->paginate(10);

        return $this->successResponse($appointments);
    }

    public function store(Request $request)
    {
        $user = auth()->user();
        // Only patients can create appointments
        if (!$user || $user->role !== 'patient') {
            return $this->errorResponse('Only patients can create appointments', 403);
        }

        $validator = Validator::make($request->all(), [
            'doctor_id' => 'required|exists:doctors,id',
            'appointment_date' => 'required|date|after_or_equal:today',
            'start_time' => 'required|date_format:H:i',
            'end_time' => 'required|date_format:H:i|after:start_time',
            'notes' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Validation failed', 422, $validator->errors());
        }

        // Check for conflicts
        $conflict = Appointment::where('doctor_id', $request->doctor_id)
            ->where('appointment_date', $request->appointment_date)
            ->where('status', '!=', 'cancelled')
            ->where(function ($query) use ($request) {
                $query->whereBetween('start_time', [$request->start_time, $request->end_time])
                    ->orWhereBetween('end_time', [$request->start_time, $request->end_time]);
            })
            ->exists();

        if ($conflict) {
            return $this->errorResponse('This time slot is already booked', 409);
        }

        $appointment = Appointment::create([
            'doctor_id' => $request->doctor_id,
            'patient_id' => auth()->id(),
            'appointment_date' => $request->appointment_date,
            'start_time' => $request->start_time,
            'end_time' => $request->end_time,
            'notes' => $request->notes,
            'status' => 'pending',
        ]);

        // Send notification to the doctor notifying them of the new appointment
        $notification = null;
        try {
            $doctor = Doctor::find($request->doctor_id);
            if ($doctor && $doctor->user_id) {
                $patient = auth()->user();
                $title = 'New appointment request';
                $message = sprintf('%s requested an appointment on %s at %s', $patient->name, $request->appointment_date, $request->start_time);
                $notification = Notification::send(
                    $doctor->user_id,
                    Notification::TYPE_APPOINTMENT_REQUEST,
                    $title,
                    $message,
                    '/doctor/appointments',
                    ['appointment_id' => $appointment->id]
                );

                Log::info('Appointment notification created', [
                    'notification_id' => $notification->id ?? null,
                    'doctor_user_id' => $doctor->user_id,
                    'appointment_id' => $appointment->id,
                ]);
            } else {
                Log::warning('Doctor user not found for notification', ['doctor_id' => $request->doctor_id]);
            }
        } catch (\Throwable $e) {
            // Log and continue - failing to send notification should not block booking
            report($e);
        }

        Log::info('Appointment created', ['appointment_id' => $appointment->id, 'doctor_id' => $request->doctor_id, 'patient_id' => auth()->id()]);

        $data = [
            'appointment' => $appointment->load(['doctor.user', 'patient']),
            'notification' => $notification,
        ];

        return $this->successResponse($data, 'Appointment booked', 201);
    }

    public function show($id)
    {
        $appointment = Appointment::with(['doctor.user', 'patient'])->findOrFail($id);
        
        $user = auth()->user();
        if ($user->role === 'patient' && $appointment->patient_id !== $user->id) {
            return $this->errorResponse('Unauthorized', 403);
        }
        if ($user->role === 'doctor' && $appointment->doctor_id !== $user->doctor->id) {
            return $this->errorResponse('Unauthorized', 403);
        }

        return $this->successResponse($appointment);
    }

    public function updateStatus(Request $request, $id)
    {
        $appointment = Appointment::findOrFail($id);
        
        $validator = Validator::make($request->all(), [
            'status' => 'required|in:confirmed,cancelled,completed',
            'cancellation_reason' => 'required_if:status,cancelled|nullable|string',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Validation failed', 422, $validator->errors());
        }

        $appointment->update([
            'status' => $request->status,
            'cancellation_reason' => $request->cancellation_reason,
        ]);

        return $this->successResponse($appointment, 'Appointment status updated');
    }

    public function getAvailableSlots(Request $request, $doctorId)
    {
        $validator = Validator::make($request->all(), [
            'date' => 'required|date|after_or_equal:today',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Validation failed', 422, $validator->errors());
        }

        $doctor = Doctor::with('schedules')->findOrFail($doctorId);
        $dayOfWeek = strtolower(date('l', strtotime($request->date)));
        
        $schedule = $doctor->schedules->where('day_of_week', $dayOfWeek)->first();
        
        if (!$schedule || !$schedule->is_available) {
            return $this->successResponse([], 'Doctor not available on this day');
        }

        // Get booked slots
        $bookedSlots = Appointment::where('doctor_id', $doctorId)
            ->where('appointment_date', $request->date)
            ->where('status', '!=', 'cancelled')
            ->pluck('start_time')
            ->toArray();

        // Generate available slots
        $slots = [];
        $start = strtotime($schedule->start_time);
        $end = strtotime($schedule->end_time);
        $duration = $schedule->slot_duration * 60;

        while ($start + $duration <= $end) {
            $slotTime = date('H:i', $start);
            if (!in_array($slotTime . ':00', $bookedSlots)) {
                $slots[] = [
                    'start_time' => $slotTime,
                    'end_time' => date('H:i', $start + $duration),
                ];
            }
            $start += $duration;
        }

        return $this->successResponse($slots);
    }
}

