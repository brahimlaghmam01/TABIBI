<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Doctor;
use App\Models\DoctorProfile;
use App\Models\PasswordReset;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Facades\Mail;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Str;
use Tymon\JWTAuth\Facades\JWTAuth;

class AuthController extends Controller
{
    /**
     * Register a new user (patient or doctor)
     */
    public function register(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'name' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:6|confirmed',
            'phone' => 'nullable|string|max:20',
            'role' => 'required|in:patient,doctor',
            // Doctor specific fields
            'specialty' => 'required_if:role,doctor|string|max:255',
            'city' => 'nullable|string|max:255',
            'bio' => 'nullable|string',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Validation failed', 422, $validator->errors());
        }

        // Create user
        $user = User::create([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->password),
            'phone' => $request->phone,
            'role' => $request->role,
        ]);

        // If registering as doctor, create doctor record AND doctor_profile
        if ($request->role === 'doctor') {
            // Create doctor record
            $doctor = Doctor::create([
                'user_id' => $user->id,
                'specialty' => $request->specialty ?? 'General',
                'city' => $request->city ?? null,
                'bio' => $request->bio ?? null,
            ]);

            // Create doctor_profile record
            DoctorProfile::create([
                'doctor_id' => $doctor->id,
                'cabinet_name' => $request->cabinet_name ?? null,
                'cabinet_address' => $request->cabinet_address ?? null,
                'cabinet_city' => $request->city ?? null,
                'cabinet_phone' => $request->phone ?? null,
                'specializations' => json_encode([$request->specialty ?? 'General']),
                'languages' => json_encode(['Arabic', 'French', 'English']),
            ]);
        }

        $token = JWTAuth::fromUser($user);

        return $this->successResponse([
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'phone' => $user->phone,
                'role' => $user->role,
            ],
            'token' => $token,
        ], 'Registration successful', 201);
    }

    /**
     * Login user - automatically detects role from database
     */
    public function login(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|email',
            'password' => 'required|string',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Validation failed', 422, $validator->errors());
        }

        $credentials = $request->only('email', 'password');

        if (!$token = JWTAuth::attempt($credentials)) {
            return $this->errorResponse('Invalid credentials', 401);
        }

        $user = auth()->user();

        // Check if user is active
        if (!$user->is_active) {
            auth()->logout();
            return $this->errorResponse('Account is deactivated', 401);
        }

        return $this->successResponse([
            'user' => [
                'id' => $user->id,
                'name' => $user->name,
                'email' => $user->email,
                'phone' => $user->phone,
                'role' => $user->role,
                'avatar' => $user->avatar,
            ],
            'token' => $token,
        ], 'Login successful');
    }

    /**
     * Get current authenticated user
     */
    public function me()
    {
        $user = auth()->user();
        
        $userData = [
            'id' => $user->id,
            'name' => $user->name,
            'email' => $user->email,
            'phone' => $user->phone,
            'role' => $user->role,
            'avatar' => $user->avatar,
            'is_active' => $user->is_active,
        ];

        if ($user->role === 'doctor') {
            // Load doctor with user relationship
            $doctor = Doctor::with('user:id,name,email,phone,avatar')->where('user_id', $user->id)->first();
            
            // Return user with doctor data embedded
            $userData['doctor'] = $doctor ? [
                'id' => $doctor->id,
                'specialty' => $doctor->specialty,
                'city' => $doctor->city,
                'price' => $doctor->price,
                'bio' => $doctor->bio,
                'is_verified' => $doctor->is_verified,
            ] : null;
        }

        return $this->successResponse($userData);
    }

    /**
     * Logout user
     */
    public function logout()
    {
        auth()->logout();
        return $this->successResponse(null, 'Successfully logged out');
    }

    /**
     * Refresh JWT token
     */
    public function refresh()
    {
        $token = JWTAuth::refresh();
        return $this->successResponse(['token' => $token], 'Token refreshed');
    }

    /**
     * Handle forgot password request
     */
    public function forgotPassword(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|email|exists:users,email',
        ], [
            'email.exists' => 'البريد الإلكتروني غير مسجل في النظام',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Validation failed', 422, $validator->errors());
        }

        $email = $request->email;

        // Find user by email
        $user = User::where('email', $email)->first();

        if (!$user) {
            return $this->errorResponse('البريد الإلكتروني غير مسجل في النظام', 404);
        }

        // Delete any existing reset tokens for this email
        PasswordReset::deleteByEmail($email);

        // Generate secure random token
        $token = Str::random(64);

        // Save token to database
        PasswordReset::create([
            'email' => $email,
            'token' => $token,
            'created_at' => now(),
        ]);

        // Build reset URL - using frontend URL
        $resetUrl = config('app.frontend_url', 'http://localhost:5173') . '/reset-password?token=' . $token . '&email=' . urlencode($email);

        try {
            // Send email with reset link (for demo purposes, we'll log it)
            // In production, uncomment the Mail facade below
            Mail::send('emails.password-reset', [
                'resetUrl' => $resetUrl,
                'user' => $user,
            ], function ($message) use ($email, $user) {
                $message->to($email, $user->name)
                    ->subject('استعادة كلمة المرور - Tabibii | طبيبي');
            });

            // Log for development purposes
            Log::info('Password reset link: ' . $resetUrl);
        } catch (\Exception $e) {
            // Log the error but don't expose it to user
            Log::error('Failed to send password reset email: ' . $e->getMessage());
            
            // For development: return the link in response
            return $this->successResponse([
                'reset_url' => $resetUrl,
                'message' => 'تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني'
            ], 'تم إرسال رابط إعادة تعيين كلمة المرور');
        }

        return $this->successResponse([
            'message' => 'تم إرسال رابط إعادة تعيين كلمة المرور إلى بريدك الإلكتروني'
        ], 'تم إرسال رابط إعادة تعيين كلمة المرور');
    }

    /**
     * Handle reset password request
     */
    public function resetPassword(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'token' => 'required|string',
            'email' => 'required|email',
            'password' => 'required|string|min:6|confirmed',
        ], [
            'password.min' => 'كلمة المرور يجب أن تكون 6 أحرف على الأقل',
            'password.confirmed' => 'كلمات المرور غير متطابقة',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Validation failed', 422, $validator->errors());
        }

        $token = $request->token;
        $email = $request->email;
        $password = $request->password;

        // Find valid token
        $reset = PasswordReset::findValidToken($email, $token);

        if (!$reset) {
            return $this->errorResponse('رابط إعادة تعيين كلمة المرور غير صالح أو منتهي الصلاحية', 400);
        }

        // Find user by email
        $user = User::where('email', $email)->first();

        if (!$user) {
            return $this->errorResponse('المستخدم غير موجود', 404);
        }

        // Update user password
        $user->password = Hash::make($password);
        $user->save();

        // Delete the reset token
        $reset->delete();

        return $this->successResponse([
            'message' => 'تم إعادة تعيين كلمة المرور بنجاح'
        ], 'تم إعادة تعيين كلمة المرور بنجاح');
    }
}

