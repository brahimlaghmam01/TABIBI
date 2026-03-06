<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Doctor teleconsultation settings
        Schema::create('doctor_teleconsult_settings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('doctor_id')->constrained()->onDelete('cascade');
            $table->boolean('is_available')->default(false);
            $table->decimal('teleconsult_price', 10, 2);
            $table->integer('session_duration_minutes')->default(30);
            $table->boolean('video_enabled')->default(false);
            $table->text('availability_schedule')->nullable(); // JSON
            $table->timestamps();
            
            $table->unique('doctor_id');
        });

        // Teleconsultation sessions
        Schema::create('teleconsultations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('doctor_id')->constrained()->onDelete('cascade');
            $table->foreignId('patient_id')->constrained('users')->onDelete('cascade');
            $table->datetime('scheduled_at');
            $table->integer('duration_minutes')->default(30);
            $table->decimal('price', 10, 2);
            $table->enum('status', [
                'scheduled',
                'in_progress',
                'completed',
                'cancelled',
                'no_show'
            ])->default('scheduled');
            $table->string('room_id', 100)->nullable(); // For video integration
            $table->text('patient_symptoms')->nullable();
            $table->text('doctor_notes')->nullable();
            $table->text('diagnosis')->nullable();
            $table->boolean('patient_consent')->default(false);
            $table->timestamp('consent_given_at')->nullable();
            $table->timestamp('started_at')->nullable();
            $table->timestamp('ended_at')->nullable();
            $table->text('cancellation_reason')->nullable();
            $table->timestamps();
            
            $table->index(['doctor_id', 'status']);
            $table->index(['patient_id', 'status']);
            $table->index(['scheduled_at', 'status']);
        });

        // Consultation chat messages
        Schema::create('consultation_chats', function (Blueprint $table) {
            $table->id();
            $table->foreignId('teleconsultation_id')->constrained()->onDelete('cascade');
            $table->foreignId('sender_id')->constrained('users')->onDelete('cascade');
            $table->text('message');
            $table->enum('message_type', ['text', 'file', 'image', 'system'])->default('text');
            $table->boolean('is_read')->default(false);
            $table->timestamp('read_at')->nullable();
            $table->timestamps();
            
            $table->index(['teleconsultation_id', 'created_at']);
        });

        // Files uploaded during consultations
        Schema::create('consultation_files', function (Blueprint $table) {
            $table->id();
            $table->foreignId('teleconsultation_id')->constrained()->onDelete('cascade');
            $table->foreignId('uploaded_by')->constrained('users')->onDelete('cascade');
            $table->string('filename', 255);
            $table->string('original_name', 255);
            $table->string('file_path', 500);
            $table->string('file_type', 50);
            $table->bigInteger('file_size');
            $table->enum('category', [
                'medical_report',
                'lab_result',
                'imaging',
                'prescription',
                'other'
            ])->default('other');
            $table->text('description')->nullable();
            $table->timestamps();
            
            $table->index(['teleconsultation_id', 'category']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('consultation_files');
        Schema::dropIfExists('consultation_chats');
        Schema::dropIfExists('teleconsultations');
        Schema::dropIfExists('doctor_teleconsult_settings');
    }
};

