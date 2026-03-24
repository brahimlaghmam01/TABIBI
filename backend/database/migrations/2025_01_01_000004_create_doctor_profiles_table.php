<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('doctor_profiles', function (Blueprint $table) {
            $table->id();
            $table->foreignId('doctor_id')->constrained()->onDelete('cascade');
            
            // Cabinet/Clinic Information
            $table->string('cabinet_name')->nullable();
            $table->text('cabinet_address')->nullable();
            $table->string('cabinet_city', 100)->nullable();
            $table->string('cabinet_phone', 20)->nullable();
            $table->decimal('cabinet_latitude', 10, 8)->nullable();
            $table->decimal('cabinet_longitude', 11, 8)->nullable();
            
            // Online Consultation
            $table->boolean('offers_online_consultation')->default(false);
            $table->string('online_link')->nullable(); // Video call link
            $table->string('online_platform')->nullable(); // Zoom, Google Meet, etc.
            
            // Professional Information
            $table->text('certifications')->nullable(); // JSON array of certifications
            $table->text('education')->nullable(); // JSON array of education
            $table->text('languages')->nullable(); // JSON array of languages spoken
            $table->text('specializations')->nullable(); // JSON array of sub-specializations
            
            // Experience Details
            $table->unsignedSmallInteger('years_experience')->default(0);
            $table->text('previous_hospitals')->nullable(); // JSON array
            $table->text('awards')->nullable(); // JSON array of awards
            $table->text('publications')->nullable(); // JSON array
            
            // Memberships
            $table->text('professional_memberships')->nullable(); // JSON array
            $table->string('license_number')->nullable(); // Medical license number
            $table->string('license_issued_by')->nullable(); // Issuing authority
            
            // Social & Contact
            $table->string('website')->nullable();
            $table->string('facebook')->nullable();
            $table->string('instagram')->nullable();
            
            // Availability Settings
            $table->boolean('accepts_new_patients')->default(true);
            $table->boolean('show_in_search')->default(true);
            
            $table->timestamps();

            // Indexes
            $table->index('doctor_id');
            $table->index('cabinet_city');
            $table->index('offers_online_consultation');
            $table->index('accepts_new_patients');
            $table->index('show_in_search');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('doctor_profiles');
    }
};

