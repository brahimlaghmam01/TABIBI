<?php

namespace App\Http\Controllers;

use App\Models\Subscription;
use App\Models\Doctor;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class SubscriptionController extends Controller
{
    public function getPlans()
    {
        $plans = [
            [
                'id' => 'basic',
                'name' => 'Basic',
                'name_ar' => 'أساسي',
                'name_fr' => 'Basique',
                'price' => 99,
                'features' => [
                    'Profile listing',
                    'Up to 50 appointments/month',
                    'Basic analytics',
                ],
            ],
            [
                'id' => 'premium',
                'name' => 'Premium',
                'name_ar' => 'متميز',
                'name_fr' => 'Premium',
                'price' => 199,
                'features' => [
                    'Featured profile listing',
                    'Unlimited appointments',
                    'Advanced analytics',
                    'Priority support',
                ],
            ],
            [
                'id' => 'enterprise',
                'name' => 'Enterprise',
                'name_ar' => 'مؤسسي',
                'name_fr' => 'Entreprise',
                'price' => 399,
                'features' => [
                    'Top featured listing',
                    'Unlimited appointments',
                    'Full analytics suite',
                    'Dedicated support',
                    'Multi-location support',
                ],
            ],
        ];

        return $this->successResponse($plans);
    }

    public function getCurrentSubscription()
    {
        $user = auth()->user();
        
        if ($user->role !== 'doctor') {
            return $this->errorResponse('Only doctors can have subscriptions', 403);
        }

        $subscription = Subscription::where('doctor_id', $user->doctor->id)
            ->where('is_active', true)
            ->first();

        return $this->successResponse($subscription);
    }

    public function subscribe(Request $request)
    {
        $user = auth()->user();
        
        if ($user->role !== 'doctor') {
            return $this->errorResponse('Only doctors can subscribe', 403);
        }

        $validator = Validator::make($request->all(), [
            'plan_type' => 'required|in:basic,premium,enterprise',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Validation failed', 422, $validator->errors());
        }

        $prices = ['basic' => 99, 'premium' => 199, 'enterprise' => 399];

        // Deactivate existing subscription
        Subscription::where('doctor_id', $user->doctor->id)
            ->where('is_active', true)
            ->update(['is_active' => false]);

        $subscription = Subscription::create([
            'doctor_id' => $user->doctor->id,
            'plan_type' => $request->plan_type,
            'price' => $prices[$request->plan_type],
            'starts_at' => now(),
            'ends_at' => now()->addMonth(),
            'is_active' => true,
            'payment_status' => 'pending',
        ]);

        // Update featured status for premium/enterprise
        if (in_array($request->plan_type, ['premium', 'enterprise'])) {
            Doctor::where('id', $user->doctor->id)->update(['is_featured' => true]);
        }

        return $this->successResponse($subscription, 'Subscription created', 201);
    }

    public function cancel()
    {
        $user = auth()->user();
        
        if ($user->role !== 'doctor') {
            return $this->errorResponse('Only doctors can cancel subscriptions', 403);
        }

        $subscription = Subscription::where('doctor_id', $user->doctor->id)
            ->where('is_active', true)
            ->first();

        if (!$subscription) {
            return $this->errorResponse('No active subscription found', 404);
        }

        $subscription->update(['is_active' => false]);
        Doctor::where('id', $user->doctor->id)->update(['is_featured' => false]);

        return $this->successResponse(null, 'Subscription cancelled');
    }
}

