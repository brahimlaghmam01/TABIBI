<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Carbon\Carbon;
use App\Models\User;
use App\Models\Doctor;
use App\Models\Payment;
use App\Models\Appointment;

class PaymentSeeder extends Seeder
{
    public function run()
    {
        // Get doctors and patients
        $doctors = Doctor::all();
        
        if ($doctors->isEmpty()) {
            $this->command->warn('No doctors found. Please run DatabaseSeeder first.');
            return;
        }

        $patients = User::where('role', 'patient')->get();
        
        if ($patients->isEmpty()) {
            $this->command->warn('No patients found. Please run DatabaseSeeder first.');
            return;
        }

        $paymentMethods = ['stripe', 'paypal', 'cash', 'bank_transfer'];
        $statuses = ['completed', 'completed', 'completed', 'pending', 'failed']; // More completed for demo

        // Create payments for each doctor
        foreach ($doctors as $doctor) {
            // Create 10-20 payments per doctor
            $numPayments = rand(10, 20);
            
            for ($i = 0; $i < $numPayments; $i++) {
                $patient = $patients->random();
                $status = $statuses[array_rand($statuses)];
                $paymentMethod = $paymentMethods[array_rand($paymentMethods)];
                
                // Create an appointment for some payments
                $appointment = null;
                if (rand(0, 1)) {
                    $appointment = Appointment::where('doctor_id', $doctor->id)
                        ->where('patient_id', $patient->id)
                        ->inRandomOrder()
                        ->first();
                }

                $amount = $doctor->price + rand(0, 100);
                $createdAt = Carbon::now()->subDays(rand(0, 90));

                $payment = Payment::create([
                    'user_id' => $patient->id,
                    'doctor_id' => $doctor->id,
                    'appointment_id' => $appointment?->id,
                    'subscription_id' => null,
                    'amount' => $amount,
                    'currency' => 'MAD',
                    'payment_method' => $paymentMethod,
                    'payment_intent_id' => $paymentMethod === 'stripe' ? 'pi_' . bin2hex(random_bytes(14)) : null,
                    'transaction_id' => $paymentMethod !== 'stripe' ? 'txn_' . bin2hex(random_bytes(10)) : null,
                    'status' => $status,
                    'description' => 'Payment for appointment',
                    'metadata' => json_encode(['source' => 'demo']),
                    'paid_at' => $status === 'completed' ? $createdAt->copy()->addHours(rand(1, 24)) : null,
                    'created_at' => $createdAt,
                    'updated_at' => $createdAt,
                ]);

                // Update appointment payment status if completed
                if ($appointment && $status === 'completed') {
                    $appointment->update([
                        'is_paid' => true,
                        'paid_amount' => $amount,
                    ]);
                }
            }
        }

        $this->command->info('Payment seeder completed. Created payments for all doctors.');
    }
}

