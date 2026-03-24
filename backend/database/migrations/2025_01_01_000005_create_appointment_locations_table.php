<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('appointment_locations', function (Blueprint $table) {
            $table->id();
            $table->foreignId('appointment_id')->constrained()->onDelete('cascade');
            
            // Location details
            $table->enum('type', ['cabinet', 'domicile', 'online'])->default('cabinet');
            $table->text('address')->nullable();
            $table->string('city', 100)->nullable();
            $table->string('district', 100)->nullable(); // Neighborhood/area
            $table->string('building', 100)->nullable();
            $table->string('floor', 50)->nullable();
            $table->string('apartment', 50)->nullable();
            
            // GPS Coordinates
            $table->decimal('latitude', 10, 8)->nullable();
            $table->decimal('longitude', 11, 8)->nullable();
            
            // Additional info
            $table->text('instructions')->nullable(); // Access instructions, landmarks
            $table->string('contact_phone', 20)->nullable(); // Contact at location
            
            // For patient home visits - saved address for future use
            $table->boolean('is_saved')->default(false); // Save address for future appointments
            
            $table->timestamps();

            // Indexes
            $table->index('appointment_id');
            $table->index('type');
            $table->index('city');
            $table->index('is_saved');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('appointment_locations');
    }
};

