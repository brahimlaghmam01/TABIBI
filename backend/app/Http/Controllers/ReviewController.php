<?php

namespace App\Http\Controllers;

use App\Models\Review;
use App\Models\Doctor;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class ReviewController extends Controller
{
    public function index($doctorId)
    {
        $reviews = Review::with('patient:id,name,avatar')
            ->where('doctor_id', $doctorId)
            ->where('is_approved', true)
            ->orderBy('created_at', 'desc')
            ->paginate(10);

        return $this->successResponse($reviews);
    }

    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'doctor_id' => 'required|exists:doctors,id',
            'rating' => 'required|integer|min:1|max:5',
            'comment' => 'nullable|string|max:500',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Validation failed', 422, $validator->errors());
        }

        // Check if user already reviewed this doctor
        $existing = Review::where('doctor_id', $request->doctor_id)
            ->where('patient_id', auth()->id())
            ->exists();

        if ($existing) {
            return $this->errorResponse('You have already reviewed this doctor', 409);
        }

        $review = Review::create([
            'doctor_id' => $request->doctor_id,
            'patient_id' => auth()->id(),
            'rating' => $request->rating,
            'comment' => $request->comment,
            'is_approved' => false, // Needs admin approval
        ]);

        return $this->successResponse($review, 'Review submitted for approval', 201);
    }

    public function update(Request $request, $id)
    {
        $review = Review::findOrFail($id);

        if ($review->patient_id !== auth()->id()) {
            return $this->errorResponse('Unauthorized', 403);
        }

        $validator = Validator::make($request->all(), [
            'rating' => 'sometimes|integer|min:1|max:5',
            'comment' => 'nullable|string|max:500',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Validation failed', 422, $validator->errors());
        }

        $review->update($request->only(['rating', 'comment']));
        $review->is_approved = false; // Needs re-approval after edit

        return $this->successResponse($review, 'Review updated');
    }

    public function destroy($id)
    {
        $review = Review::findOrFail($id);

        if ($review->patient_id !== auth()->id() && auth()->user()->role !== 'admin') {
            return $this->errorResponse('Unauthorized', 403);
        }

        $review->delete();

        // Update doctor rating
        $this->updateDoctorRating($review->doctor_id);

        return $this->successResponse(null, 'Review deleted');
    }

    private function updateDoctorRating($doctorId)
    {
        $doctor = Doctor::findOrFail($doctorId);
        $reviews = Review::where('doctor_id', $doctorId)->where('is_approved', true);
        
        $doctor->update([
            'rating' => $reviews->avg('rating') ?? 0,
            'total_reviews' => $reviews->count(),
        ]);
    }
}

