<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Doctor home visit settings
        Schema::create('doctor_home_visit_settings', function (Blueprint $table) {
            $table->id();
            $table->foreignId('doctor_id')->constrained()->onDelete('cascade');
            $table->boolean('is_available')->default(false);
            $table->decimal('home_visit_price', 10, 2);
            $table->integer('max_distance_km')->default(10);
            $table->text('availability_schedule')->nullable(); // JSON: day => hours
            $table->timestamps();
            
            $table->unique('doctor_id');
            $table->index('is_available');
        });

        // Doctor coverage areas
        Schema::create('doctor_coverage_areas', function (Blueprint $table) {
            $table->id();
            $table->foreignId('doctor_id')->constrained()->onDelete('cascade');
            $table->string('city', 100);
            $table->string('neighborhood', 100)->nullable();
            $table->decimal('latitude', 10, 8)->nullable();
            $table->decimal('longitude', 11, 8)->nullable();
            $table->integer('radius_km')->default(5);
            $table->boolean('is_active')->default(true);
            $table->timestamps();
            
            $table->index(['doctor_id', 'city']);
            $table->index(['city', 'neighborhood']);
        });

        // Home visit requests
        Schema::create('home_visits', function (Blueprint $table) {
            $table->id();
            $table->foreignId('doctor_id')->constrained()->onDelete('cascade');
            $table->foreignId('patient_id')->constrained('users')->onDelete('cascade');
            $table->string('city', 100);
            $table->string('neighborhood', 100)->nullable();
            $table->text('full_address');
            $table->decimal('latitude', 10, 8)->nullable();
            $table->decimal('longitude', 11, 8)->nullable();
            $table->date('requested_date');
            $table->time('requested_time')->nullable();
            $table->time('estimated_arrival')->nullable();
            $table->decimal('price', 10, 2);
            $table->enum('status', [
                'pending',
                'accepted', 
                'on_the_way',
                'arrived',
                'completed',
                'cancelled'
            ])->default('pending');
            $table->text('patient_notes')->nullable();
            $table->text('cancellation_reason')->nullable();
            $table->timestamp('accepted_at')->nullable();
            $table->timestamp('started_at')->nullable();
            $table->timestamp('completed_at')->nullable();
            $table->timestamps();
            
            $table->index(['doctor_id', 'status']);
            $table->index(['patient_id', 'status']);
            $table->index(['requested_date', 'status']);
        });

        // Doctor location tracking for active visits
        Schema::create('home_visit_tracking', function (Blueprint $table) {
            $table->id();
            $table->foreignId('home_visit_id')->constrained()->onDelete('cascade');
            $table->decimal('latitude', 10, 8);
            $table->decimal('longitude', 11, 8);
            $table->timestamp('recorded_at');
            
            $table->index(['home_visit_id', 'recorded_at']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('home_visit_tracking');
        Schema::dropIfExists('home_visits');
        Schema::dropIfExists('doctor_coverage_areas');
        Schema::dropIfExists('doctor_home_visit_settings');
    }
};

