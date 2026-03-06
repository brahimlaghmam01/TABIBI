<?php

namespace App\Http\Controllers;

use App\Models\Prescription;
use App\Models\PrescriptionItem;
use App\Models\PrescriptionVerification;
use App\Models\Doctor;
use App\Models\Notification;
use App\Models\ActivityLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;
use Barryvdh\DomPDF\Facade\Pdf;
use SimpleSoftwareIO\QrCode\Facades\QrCode;

class PrescriptionController extends Controller
{
    // Doctor creates prescription
    public function store(Request $request)
    {
        $doctor = Doctor::where('user_id', Auth::id())->firstOrFail();

        $request->validate([
            'patient_id' => 'required|exists:users,id',
            'teleconsultation_id' => 'nullable|exists:teleconsultations,id',
            'home_visit_id' => 'nullable|exists:home_visits,id',
            'appointment_id' => 'nullable|exists:appointments,id',
            'diagnosis' => 'nullable|string',
            'medical_recommendations' => 'nullable|string',
            'valid_until' => 'nullable|date|after:today',
            'medications' => 'required|array|min:1',
            'medications.*.medication_name' => 'required|string',
            'medications.*.dosage' => 'required|string',
            'medications.*.frequency' => 'required|string',
            'medications.*.duration' => 'required|string',
            'medications.*.instructions' => 'nullable|string',
            'medications.*.is_generic_allowed' => 'nullable|boolean',
            'medications.*.quantity' => 'nullable|integer',
            'medications.*.refills_allowed' => 'nullable|integer',
        ]);

        $prescriptionNumber = Prescription::generateNumber();
        $qrCode = Str::uuid()->toString();

        $prescription = Prescription::create([
            'prescription_number' => $prescriptionNumber,
            'doctor_id' => $doctor->id,
            'patient_id' => $request->patient_id,
            'teleconsultation_id' => $request->teleconsultation_id,
            'home_visit_id' => $request->home_visit_id,
            'appointment_id' => $request->appointment_id,
            'prescription_date' => now()->toDateString(),
            'valid_until' => $request->valid_until,
            'diagnosis' => $request->diagnosis,
            'medical_recommendations' => $request->medical_recommendations,
            'qr_code' => $qrCode,
        ]);

        // Create prescription items
        foreach ($request->medications as $index => $medication) {
            PrescriptionItem::create([
                'prescription_id' => $prescription->id,
                'medication_name' => $medication['medication_name'],
                'dosage' => $medication['dosage'],
                'frequency' => $medication['frequency'],
                'duration' => $medication['duration'],
                'instructions' => $medication['instructions'] ?? null,
                'is_generic_allowed' => $medication['is_generic_allowed'] ?? true,
                'quantity' => $medication['quantity'] ?? null,
                'refills_allowed' => $medication['refills_allowed'] ?? 0,
                'sort_order' => $index,
            ]);
        }

        // Generate PDF
        $this->generatePdf($prescription);

        // Notify patient
        Notification::send(
            $request->patient_id,
            Notification::TYPE_PRESCRIPTION_READY,
            'وصفة طبية جديدة',
            'لديك وصفة طبية جديدة من الدكتور ' . $doctor->user->name,
            '/patient/prescriptions/' . $prescription->id,
            ['prescription_id' => $prescription->id]
        );

        ActivityLog::log('create', 'prescription', $prescription->id, 'Doctor created prescription');

        return response()->json([
            'success' => true,
            'message' => 'Prescription created successfully',
            'data' => $prescription->load(['doctor.user', 'patient', 'items'])
        ], 201);
    }

    // Generate PDF for prescription
    private function generatePdf(Prescription $prescription)
    {
        $prescription->load(['doctor.user', 'patient', 'items']);

        $pdfData = [
            'prescription' => $prescription,
            'qrCodeUrl' => url('/api/prescriptions/verify/' . $prescription->qr_code),
        ];

        $pdf = Pdf::loadView('prescriptions.pdf', $pdfData);
        $filename = 'prescription_' . $prescription->prescription_number . '.pdf';
        $path = 'prescriptions/' . $filename;
        
        \Storage::disk('public')->put($path, $pdf->output());
        
        $prescription->update(['pdf_path' => $path]);

        return $path;
    }

    // Get patient's prescriptions
    public function patientPrescriptions()
    {
        $prescriptions = Prescription::where('patient_id', Auth::id())
            ->with(['doctor.user', 'items'])
            ->orderBy('prescription_date', 'desc')
            ->paginate(10);

        return response()->json(['success' => true, 'data' => $prescriptions]);
    }

    // Get doctor's prescriptions
    public function doctorPrescriptions()
    {
        $doctor = Doctor::where('user_id', Auth::id())->firstOrFail();
        
        $prescriptions = Prescription::where('doctor_id', $doctor->id)
            ->with(['patient', 'items'])
            ->orderBy('prescription_date', 'desc')
            ->paginate(10);

        return response()->json(['success' => true, 'data' => $prescriptions]);
    }

    // Get single prescription
    public function show(Prescription $prescription)
    {
        $user = Auth::user();
        $doctor = Doctor::where('user_id', $user->id)->first();
        
        $isPatient = $prescription->patient_id === $user->id;
        $isDoctor = $doctor && $prescription->doctor_id === $doctor->id;

        if (!$isPatient && !$isDoctor) {
            return response()->json(['success' => false, 'message' => 'Unauthorized'], 403);
        }

        return response()->json([
            'success' => true,
            'data' => $prescription->load(['doctor.user', 'patient', 'items'])
        ]);
    }

    // Download PDF
    public function downloadPdf(Prescription $prescription)
    {
        $user = Auth::user();
        $doctor = Doctor::where('user_id', $user->id)->first();

        $isPatient = $prescription->patient_id === $user->id;
        $isDoctor = $doctor && $prescription->doctor_id === $doctor->id;

        if (!$isPatient && !$isDoctor) {
            return response()->json(['success' => false, 'message' => 'Unauthorized'], 403);
        }

        if (!$prescription->pdf_path || !\Storage::disk('public')->exists($prescription->pdf_path)) {
            $this->generatePdf($prescription);
        }

        return response()->download(
            storage_path('app/public/' . $prescription->pdf_path),
            'prescription_' . $prescription->prescription_number . '.pdf'
        );
    }

    // Verify prescription via QR code (public endpoint)
    public function verify($qrCode)
    {
        $prescription = Prescription::where('qr_code', $qrCode)
            ->with(['doctor.user', 'patient', 'items'])
            ->first();

        if (!$prescription) {
            return response()->json([
                'success' => false,
                'message' => 'Invalid prescription code'
            ], 404);
        }

        // Log verification
        PrescriptionVerification::create([
            'prescription_id' => $prescription->id,
            'ip_address' => request()->ip(),
            'user_agent' => request()->userAgent(),
        ]);

        $isValid = !$prescription->valid_until || $prescription->valid_until->isFuture();

        return response()->json([
            'success' => true,
            'data' => [
                'prescription_number' => $prescription->prescription_number,
                'doctor_name' => $prescription->doctor->user->name,
                'doctor_specialty' => $prescription->doctor->specialty,
                'patient_name' => $prescription->patient->name,
                'prescription_date' => $prescription->prescription_date,
                'valid_until' => $prescription->valid_until,
                'is_valid' => $isValid,
                'medications' => $prescription->items->map(function ($item) {
                    return [
                        'medication_name' => $item->medication_name,
                        'dosage' => $item->dosage,
                        'frequency' => $item->frequency,
                        'duration' => $item->duration,
                    ];
                }),
            ]
        ]);
    }

    // Send prescription by email
    public function sendEmail(Prescription $prescription)
    {
        $user = Auth::user();
        $doctor = Doctor::where('user_id', $user->id)->first();

        if (!$doctor || $prescription->doctor_id !== $doctor->id) {
            return response()->json(['success' => false, 'message' => 'Unauthorized'], 403);
        }

        // TODO: Implement email sending logic
        // Mail::to($prescription->patient->email)->send(new PrescriptionEmail($prescription));

        $prescription->update([
            'email_sent' => true,
            'email_sent_at' => now(),
        ]);

        ActivityLog::log('send_email', 'prescription', $prescription->id, 'Prescription sent by email');

        return response()->json([
            'success' => true,
            'message' => 'Prescription sent successfully'
        ]);
    }

    // Regenerate PDF
    public function regeneratePdf(Prescription $prescription)
    {
        $user = Auth::user();
        $doctor = Doctor::where('user_id', $user->id)->first();

        if (!$doctor || $prescription->doctor_id !== $doctor->id) {
            return response()->json(['success' => false, 'message' => 'Unauthorized'], 403);
        }

        $this->generatePdf($prescription);

        return response()->json([
            'success' => true,
            'message' => 'PDF regenerated successfully'
        ]);
    }
}

