<?php

namespace App\Http\Controllers;

use App\Models\Teleconsultation;
use App\Models\ConsultationChat;
use App\Models\ConsultationFile;
use App\Models\Doctor;
use App\Models\Notification;
use App\Models\ActivityLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class TeleconsultationController extends Controller
{
    // Get available doctors for teleconsultation
    public function availableDoctors(Request $request)
    {
        $query = Doctor::whereHas('teleconsultSetting', function ($q) {
            $q->where('is_available', true);
        })->with(['user', 'teleconsultSetting']);

        if ($request->has('specialty')) {
            $query->where('specialty', $request->specialty);
        }

        $doctors = $query->get()->map(function ($doctor) {
            return [
                'id' => $doctor->id,
                'name' => $doctor->user->name,
                'specialty' => $doctor->specialty,
                'rating' => $doctor->rating,
                'teleconsult_price' => $doctor->teleconsultSetting->teleconsult_price,
                'session_duration' => $doctor->teleconsultSetting->session_duration_minutes,
                'video_enabled' => $doctor->teleconsultSetting->video_enabled,
                'avatar' => $doctor->user->avatar,
                'is_verified' => $doctor->is_verified,
            ];
        });

        return response()->json(['success' => true, 'data' => $doctors]);
    }

    // Patient books teleconsultation
    public function store(Request $request)
    {
        $request->validate([
            'doctor_id' => 'required|exists:doctors,id',
            'scheduled_at' => 'required|date|after:now',
            'patient_symptoms' => 'nullable|string',
            'consent' => 'required|accepted',
        ]);

        $doctor = Doctor::with('teleconsultSetting')->findOrFail($request->doctor_id);
        
        if (!$doctor->teleconsultSetting || !$doctor->teleconsultSetting->is_available) {
            return response()->json([
                'success' => false,
                'message' => 'Doctor is not available for teleconsultation'
            ], 400);
        }

        $teleconsultation = Teleconsultation::create([
            'doctor_id' => $request->doctor_id,
            'patient_id' => Auth::id(),
            'scheduled_at' => $request->scheduled_at,
            'duration_minutes' => $doctor->teleconsultSetting->session_duration_minutes,
            'price' => $doctor->teleconsultSetting->teleconsult_price,
            'patient_symptoms' => $request->patient_symptoms,
            'patient_consent' => true,
            'consent_given_at' => now(),
            'room_id' => Str::uuid()->toString(),
            'status' => Teleconsultation::STATUS_SCHEDULED,
        ]);

        Notification::send(
            $doctor->user_id,
            Notification::TYPE_TELECONSULT_REMINDER,
            'موعد استشارة جديد',
            'لديك موعد استشارة عن بعد جديد من ' . Auth::user()->name,
            '/doctor/teleconsultations/' . $teleconsultation->id,
            ['teleconsultation_id' => $teleconsultation->id]
        );

        ActivityLog::log('create', 'teleconsultation', $teleconsultation->id, 'Patient booked teleconsultation');

        return response()->json([
            'success' => true,
            'message' => 'Teleconsultation booked successfully',
            'data' => $teleconsultation->load(['doctor.user', 'patient'])
        ], 201);
    }

    // Get patient's teleconsultations
    public function patientConsultations(Request $request)
    {
        $consultations = Teleconsultation::where('patient_id', Auth::id())
            ->with(['doctor.user'])
            ->orderBy('scheduled_at', 'desc')
            ->paginate(10);

        return response()->json(['success' => true, 'data' => $consultations]);
    }

    // Get doctor's teleconsultations
    public function doctorConsultations(Request $request)
    {
        $doctor = Doctor::where('user_id', Auth::id())->firstOrFail();
        
        $query = Teleconsultation::where('doctor_id', $doctor->id)->with(['patient']);

        if ($request->has('status')) {
            $query->where('status', $request->status);
        }

        $consultations = $query->orderBy('scheduled_at', 'desc')->paginate(10);

        return response()->json(['success' => true, 'data' => $consultations]);
    }

    // Get single consultation
    public function show(Teleconsultation $teleconsultation)
    {
        $user = Auth::user();
        $doctor = Doctor::where('user_id', $user->id)->first();
        
        $isPatient = $teleconsultation->patient_id === $user->id;
        $isDoctor = $doctor && $teleconsultation->doctor_id === $doctor->id;

        if (!$isPatient && !$isDoctor) {
            return response()->json(['success' => false, 'message' => 'Unauthorized'], 403);
        }

        return response()->json([
            'success' => true,
            'data' => $teleconsultation->load(['doctor.user', 'patient', 'chats.sender', 'files'])
        ]);
    }

    // Start consultation (doctor)
    public function start(Teleconsultation $teleconsultation)
    {
        $doctor = Doctor::where('user_id', Auth::id())->firstOrFail();

        if ($teleconsultation->doctor_id !== $doctor->id) {
            return response()->json(['success' => false, 'message' => 'Unauthorized'], 403);
        }

        $teleconsultation->update([
            'status' => Teleconsultation::STATUS_IN_PROGRESS,
            'started_at' => now(),
        ]);

        Notification::send(
            $teleconsultation->patient_id,
            Notification::TYPE_TELECONSULT_STARTED,
            'بدأت الاستشارة',
            'الطبيب جاهز للاستشارة الآن',
            '/patient/teleconsultations/' . $teleconsultation->id . '/chat',
            ['teleconsultation_id' => $teleconsultation->id]
        );

        ActivityLog::log('start', 'teleconsultation', $teleconsultation->id, 'Doctor started consultation');

        return response()->json(['success' => true, 'message' => 'Consultation started']);
    }

    // End consultation (doctor)
    public function end(Request $request, Teleconsultation $teleconsultation)
    {
        $doctor = Doctor::where('user_id', Auth::id())->firstOrFail();

        if ($teleconsultation->doctor_id !== $doctor->id) {
            return response()->json(['success' => false, 'message' => 'Unauthorized'], 403);
        }

        $request->validate([
            'doctor_notes' => 'nullable|string',
            'diagnosis' => 'nullable|string',
        ]);

        $teleconsultation->update([
            'status' => Teleconsultation::STATUS_COMPLETED,
            'ended_at' => now(),
            'doctor_notes' => $request->doctor_notes,
            'diagnosis' => $request->diagnosis,
        ]);

        ActivityLog::log('end', 'teleconsultation', $teleconsultation->id, 'Doctor ended consultation');

        return response()->json(['success' => true, 'message' => 'Consultation ended']);
    }

    // Send chat message
    public function sendMessage(Request $request, Teleconsultation $teleconsultation)
    {
        $user = Auth::user();
        $doctor = Doctor::where('user_id', $user->id)->first();

        $isPatient = $teleconsultation->patient_id === $user->id;
        $isDoctor = $doctor && $teleconsultation->doctor_id === $doctor->id;

        if (!$isPatient && !$isDoctor) {
            return response()->json(['success' => false, 'message' => 'Unauthorized'], 403);
        }

        $request->validate([
            'message' => 'required|string',
            'message_type' => 'nullable|in:text,file,image,system',
        ]);

        $chat = ConsultationChat::create([
            'teleconsultation_id' => $teleconsultation->id,
            'sender_id' => $user->id,
            'message' => $request->message,
            'message_type' => $request->message_type ?? 'text',
        ]);

        return response()->json([
            'success' => true,
            'data' => $chat->load('sender')
        ]);
    }

    // Get chat messages
    public function getMessages(Teleconsultation $teleconsultation)
    {
        $user = Auth::user();
        $doctor = Doctor::where('user_id', $user->id)->first();

        $isPatient = $teleconsultation->patient_id === $user->id;
        $isDoctor = $doctor && $teleconsultation->doctor_id === $doctor->id;

        if (!$isPatient && !$isDoctor) {
            return response()->json(['success' => false, 'message' => 'Unauthorized'], 403);
        }

        $messages = $teleconsultation->chats()->with('sender')->orderBy('created_at', 'asc')->get();

        // Mark as read
        $teleconsultation->chats()
            ->where('sender_id', '!=', $user->id)
            ->where('is_read', false)
            ->update(['is_read' => true, 'read_at' => now()]);

        return response()->json(['success' => true, 'data' => $messages]);
    }

    // Upload file
    public function uploadFile(Request $request, Teleconsultation $teleconsultation)
    {
        $user = Auth::user();
        $doctor = Doctor::where('user_id', $user->id)->first();

        $isPatient = $teleconsultation->patient_id === $user->id;
        $isDoctor = $doctor && $teleconsultation->doctor_id === $doctor->id;

        if (!$isPatient && !$isDoctor) {
            return response()->json(['success' => false, 'message' => 'Unauthorized'], 403);
        }

        $request->validate([
            'file' => 'required|file|max:10240', // 10MB max
            'category' => 'nullable|in:medical_report,lab_result,imaging,prescription,other',
            'description' => 'nullable|string',
        ]);

        $file = $request->file('file');
        $filename = Str::uuid() . '.' . $file->getClientOriginalExtension();
        $path = $file->storeAs('consultation_files/' . $teleconsultation->id, $filename, 'public');

        $consultationFile = ConsultationFile::create([
            'teleconsultation_id' => $teleconsultation->id,
            'uploaded_by' => $user->id,
            'filename' => $filename,
            'original_name' => $file->getClientOriginalName(),
            'file_path' => $path,
            'file_type' => $file->getMimeType(),
            'file_size' => $file->getSize(),
            'category' => $request->category ?? 'other',
            'description' => $request->description,
        ]);

        return response()->json([
            'success' => true,
            'data' => $consultationFile->load('uploader')
        ]);
    }

    // Cancel consultation
    public function cancel(Request $request, Teleconsultation $teleconsultation)
    {
        $user = Auth::user();
        $doctor = Doctor::where('user_id', $user->id)->first();

        $isPatient = $teleconsultation->patient_id === $user->id;
        $isDoctor = $doctor && $teleconsultation->doctor_id === $doctor->id;

        if (!$isPatient && !$isDoctor) {
            return response()->json(['success' => false, 'message' => 'Unauthorized'], 403);
        }

        if ($teleconsultation->status !== Teleconsultation::STATUS_SCHEDULED) {
            return response()->json(['success' => false, 'message' => 'Cannot cancel this consultation'], 400);
        }

        $teleconsultation->update([
            'status' => Teleconsultation::STATUS_CANCELLED,
            'cancellation_reason' => $request->cancellation_reason ?? 'Cancelled by user',
        ]);

        // Notify the other party
        $notifyUserId = $isPatient ? $teleconsultation->doctor->user_id : $teleconsultation->patient_id;
        Notification::send(
            $notifyUserId,
            'teleconsult_cancelled',
            'تم إلغاء الاستشارة',
            'تم إلغاء موعد الاستشارة عن بعد',
            null,
            ['teleconsultation_id' => $teleconsultation->id]
        );

        ActivityLog::log('cancel', 'teleconsultation', $teleconsultation->id, 'Consultation cancelled');

        return response()->json(['success' => true, 'message' => 'Consultation cancelled']);
    }
}

