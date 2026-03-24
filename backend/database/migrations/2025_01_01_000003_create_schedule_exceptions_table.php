<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('schedule_exceptions', function (Blueprint $table) {
            $table->id();
            $table->foreignId('doctor_id')->constrained()->onDelete('cascade');
            
            // Exception date/time details
            $table->date('date'); // Specific date or start date for range
            $table->date('end_date')->nullable(); // For multi-day exceptions (vacations)
            $table->time('start_time')->nullable(); // Specific time or start time for day
            $table->time('end_time')->nullable(); // Specific time or end time for day
            
            // Exception type
            $table->enum('type', [
                'unavailable',      // Completely unavailable
                'holiday',          // Holiday/vacation
                'sick_leave',       // Sick day
                'special_hours',    // Different hours than normal
                'meeting',          // Blocked for meetings
                'other'             // Other reason
            ])->default('unavailable');
            
            // Description
            $table->text('reason')->nullable();
            
            // Recurrence (optional)
            $table->enum('recurrence', ['none', 'daily', 'weekly', 'monthly'])->default('none');
            $table->date('recurrence_end_date')->nullable();
            
            $table->timestamps();

            // Indexes for performance
            $table->index('doctor_id');
            $table->index('date');
            $table->index('type');
            $table->index(['doctor_id', 'date']);
            $table->index(['doctor_id', 'type']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('schedule_exceptions');
    }
};

