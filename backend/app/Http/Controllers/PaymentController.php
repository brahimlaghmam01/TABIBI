<?php

namespace App\Http\Controllers;

use App\Models\Payment;
use App\Models\Appointment;
use App\Models\Subscription;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class PaymentController extends Controller
{
    /**
     * List user's payments
     */
    public function index(Request $request)
    {
        $user = auth()->user();
        
        $payments = Payment::where('user_id', $user->id)
            ->with(['doctor.user', 'appointment', 'subscription'])
            ->orderBy('created_at', 'desc')
            ->paginate(15);

        return $this->successResponse($payments);
    }

    /**
     * List doctor's payments (for doctors)
     */
    public function doctorPayments(Request $request)
    {
        $user = auth()->user();
        
        if (!$user->isDoctor()) {
            return $this->errorResponse('Unauthorized', 403);
        }

        $doctor = $user->doctor;
        
        $payments = Payment::where('doctor_id', $doctor->id)
            ->with(['user', 'appointment', 'subscription'])
            ->orderBy('created_at', 'desc')
            ->paginate(15);

        return $this->successResponse($payments);
    }

    /**
     * Get payment details
     */
    public function show($id)
    {
        $payment = Payment::with(['doctor.user', 'user', 'appointment', 'subscription'])
            ->findOrFail($id);

        // Check authorization
        $user = auth()->user();
        if ($payment->user_id !== $user->id && 
            ($user->isDoctor() && $payment->doctor_id !== $user->doctor->id) &&
            !$user->isAdmin()) {
            return $this->errorResponse('Unauthorized', 403);
        }

        return $this->successResponse($payment);
    }

    /**
     * Create payment (initialize payment)
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'doctor_id' => 'required|exists:doctors,id',
            'appointment_id' => 'nullable|exists:appointments,id',
            'subscription_id' => 'nullable|exists:subscriptions,id',
            'amount' => 'required|numeric|min:0',
            'payment_method' => 'required|in:stripe,paypal,cash,bank_transfer',
            'description' => 'nullable|string|max:500',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Validation failed', 422, $validator->errors());
        }

        $user = auth()->user();
        
        // Verify appointment belongs to user if provided
        if ($request->appointment_id) {
            $appointment = Appointment::findOrFail($request->appointment_id);
            if ($appointment->patient_id !== $user->id) {
                return $this->errorResponse('Appointment not found', 404);
            }
        }

        $payment = Payment::create([
            'user_id' => $user->id,
            'doctor_id' => $request->doctor_id,
            'appointment_id' => $request->appointment_id,
            'subscription_id' => $request->subscription_id,
            'amount' => $request->amount,
            'currency' => 'MAD',
            'payment_method' => $request->payment_method,
            'description' => $request->description,
            'status' => Payment::STATUS_PENDING,
        ]);

        return $this->successResponse($payment, 'Payment initialized', 201);
    }

    /**
     * Update payment status (webhook from payment provider)
     */
    public function updateStatus(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'status' => 'required|in:pending,processing,completed,failed,refunded',
            'transaction_id' => 'nullable|string',
            'payment_intent_id' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Validation failed', 422, $validator->errors());
        }

        $payment = Payment::findOrFail($id);

        $updateData = [
            'status' => $request->status,
        ];

        if ($request->transaction_id) {
            $updateData['transaction_id'] = $request->transaction_id;
        }

        if ($request->payment_intent_id) {
            $updateData['payment_intent_id'] = $request->payment_intent_id;
        }

        if ($request->status === Payment::STATUS_COMPLETED) {
            $updateData['paid_at'] = now();
            
            // Update appointment payment status
            if ($payment->appointment_id) {
                $appointment = Appointment::find($payment->appointment_id);
                if ($appointment) {
                    $appointment->update([
                        'is_paid' => true,
                        'paid_amount' => $payment->amount,
                    ]);
                }
            }
        }

        $payment->update($updateData);

        return $this->successResponse($payment, 'Payment status updated');
    }

    /**
     * Get payment statistics for doctor
     */
    public function doctorStats(Request $request)
    {
        $user = auth()->user();
        
        if (!$user->isDoctor()) {
            return $this->errorResponse('Unauthorized', 403);
        }

        $doctor = $user->doctor;

        // Get date range
        $startDate = $request->start_date ?? now()->subMonths(1);
        $endDate = $request->end_date ?? now();

        $stats = [
            'total_earnings' => Payment::where('doctor_id', $doctor->id)
                ->where('status', Payment::STATUS_COMPLETED)
                ->sum('amount'),
            'period_earnings' => Payment::where('doctor_id', $doctor->id)
                ->where('status', Payment::STATUS_COMPLETED)
                ->whereBetween('paid_at', [$startDate, $endDate])
                ->sum('amount'),
            'total_transactions' => Payment::where('doctor_id', $doctor->id)->count(),
            'completed_transactions' => Payment::where('doctor_id', $doctor->id)
                ->where('status', Payment::STATUS_COMPLETED)->count(),
            'pending_transactions' => Payment::where('doctor_id', $doctor->id)
                ->where('status', Payment::STATUS_PENDING)->count(),
            'failed_transactions' => Payment::where('doctor_id', $doctor->id)
                ->where('status', Payment::STATUS_FAILED)->count(),
        ];

        return $this->successResponse($stats);
    }

    /**
     * Admin: Get all payments
     */
    public function adminIndex(Request $request)
    {
        $query = Payment::with(['doctor.user', 'user', 'appointment']);

        // Filters
        if ($request->status) {
            $query->where('status', $request->status);
        }

        if ($request->doctor_id) {
            $query->where('doctor_id', $request->doctor_id);
        }

        if ($request->date_from) {
            $query->where('created_at', '>=', $request->date_from);
        }

        if ($request->date_to) {
            $query->where('created_at', '<=', $request->date_to);
        }

        $payments = $query->orderBy('created_at', 'desc')->paginate(20);

        return $this->successResponse($payments);
    }

    /**
     * Admin: Get payment statistics
     */
    public function adminStats()
    {
        $stats = [
            'total_revenue' => Payment::where('status', Payment::STATUS_COMPLETED)->sum('amount'),
            'monthly_revenue' => Payment::where('status', Payment::STATUS_COMPLETED)
                ->whereMonth('paid_at', now()->month)
                ->sum('amount'),
            'pending_payments' => Payment::where('status', Payment::STATUS_PENDING)->count(),
            'total_transactions' => Payment::count(),
            'by_method' => Payment::selectRaw('payment_method, COUNT(*) as count, SUM(amount) as total')
                ->where('status', Payment::STATUS_COMPLETED)
                ->groupBy('payment_method')
                ->get(),
        ];

        return $this->successResponse($stats);
    }
}

