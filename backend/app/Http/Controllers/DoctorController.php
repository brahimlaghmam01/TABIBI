<?php

namespace App\Http\Controllers;

use App\Models\Doctor;
use App\Models\DoctorSchedule;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class DoctorController extends Controller
{
    public function index(Request $request)
    {
        $query = Doctor::with('user:id,name,email,phone,avatar');

        // Filter by specialty
        if ($request->has('specialty')) {
            $query->where('specialty', $request->specialty);
        }

        // Filter by city
        if ($request->has('city')) {
            $query->where('city', $request->city);
        }

        // Filter by name
        if ($request->has('search')) {
            $query->whereHas('user', function ($q) use ($request) {
                $q->where('name', 'like', '%' . $request->search . '%');
            });
        }

        // Filter featured doctors
        if ($request->boolean('featured')) {
            $query->where('is_featured', true);
        }

        // Filter verified doctors
        if ($request->boolean('verified')) {
            $query->where('is_verified', true);
        }

        $doctors = $query->orderBy('rating', 'desc')->paginate(12);

        return $this->successResponse($doctors);
    }

    public function show($id)
    {
        $doctor = Doctor::with(['user:id,name,email,phone,avatar', 'schedules', 'reviews.patient:id,name'])
            ->findOrFail($id);

        return $this->successResponse($doctor);
    }

    public function update(Request $request, $id)
    {
        $doctor = Doctor::findOrFail($id);

        // Ensure user can only update their own profile
        if (auth()->user()->id !== $doctor->user_id) {
            return $this->errorResponse('Unauthorized', 403);
        }

        $validator = Validator::make($request->all(), [
            'specialty' => 'sometimes|string|max:255',
            'bio' => 'nullable|string',
            'bio_fr' => 'nullable|string',
            'price' => 'sometimes|numeric|min:0',
            'address' => 'nullable|string|max:255',
            'city' => 'nullable|string|max:100',
            'experience_years' => 'sometimes|integer|min:0',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Validation failed', 422, $validator->errors());
        }

        $doctor->update($request->only([
            'specialty', 'bio', 'bio_fr', 'price', 'address', 'city', 'experience_years'
        ]));

        return $this->successResponse($doctor, 'Doctor profile updated');
    }

    public function getSchedules($doctorId)
    {
        $schedules = DoctorSchedule::where('doctor_id', $doctorId)->get();
        return $this->successResponse($schedules);
    }

    public function updateSchedule(Request $request, $doctorId)
    {
        $doctor = Doctor::findOrFail($doctorId);

        if (auth()->user()->id !== $doctor->user_id) {
            return $this->errorResponse('Unauthorized', 403);
        }

        $validator = Validator::make($request->all(), [
            'schedules' => 'required|array',
            'schedules.*.day_of_week' => 'required|in:monday,tuesday,wednesday,thursday,friday,saturday,sunday',
            'schedules.*.start_time' => 'required|date_format:H:i',
            'schedules.*.end_time' => 'required|date_format:H:i|after:schedules.*.start_time',
            'schedules.*.slot_duration' => 'sometimes|integer|min:15|max:120',
            'schedules.*.is_available' => 'sometimes|boolean',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Validation failed', 422, $validator->errors());
        }

        foreach ($request->schedules as $schedule) {
            DoctorSchedule::updateOrCreate(
                ['doctor_id' => $doctorId, 'day_of_week' => $schedule['day_of_week']],
                [
                    'start_time' => $schedule['start_time'],
                    'end_time' => $schedule['end_time'],
                    'slot_duration' => $schedule['slot_duration'] ?? 30,
                    'is_available' => $schedule['is_available'] ?? true,
                ]
            );
        }

        return $this->successResponse(
            DoctorSchedule::where('doctor_id', $doctorId)->get(),
            'Schedule updated'
        );
    }

    public function getBlockedDates($doctorId)
    {
        $doctor = Doctor::findOrFail($doctorId);
        $blocked = $doctor->blockedDates()->orderBy('date', 'asc')->get();
        return $this->successResponse($blocked);
    }

    public function addBlockedDate(Request $request, $doctorId)
    {
        $doctor = Doctor::findOrFail($doctorId);
        if (auth()->user()->id !== $doctor->user_id) {
            return $this->errorResponse('Unauthorized', 403);
        }

        $validator = Validator::make($request->all(), [
            'date' => 'required|date|after_or_equal:today',
            'reason' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Validation failed', 422, $validator->errors());
        }

        $blocked = \App\Models\DoctorBlockedDate::updateOrCreate(
            ['doctor_id' => $doctorId, 'date' => $request->date],
            ['reason' => $request->reason]
        );

        return $this->successResponse($blocked, 'Blocked date added');
    }

    public function removeBlockedDate(Request $request, $doctorId, $id)
    {
        $doctor = Doctor::findOrFail($doctorId);
        if (auth()->user()->id !== $doctor->user_id) {
            return $this->errorResponse('Unauthorized', 403);
        }

        $blocked = \App\Models\DoctorBlockedDate::where('doctor_id', $doctorId)->where('id', $id)->firstOrFail();
        $blocked->delete();

        return $this->successResponse(null, 'Blocked date removed');
    }

    public function getSpecialties()
    {
        $specialties = Doctor::distinct()->pluck('specialty');
        return $this->successResponse($specialties);
    }

    public function getCities()
    {
        $cities = Doctor::distinct()->whereNotNull('city')->pluck('city');
        return $this->successResponse($cities);
    }

    /**
     * Return or create/update the authenticated doctor's profile
     */
    public function meProfile()
    {
        $user = auth()->user();
        if (!$user) {
            return $this->errorResponse('Unauthorized', 401);
        }

        // Check if user has a doctor record
        $doctor = Doctor::where('user_id', $user->id)->first();
        
        // If no doctor record exists, create one with default values
        if (!$doctor) {
            $doctor = Doctor::create([
                'user_id' => $user->id,
                'specialty' => 'General',
                'city' => 'Casablanca',
                'price' => 200,
                'experience_years' => 1,
                'is_verified' => false,
            ]);
        }

        // Always load relationships
        $doctor = Doctor::with('user:id,name,email,phone,avatar', 'schedules')->find($doctor->id);

        return $this->successResponse($doctor);
    }

    public function upsertProfile(Request $request)
    {
        $user = auth()->user();
        if (!$user) {
            return $this->errorResponse('Unauthorized', 401);
        }

        $validator = Validator::make($request->all(), [
            'specialty' => 'required|string|max:255',
            'bio' => 'nullable|string',
            'bio_fr' => 'nullable|string',
            'price' => 'nullable|numeric|min:0',
            'address' => 'nullable|string|max:255',
            'city' => 'nullable|string|max:100',
            'experience_years' => 'nullable|integer|min:0',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Validation failed', 422, $validator->errors());
        }

        $doctor = Doctor::firstOrCreate(
            ['user_id' => $user->id],
            ['specialty' => $request->specialty ?? 'General']
        );

        $doctor->fill($request->only(['specialty', 'bio', 'bio_fr', 'price', 'address', 'city', 'experience_years']))->save();

        return $this->successResponse($doctor, 'Profile updated');
    }

    public function getStats($doctorId)
    {
        $doctor = Doctor::findOrFail($doctorId);

        // Ensure only the doctor (or admin) can view stats
        $user = auth()->user();
        if (!$user || ($user->role === 'doctor' && $user->doctor->id !== $doctor->id)) {
            return $this->errorResponse('Unauthorized', 403);
        }

        $today = now()->toDateString();
        $thirtyDaysAgo = now()->subDays(30)->toDateString();

        // Total unique patients
        $totalPatients = \App\Models\Appointment::where('doctor_id', $doctorId)
            ->distinct('patient_id')
            ->count('patient_id');

        // Upcoming and pending counts
        $upcomingCount = \App\Models\Appointment::where('doctor_id', $doctorId)
            ->whereIn('status', ['pending', 'confirmed'])
            ->where('appointment_date', '>=', $today)
            ->count();

        $pendingCount = \App\Models\Appointment::where('doctor_id', $doctorId)
            ->where('status', 'pending')
            ->count();

        // Revenue estimate: completed appointments * current doctor price
        $completedCount = \App\Models\Appointment::where('doctor_id', $doctorId)
            ->where('status', 'completed')
            ->count();

        $totalRevenue = (float) $doctor->price * $completedCount;

        // Appointments per day for last 30 days
        $daily = \App\Models\Appointment::selectRaw('appointment_date as date, count(*) as count')
            ->where('doctor_id', $doctorId)
            ->whereBetween('appointment_date', [$thirtyDaysAgo, $today])
            ->groupBy('appointment_date')
            ->orderBy('appointment_date', 'asc')
            ->get()
            ->map(function ($row) {
                return ['date' => $row->date, 'count' => (int) $row->count];
            });

        // Recent bookings (last 5)
        $recent = \App\Models\Appointment::with('patient:id,name')
            ->where('doctor_id', $doctorId)
            ->orderBy('appointment_date', 'desc')
            ->orderBy('start_time', 'desc')
            ->limit(5)
            ->get()
            ->map(function ($apt) {
                return [
                    'id' => $apt->id,
                    'patient_name' => $apt->patient->name ?? 'Unknown',
                    'date' => $apt->appointment_date->toDateString(),
                    'start_time' => $apt->start_time ? $apt->start_time->format('H:i') : null,
                    'status' => $apt->status,
                ];
            });

        return $this->successResponse([
            'total_patients' => $totalPatients,
            'upcoming_count' => $upcomingCount,
            'pending_count' => $pendingCount,
            'completed_count' => $completedCount,
            'total_revenue' => $totalRevenue,
            'daily' => $daily,
            'recent' => $recent,
        ]);
    }

    /**
     * Comprehensive dashboard payload for a doctor
     */
    public function dashboard($doctorId = 'me')
    {
        // Very simplified dashboard - just return basic stats
        return $this->successResponse([
            'earnings' => [
                'today' => 0,
                'week' => 0,
                'month' => 0,
                'total' => 0,
            ],
            'appointments' => [
                'total' => 0,
                'completed' => 0,
                'pending' => 0,
                'cancelled' => 0,
            ],
            'patients' => [
                'total' => 0,
                'new_this_month' => 0,
                'returning' => 0,
            ],
            'charts' => [
                'daily' => [],
                'monthly_revenue' => [],
                'status_distribution' => [],
            ],
            'recent' => [],
        ]);
    }
}

