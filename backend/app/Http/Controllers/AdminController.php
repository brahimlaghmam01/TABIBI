<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Doctor;
use App\Models\Appointment;
use App\Models\Review;
use App\Models\Subscription;
use Illuminate\Http\Request;

class AdminController extends Controller
{
    public function dashboard()
    {
        $stats = [
            'total_users' => User::count(),
            'total_doctors' => Doctor::count(),
            'total_patients' => User::where('role', 'patient')->count(),
            'total_appointments' => Appointment::count(),
            'pending_appointments' => Appointment::where('status', 'pending')->count(),
            'completed_appointments' => Appointment::where('status', 'completed')->count(),
            'total_reviews' => Review::count(),
            'pending_reviews' => Review::where('is_approved', false)->count(),
            'active_subscriptions' => Subscription::where('is_active', true)->count(),
            'revenue_this_month' => Subscription::where('payment_status', 'paid')
                ->whereMonth('created_at', now()->month)
                ->sum('price'),
        ];

        return $this->successResponse($stats);
    }

    public function getUsers(Request $request)
    {
        $query = User::query();

        if ($request->has('role')) {
            $query->where('role', $request->role);
        }

        if ($request->has('search')) {
            $query->where(function ($q) use ($request) {
                $q->where('name', 'like', '%' . $request->search . '%')
                    ->orWhere('email', 'like', '%' . $request->search . '%');
            });
        }

        $users = $query->orderBy('created_at', 'desc')->paginate(20);

        return $this->successResponse($users);
    }

    public function toggleUserStatus($id)
    {
        $user = User::findOrFail($id);
        $user->update(['is_active' => !$user->is_active]);

        return $this->successResponse($user, 'User status updated');
    }

    public function getDoctors(Request $request)
    {
        $query = Doctor::with('user:id,name,email,phone,is_active');

        if ($request->has('verified')) {
            $query->where('is_verified', $request->boolean('verified'));
        }

        $doctors = $query->orderBy('created_at', 'desc')->paginate(20);

        return $this->successResponse($doctors);
    }

    public function verifyDoctor($id)
    {
        $doctor = Doctor::findOrFail($id);
        $doctor->update(['is_verified' => !$doctor->is_verified]);

        return $this->successResponse($doctor, 'Doctor verification status updated');
    }

    public function getPendingReviews()
    {
        $reviews = Review::with(['doctor.user:id,name', 'patient:id,name'])
            ->where('is_approved', false)
            ->orderBy('created_at', 'desc')
            ->paginate(20);

        return $this->successResponse($reviews);
    }

    public function approveReview($id)
    {
        $review = Review::findOrFail($id);
        $review->update(['is_approved' => true]);

        // Update doctor rating
        $doctor = Doctor::findOrFail($review->doctor_id);
        $reviews = Review::where('doctor_id', $review->doctor_id)->where('is_approved', true);
        $doctor->update([
            'rating' => $reviews->avg('rating') ?? 0,
            'total_reviews' => $reviews->count(),
        ]);

        return $this->successResponse($review, 'Review approved');
    }

    public function rejectReview($id)
    {
        $review = Review::findOrFail($id);
        $review->delete();

        return $this->successResponse(null, 'Review rejected and deleted');
    }

    public function getSubscriptions(Request $request)
    {
        $query = Subscription::with('doctor.user:id,name,email');

        if ($request->has('active')) {
            $query->where('is_active', $request->boolean('active'));
        }

        $subscriptions = $query->orderBy('created_at', 'desc')->paginate(20);

        return $this->successResponse($subscriptions);
    }
}

