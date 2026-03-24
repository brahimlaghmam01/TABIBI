<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('payments', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->constrained()->onDelete('cascade'); // Patient who paid
            $table->foreignId('doctor_id')->constrained()->onDelete('cascade'); // Doctor receiving payment
            $table->foreignId('appointment_id')->nullable()->constrained()->onDelete('set null');
            $table->foreignId('subscription_id')->nullable()->constrained()->onDelete('set null');
            
            // Payment details
            $table->decimal('amount', 10, 2);
            $table->string('currency', 3)->default('MAD');
            $table->enum('payment_method', ['stripe', 'paypal', 'cash', 'bank_transfer'])->default('stripe');
            $table->string('payment_intent_id')->nullable()->unique(); // Stripe PaymentIntent ID
            $table->string('transaction_id')->nullable()->unique(); // PayPal transaction ID
            $table->enum('status', ['pending', 'processing', 'completed', 'failed', 'refunded'])->default('pending');
            
            // Payment metadata
            $table->text('description')->nullable();
            $table->json('metadata')->nullable(); // Additional payment data
            
            // Timestamps
            $table->timestamp('paid_at')->nullable();
            $table->timestamps();

            // Indexes for performance optimization
            $table->index('user_id');
            $table->index('doctor_id');
            $table->index('appointment_id');
            $table->index('subscription_id');
            $table->index('status');
            $table->index('payment_method');
            $table->index(['doctor_id', 'status']);
            $table->index(['user_id', 'status']);
            $table->index('created_at');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('payments');
    }
};

