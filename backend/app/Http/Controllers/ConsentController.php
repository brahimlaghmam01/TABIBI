<?php

namespace App\Http\Controllers;

use App\Models\ConsentRecord;
use App\Models\Disclaimer;
use App\Models\DisclaimerAcceptance;
use App\Models\ActivityLog;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class ConsentController extends Controller
{
    // Get all active disclaimers
    public function getDisclaimers(Request $request)
    {
        $type = $request->get('type');
        
        $query = Disclaimer::where('is_active', true);
        
        if ($type) {
            $query->where('type', $type);
        }
        
        $disclaimers = $query->orderBy('sort_order')->get();
        
        return response()->json(['success' => true, 'data' => $disclaimers]);
    }

    // Accept a disclaimer
    public function acceptDisclaimer(Request $request)
    {
        $request->validate([
            'disclaimer_id' => 'required|exists:disclaimers,id',
        ]);

        $acceptance = DisclaimerAcceptance::updateOrCreate(
            [
                'user_id' => Auth::id(),
                'disclaimer_id' => $request->disclaimer_id,
            ],
            [
                'accepted_at' => now(),
                'ip_address' => $request->ip(),
                'user_agent' => $request->userAgent(),
            ]
        );

        ActivityLog::log('accept', 'disclaimer', (int) $request->disclaimer_id, 'User accepted disclaimer');

        return response()->json([
            'success' => true,
            'message' => 'Disclaimer accepted',
            'data' => $acceptance
        ]);
    }

    // Check if user has accepted required disclaimers
    public function checkAcceptance(Request $request)
    {
        $type = $request->get('type');
        
        $requiredDisclaimers = Disclaimer::where('is_active', true)
            ->where('is_required', true);
            
        if ($type) {
            $requiredDisclaimers->where('type', $type);
        }
        
        $requiredIds = $requiredDisclaimers->pluck('id');
        
        $acceptedIds = DisclaimerAcceptance::where('user_id', Auth::id())
            ->whereIn('disclaimer_id', $requiredIds)
            ->pluck('disclaimer_id');
        
        $missingDisclaimers = Disclaimer::whereIn('id', $requiredIds->diff($acceptedIds))->get();
        
        return response()->json([
            'success' => true,
            'data' => [
                'all_accepted' => $missingDisclaimers->isEmpty(),
                'missing_disclaimers' => $missingDisclaimers,
            ]
        ]);
    }

    // Record consent for medical data
    public function recordConsent(Request $request)
    {
        $request->validate([
            'consent_type' => 'required|string',
            'related_type' => 'nullable|string',
            'related_id' => 'nullable|integer',
            'consent_text' => 'required|string',
        ]);

        $consent = ConsentRecord::create([
            'user_id' => Auth::id(),
            'consent_type' => $request->consent_type,
            'related_type' => $request->related_type,
            'related_id' => $request->related_id,
            'consent_text' => $request->consent_text,
            'ip_address' => $request->ip(),
            'user_agent' => $request->userAgent(),
            'given_at' => now(),
        ]);

        ActivityLog::log('give_consent', 'consent_record', $consent->id, 
            "User gave consent for: {$request->consent_type}");

        return response()->json([
            'success' => true,
            'message' => 'Consent recorded',
            'data' => $consent
        ]);
    }

    // Revoke consent
    public function revokeConsent(ConsentRecord $consent)
    {
        if ($consent->user_id !== Auth::id()) {
            return response()->json(['success' => false, 'message' => 'Unauthorized'], 403);
        }

        $consent->update([
            'revoked_at' => now(),
        ]);

        ActivityLog::log('revoke_consent', 'consent_record', $consent->id, 
            "User revoked consent for: {$consent->consent_type}");

        return response()->json([
            'success' => true,
            'message' => 'Consent revoked'
        ]);
    }

    // Get user's consent history
    public function getConsentHistory()
    {
        $consents = ConsentRecord::where('user_id', Auth::id())
            ->orderBy('given_at', 'desc')
            ->get();

        return response()->json(['success' => true, 'data' => $consents]);
    }

    // Get activity logs (for admin or user's own logs)
    public function getActivityLogs(Request $request)
    {
        $user = Auth::user();
        
        $query = ActivityLog::query();
        
        // Non-admin users can only see their own logs
        if ($user->role !== 'admin') {
            $query->where('user_id', $user->id);
        }
        
        if ($request->has('action')) {
            $query->where('action', $request->action);
        }
        
        if ($request->has('model_type')) {
            $query->where('model_type', $request->model_type);
        }
        
        $logs = $query->orderBy('created_at', 'desc')->paginate(20);

        return response()->json(['success' => true, 'data' => $logs]);
    }
}

