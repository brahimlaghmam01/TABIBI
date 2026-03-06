<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('doctors', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade');
            $table->string('specialty', 100);
            $table->text('bio')->nullable();
            $table->text('bio_fr')->nullable();
            $table->decimal('price', 10, 2)->default(0);
            $table->string('address')->nullable();
            $table->string('city', 100)->nullable();
            $table->decimal('latitude', 10, 8)->nullable();
            $table->decimal('longitude', 11, 8)->nullable();
            $table->unsignedTinyInteger('experience_years')->default(0);
            $table->boolean('is_featured')->default(false);
            $table->boolean('is_verified')->default(false);
            $table->decimal('rating', 3, 2)->default(0);
            $table->unsignedInteger('total_reviews')->default(0);
            $table->timestamps();

            // Indexes for search and filtering optimization
            $table->index('specialty');
            $table->index('city');
            $table->index('is_verified');
            $table->index('is_featured');
            $table->index('rating');
            $table->index(['specialty', 'city', 'is_verified']);
            $table->index(['is_featured', 'rating']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('doctors');
    }
};

