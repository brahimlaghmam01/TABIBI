<?php

namespace App\Http\Controllers;

use App\Models\HomeVisit;
use App\Models\Doctor;
use App\Models\DoctorHomeVisitSetting;
use App\Models\DoctorCoverageArea;
use App\Models\HomeVisitTracking;
use App\Models\Notification;
use App\Models\ActivityLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class HomeVisitController extends Controller
{
    // Get doctors available for home visits
    public function availableDoctors(Request $request)
    {
        $query = Doctor::whereHas('homeVisitSetting', function ($q) {
            $q->where('is_available', true);
        })->with(['user', 'homeVisitSetting']);

        if ($request->has('city')) {
            $query->whereHas('coverageAreas', function ($q) use ($request) {
                $q->where('city', $request->city)->where('is_active', true);
            });
        }

        if ($request->has('specialty')) {
            $query->where('specialty', $request->specialty);
        }

        $doctors = $query->get()->map(function ($doctor) {
            return [
                'id' => $doctor->id,
                'name' => $doctor->user->name,
                'specialty' => $doctor->specialty,
                'rating' => $doctor->rating,
                'home_visit_price' => $doctor->homeVisitSetting->home_visit_price,
                'max_distance_km' => $doctor->homeVisitSetting->max_distance_km,
                'avatar' => $doctor->user->avatar,
                'is_verified' => $doctor->is_verified,
            ];
        });

        return response()->json(['success' => true, 'data' => $doctors]);
    }

    // Patient creates home visit request
    public function store(Request $request)
    {
        $request->validate([
            'doctor_id' => 'required|exists:doctors,id',
            'city' => 'required|string|max:100',
            'neighborhood' => 'nullable|string|max:100',
            'full_address' => 'required|string',
            'requested_date' => 'required|date|after_or_equal:today',
            'requested_time' => 'nullable|date_format:H:i',
            'patient_notes' => 'nullable|string',
            'latitude' => 'nullable|numeric',
            'longitude' => 'nullable|numeric',
        ]);

        $doctor = Doctor::with('homeVisitSetting')->findOrFail($request->doctor_id);
        
        if (!$doctor->homeVisitSetting || !$doctor->homeVisitSetting->is_available) {
            return response()->json([
                'success' => false,
                'message' => 'Doctor is not available for home visits'
            ], 400);
        }

        $homeVisit = HomeVisit::create([
            'doctor_id' => $request->doctor_id,
            'patient_id' => Auth::id(),
            'city' => $request->city,
            'neighborhood' => $request->neighborhood,
            'full_address' => $request->full_address,
            'latitude' => $request->latitude,
            'longitude' => $request->longitude,
            'requested_date' => $request->requested_date,
            'requested_time' => $request->requested_time,
            'price' => $doctor->homeVisitSetting->home_visit_price,
            'patient_notes' => $request->patient_notes,
            'status' => HomeVisit::STATUS_PENDING,
        ]);

        // Notify doctor
        Notification::send(
            $doctor->user_id,
            Notification::TYPE_HOME_VISIT_REQUEST,
            'طلب زيارة منزلية جديد',
            'لديك طلب زيارة منزلية جديد من ' . Auth::user()->name,
            '/doctor/home-visits/' . $homeVisit->id,
            ['home_visit_id' => $homeVisit->id]
        );

        ActivityLog::log('create', 'home_visit', $homeVisit->id, 'Patient requested home visit');

        return response()->json([
            'success' => true,
            'message' => 'Home visit request created successfully',
            'data' => $homeVisit->load(['doctor.user', 'patient'])
        ], 201);
    }

    // Get patient's home visits
    public function patientVisits(Request $request)
    {
        $visits = HomeVisit::where('patient_id', Auth::id())
            ->with(['doctor.user'])
            ->orderBy('requested_date', 'desc')
            ->paginate(10);

        return response()->json(['success' => true, 'data' => $visits]);
    }

    // Get doctor's home visit requests
    public function doctorVisits(Request $request)
    {
        $doctor = Doctor::where('user_id', Auth::id())->firstOrFail();
        
        $query = HomeVisit::where('doctor_id', $doctor->id)->with(['patient']);

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        $visits = $query->orderBy('requested_date', 'desc')->paginate(10);

        return response()->json(['success' => true, 'data' => $visits]);
    }

    // Doctor accepts/updates visit status
    public function updateStatus(Request $request, HomeVisit $homeVisit)
    {
        $doctor = Doctor::where('user_id', Auth::id())->firstOrFail();

        if ($homeVisit->doctor_id !== $doctor->id) {
            return response()->json(['success' => false, 'message' => 'Unauthorized'], 403);
        }

        $request->validate([
            'status' => 'required|in:accepted,on_the_way,arrived,completed,cancelled',
            'estimated_arrival' => 'nullable|date_format:H:i',
            'cancellation_reason' => 'required_if:status,cancelled|nullable|string',
        ]);

        $oldStatus = $homeVisit->status;
        $updateData = ['status' => $request->status];

        switch ($request->status) {
            case HomeVisit::STATUS_ACCEPTED:
                $updateData['accepted_at'] = now();
                $updateData['estimated_arrival'] = $request->estimated_arrival;
                $notificationType = Notification::TYPE_HOME_VISIT_ACCEPTED;
                $notificationTitle = 'تم قبول طلب الزيارة';
                $notificationMessage = 'تم قبول طلب زيارتك المنزلية';
                break;
            case HomeVisit::STATUS_ON_THE_WAY:
                $updateData['started_at'] = now();
                $notificationType = Notification::TYPE_HOME_VISIT_ON_WAY;
                $notificationTitle = 'الطبيب في الطريق';
                $notificationMessage = 'الطبيب في طريقه إليك الآن';
                break;
            case HomeVisit::STATUS_COMPLETED:
                $updateData['completed_at'] = now();
                $notificationTitle = 'تمت الزيارة';
                $notificationMessage = 'تمت الزيارة المنزلية بنجاح';
                $notificationType = null;
                break;
            case HomeVisit::STATUS_CANCELLED:
                $updateData['cancellation_reason'] = $request->cancellation_reason;
                $notificationTitle = 'تم إلغاء الزيارة';
                $notificationMessage = 'تم إلغاء الزيارة المنزلية: ' . $request->cancellation_reason;
                $notificationType = null;
                break;
            default:
                $notificationType = null;
                $notificationTitle = 'تحديث الزيارة';
                $notificationMessage = 'تم تحديث حالة زيارتك';
        }

        $homeVisit->update($updateData);

        Notification::send(
            $homeVisit->patient_id,
            $notificationType ?? 'home_visit_update',
            $notificationTitle,
            $notificationMessage,
            '/patient/home-visits/' . $homeVisit->id,
            ['home_visit_id' => $homeVisit->id, 'status' => $request->status]
        );

        ActivityLog::log('update_status', 'home_visit', $homeVisit->id,
            "Status changed from {$oldStatus} to {$request->status}");

        return response()->json([
            'success' => true,
            'message' => 'Status updated successfully',
            'data' => $homeVisit->fresh(['doctor.user', 'patient'])
        ]);
    }

    // Update doctor location during visit
    public function updateTracking(Request $request, HomeVisit $homeVisit)
    {
        $doctor = Doctor::where('user_id', Auth::id())->firstOrFail();

        if ($homeVisit->doctor_id !== $doctor->id) {
            return response()->json(['success' => false, 'message' => 'Unauthorized'], 403);
        }

        $request->validate([
            'latitude' => 'required|numeric',
            'longitude' => 'required|numeric',
        ]);

        HomeVisitTracking::create([
            'home_visit_id' => $homeVisit->id,
            'latitude' => $request->latitude,
            'longitude' => $request->longitude,
            'recorded_at' => now(),
        ]);

        return response()->json(['success' => true, 'message' => 'Location updated']);
    }

    // Patient gets tracking info
    public function getTracking(HomeVisit $homeVisit)
    {
        if ($homeVisit->patient_id !== Auth::id()) {
            return response()->json(['success' => false, 'message' => 'Unauthorized'], 403);
        }

        $latestTracking = $homeVisit->latestTracking;

        return response()->json([
            'success' => true,
            'data' => [
                'status' => $homeVisit->status,
                'estimated_arrival' => $homeVisit->estimated_arrival,
                'location' => $latestTracking ? [
                    'latitude' => $latestTracking->latitude,
                    'longitude' => $latestTracking->longitude,
                    'recorded_at' => $latestTracking->recorded_at,
                ] : null,
            ]
        ]);
    }

    // Patient cancels visit
    public function cancel(Request $request, HomeVisit $homeVisit)
    {
        if ($homeVisit->patient_id !== Auth::id()) {
            return response()->json(['success' => false, 'message' => 'Unauthorized'], 403);
        }

        if (!in_array($homeVisit->status, [HomeVisit::STATUS_PENDING, HomeVisit::STATUS_ACCEPTED])) {
            return response()->json(['success' => false, 'message' => 'Cannot cancel this visit'], 400);
        }

        $homeVisit->update([
            'status' => HomeVisit::STATUS_CANCELLED,
            'cancellation_reason' => $request->cancellation_reason ?? 'Cancelled by patient',
        ]);

        $doctor = $homeVisit->doctor;
        Notification::send(
            $doctor->user_id,
            'home_visit_cancelled',
            'تم إلغاء الزيارة',
            'قام المريض بإلغاء طلب الزيارة المنزلية',
            '/doctor/home-visits/' . $homeVisit->id,
            ['home_visit_id' => $homeVisit->id]
        );

        ActivityLog::log('cancel', 'home_visit', $homeVisit->id, 'Patient cancelled home visit');

        return response()->json(['success' => true, 'message' => 'Visit cancelled successfully']);
    }
}
