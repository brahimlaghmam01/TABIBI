<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // E-Prescriptions
        Schema::create('prescriptions', function (Blueprint $table) {
            $table->id();
            $table->string('prescription_number', 50)->unique();
            $table->foreignId('doctor_id')->constrained()->onDelete('cascade');
            $table->foreignId('patient_id')->constrained('users')->onDelete('cascade');
            $table->foreignId('teleconsultation_id')->nullable()->constrained()->onDelete('set null');
            $table->foreignId('home_visit_id')->nullable()->constrained()->onDelete('set null');
            $table->foreignId('appointment_id')->nullable()->constrained()->onDelete('set null');
            $table->date('prescription_date');
            $table->date('valid_until')->nullable();
            $table->text('diagnosis')->nullable();
            $table->text('medical_recommendations')->nullable();
            $table->string('pdf_path', 500)->nullable();
            $table->string('qr_code', 100)->nullable();
            $table->boolean('is_verified')->default(false);
            $table->boolean('email_sent')->default(false);
            $table->timestamp('email_sent_at')->nullable();
            $table->timestamps();
            
            $table->index(['doctor_id', 'prescription_date']);
            $table->index(['patient_id', 'prescription_date']);
            $table->index('qr_code');
        });

        // Prescription medications/items
        Schema::create('prescription_items', function (Blueprint $table) {
            $table->id();
            $table->foreignId('prescription_id')->constrained()->onDelete('cascade');
            $table->string('medication_name', 255);
            $table->string('dosage', 100);
            $table->string('frequency', 100); // e.g., "3 times daily"
            $table->string('duration', 100); // e.g., "7 days"
            $table->text('instructions')->nullable();
            $table->boolean('is_generic_allowed')->default(true);
            $table->integer('quantity')->nullable();
            $table->integer('refills_allowed')->default(0);
            $table->integer('sort_order')->default(0);
            $table->timestamps();
            
            $table->index('prescription_id');
        });

        // Prescription verification logs (QR code scans)
        Schema::create('prescription_verifications', function (Blueprint $table) {
            $table->id();
            $table->foreignId('prescription_id')->constrained()->onDelete('cascade');
            $table->string('verified_by', 255)->nullable(); // Pharmacy name
            $table->string('ip_address', 45)->nullable();
            $table->string('user_agent', 500)->nullable();
            $table->timestamps();
            
            $table->index('prescription_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('prescription_verifications');
        Schema::dropIfExists('prescription_items');
        Schema::dropIfExists('prescriptions');
    }
};

