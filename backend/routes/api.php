<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\DoctorController;
use App\Http\Controllers\AppointmentController;
use App\Http\Controllers\MessageController;
use App\Http\Controllers\ReviewController;
use App\Http\Controllers\SubscriptionController;
use App\Http\Controllers\AdminController;
use App\Http\Controllers\HomeVisitController;
use App\Http\Controllers\TeleconsultationController;
use App\Http\Controllers\PrescriptionController;
use App\Http\Controllers\ConsentController;
use App\Http\Controllers\NotificationController;
use App\Http\Controllers\PaymentController;
use App\Http\Controllers\ConversationController;
use App\Http\Controllers\DoctorProfileController;

/*
|--------------------------------------------------------------------------
| API Routes
|--------------------------------------------------------------------------
*/

// Public routes
Route::prefix('auth')->group(function () {
    Route::post('/register', [AuthController::class, 'register']);
    Route::post('/login', [AuthController::class, 'login']);
    Route::post('/forgot-password', [AuthController::class, 'forgotPassword']);
    Route::post('/reset-password', [AuthController::class, 'resetPassword']);
});

// Public doctor routes
Route::get('/doctors', [DoctorController::class, 'index']);
Route::get('/doctors/specialties', [DoctorController::class, 'getSpecialties']);
Route::get('/doctors/cities', [DoctorController::class, 'getCities']);
Route::get('/doctors/home-visit', [HomeVisitController::class, 'availableDoctors']);
Route::get('/doctors/teleconsult', [TeleconsultationController::class, 'availableDoctors']);
Route::get('/doctors/{id}', [DoctorController::class, 'show'])->whereNumber('id');
Route::get('/doctors/{id}/schedules', [DoctorController::class, 'getSchedules'])->whereNumber('id');
Route::get('/doctors/{id}/blocked-dates', [DoctorController::class, 'getBlockedDates'])->whereNumber('id');
Route::get('/doctors/{id}/stats', [DoctorController::class, 'getStats'])->whereNumber('id');
// Consolidated dashboard payload for doctors (owner or admin only)
Route::get('/doctors/{id}/dashboard', [DoctorController::class, 'dashboard'])->whereNumber('id');
Route::get('/doctors/{id}/available-slots', [AppointmentController::class, 'getAvailableSlots'])->whereNumber('id');
// Extended doctor profile (public)
Route::get('/doctors/{id}/profile', [DoctorProfileController::class, 'show'])->whereNumber('id');
Route::get('/doctors/{id}/schedule-exceptions', [DoctorProfileController::class, 'scheduleExceptions']);

// Subscription plans (public)
Route::get('/subscriptions/plans', [SubscriptionController::class, 'getPlans']);

// Prescription verification (public)
Route::get('/prescriptions/verify/{qrCode}', [PrescriptionController::class, 'verify']);

// Public disclaimers
Route::get('/disclaimers', [ConsentController::class, 'getDisclaimers']);

// Check doctor availability (public)
Route::get('/availability/check', [DoctorProfileController::class, 'checkAvailability']);

// Protected routes
Route::middleware('auth:api')->group(function () {
    // Auth
    Route::get('/auth/me', [AuthController::class, 'me']);
    Route::post('/auth/logout', [AuthController::class, 'logout']);
    Route::post('/auth/refresh', [AuthController::class, 'refresh']);

    // Appointments
    Route::get('/appointments', [AppointmentController::class, 'index']);
    Route::post('/appointments', [AppointmentController::class, 'store']);
    Route::get('/appointments/{id}', [AppointmentController::class, 'show']);
    Route::patch('/appointments/{id}/status', [AppointmentController::class, 'updateStatus']);

    // Messages (legacy)
    Route::get('/messages/conversations', [MessageController::class, 'getConversations']);
    Route::get('/messages/{userId}', [MessageController::class, 'getMessages']);
    Route::post('/messages', [MessageController::class, 'send']);
    Route::patch('/messages/{id}/read', [MessageController::class, 'markAsRead']);
    Route::get('/messages/unread/count', [MessageController::class, 'getUnreadCount']);

    // Conversations (new)
    Route::get('/conversations', [ConversationController::class, 'index']);
    Route::post('/conversations', [ConversationController::class, 'store']);
    Route::get('/conversations/{id}', [ConversationController::class, 'show']);
    Route::delete('/conversations/{id}', [ConversationController::class, 'destroy']);
    Route::get('/conversations/{id}/messages', [ConversationController::class, 'messages']);
    Route::post('/conversations/{id}/messages', [ConversationController::class, 'sendMessage']);
    Route::post('/conversations/{id}/participants', [ConversationController::class, 'addParticipant']);
    Route::delete('/conversations/{id}/participants', [ConversationController::class, 'removeParticipant']);
    Route::get('/conversations/unread/count', [ConversationController::class, 'unreadCount']);

    // Payments
    Route::get('/payments', [PaymentController::class, 'index']);
    Route::post('/payments', [PaymentController::class, 'store']);
    Route::get('/payments/{id}', [PaymentController::class, 'show']);
    Route::patch('/payments/{id}/status', [PaymentController::class, 'updateStatus']);
    Route::get('/payments/doctor', [PaymentController::class, 'doctorPayments']);
    Route::get('/payments/doctor/stats', [PaymentController::class, 'doctorStats']);

    // Reviews
    Route::post('/reviews', [ReviewController::class, 'store']);
    Route::put('/reviews/{id}', [ReviewController::class, 'update']);
    Route::delete('/reviews/{id}', [ReviewController::class, 'destroy']);

    // Subscriptions (for doctors)
    Route::get('/subscriptions/current', [SubscriptionController::class, 'getCurrentSubscription']);
    Route::post('/subscriptions', [SubscriptionController::class, 'subscribe']);
    Route::delete('/subscriptions', [SubscriptionController::class, 'cancel']);

    // Doctor profile management (extended)
    Route::get('/doctors/me/profile', [DoctorProfileController::class, 'myProfile']);
    Route::put('/doctors/me/profile', [DoctorProfileController::class, 'update']);
    // Schedule exceptions
    Route::get('/doctors/me/schedule-exceptions', [DoctorProfileController::class, 'scheduleExceptions']);
    Route::post('/doctors/me/schedule-exceptions', [DoctorProfileController::class, 'addScheduleException']);
    Route::put('/doctors/me/schedule-exceptions/{id}', [DoctorProfileController::class, 'updateScheduleException']);
    Route::delete('/doctors/me/schedule-exceptions/{id}', [DoctorProfileController::class, 'deleteScheduleException']);

    // Doctor profile management (basic)
    Route::put('/doctors/{id}', [DoctorController::class, 'update']);
    Route::put('/doctors/{id}/schedules', [DoctorController::class, 'updateSchedule']);
    // Allow doctor to fetch or create/update their own profile
    Route::get('/doctors/me', [DoctorController::class, 'meProfile']);
    Route::post('/doctors/me', [DoctorController::class, 'upsertProfile']);
    // Doctor self dashboard
    Route::get('/doctors/me/dashboard', [DoctorController::class, 'dashboard']);
    // Doctor blocked dates (only for authenticated doctor users)
    Route::post('/doctors/{id}/blocked-dates', [DoctorController::class, 'addBlockedDate']);
    Route::delete('/doctors/{id}/blocked-dates/{blocked}', [DoctorController::class, 'removeBlockedDate']);

    // Home Visit routes
    Route::prefix('home-visits')->group(function () {
        Route::post('/', [HomeVisitController::class, 'store']);
        Route::get('/patient', [HomeVisitController::class, 'patientVisits']);
        Route::get('/doctor', [HomeVisitController::class, 'doctorVisits']);
        Route::patch('/{homeVisit}/status', [HomeVisitController::class, 'updateStatus']);
        Route::post('/{homeVisit}/tracking', [HomeVisitController::class, 'updateTracking']);
        Route::get('/{homeVisit}/tracking', [HomeVisitController::class, 'getTracking']);
        Route::post('/{homeVisit}/cancel', [HomeVisitController::class, 'cancel']);
    });

    // Teleconsultation routes
    Route::prefix('teleconsultations')->group(function () {
        Route::post('/', [TeleconsultationController::class, 'store']);
        Route::get('/patient', [TeleconsultationController::class, 'patientConsultations']);
        Route::get('/doctor', [TeleconsultationController::class, 'doctorConsultations']);
        Route::get('/{teleconsultation}', [TeleconsultationController::class, 'show']);
        Route::post('/{teleconsultation}/start', [TeleconsultationController::class, 'start']);
        Route::post('/{teleconsultation}/end', [TeleconsultationController::class, 'end']);
        Route::get('/{teleconsultation}/messages', [TeleconsultationController::class, 'getMessages']);
        Route::post('/{teleconsultation}/messages', [TeleconsultationController::class, 'sendMessage']);
        Route::post('/{teleconsultation}/files', [TeleconsultationController::class, 'uploadFile']);
        Route::post('/{teleconsultation}/cancel', [TeleconsultationController::class, 'cancel']);
    });

    // Notifications
    Route::get('/notifications', [NotificationController::class, 'index']);
    Route::patch('/notifications/{id}/read', [NotificationController::class, 'markAsRead']);

    // Prescription routes
    Route::prefix('prescriptions')->group(function () {
        Route::post('/', [PrescriptionController::class, 'store']);
        Route::get('/patient', [PrescriptionController::class, 'patientPrescriptions']);
        Route::get('/doctor', [PrescriptionController::class, 'doctorPrescriptions']);
        Route::get('/{prescription}', [PrescriptionController::class, 'show']);
        Route::get('/{prescription}/download', [PrescriptionController::class, 'downloadPdf']);
        Route::post('/{prescription}/email', [PrescriptionController::class, 'sendEmail']);
        Route::post('/{prescription}/regenerate-pdf', [PrescriptionController::class, 'regeneratePdf']);
    });

    // Consent and Legal routes
    Route::prefix('consent')->group(function () {
        Route::post('/disclaimers/accept', [ConsentController::class, 'acceptDisclaimer']);
        Route::get('/disclaimers/check', [ConsentController::class, 'checkAcceptance']);
        Route::post('/record', [ConsentController::class, 'recordConsent']);
        Route::post('/{consent}/revoke', [ConsentController::class, 'revokeConsent']);
        Route::get('/history', [ConsentController::class, 'getConsentHistory']);
        Route::get('/activity-logs', [ConsentController::class, 'getActivityLogs']);
    });
});

// Admin routes
Route::middleware(['auth:api', 'admin'])->prefix('admin')->group(function () {
    Route::get('/dashboard', [AdminController::class, 'dashboard']);
    Route::get('/users', [AdminController::class, 'getUsers']);
    Route::patch('/users/{id}/toggle-status', [AdminController::class, 'toggleUserStatus']);
    Route::get('/doctors', [AdminController::class, 'getDoctors']);
    Route::patch('/doctors/{id}/verify', [AdminController::class, 'verifyDoctor']);
    Route::get('/reviews/pending', [AdminController::class, 'getPendingReviews']);
    Route::patch('/reviews/{id}/approve', [AdminController::class, 'approveReview']);
    Route::delete('/reviews/{id}/reject', [AdminController::class, 'rejectReview']);
    Route::get('/subscriptions', [AdminController::class, 'getSubscriptions']);
    // Admin payment routes
    Route::get('/payments', [PaymentController::class, 'adminIndex']);
    Route::get('/payments/stats', [PaymentController::class, 'adminStats']);
});

