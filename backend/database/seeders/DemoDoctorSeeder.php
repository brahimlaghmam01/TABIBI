<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\DB;
use Carbon\Carbon;
use App\Models\User;
use App\Models\Doctor;
use App\Models\Appointment;
use App\Models\Notification;

class DemoDoctorSeeder extends Seeder
{
    public function run()
    {
        // Create or find demo doctor user
        $doctorUser = User::firstOrCreate(
            ['email' => 'demo-doctor@example.com'],
            [
                'name' => 'Dr. Demo',
                'password' => Hash::make('password'),
                'role' => 'doctor',
            ]
        );

        $doctor = Doctor::firstOrCreate(
            ['user_id' => $doctorUser->id],
            [
                'bio' => 'Demo doctor for the sample dataset',
                'price' => 200.00,
                'specialty' => 'General Medicine',
                'city' => 'Demo City',
                'is_verified' => true,
                'experience_years' => 8,
            ]
        );

        // Create patients
        $patients = [];
        for ($i = 1; $i <= 5; $i++) {
            $p = User::firstOrCreate(
                ['email' => "demo-patient{$i}@example.com"],
                [
                    'name' => "Demo Patient {$i}",
                    'password' => Hash::make('password'),
                    'role' => 'patient',
                ]
            );
            $patients[] = $p;
        }

        // Create appointments for past 60 days and some future days
        $statuses = ['completed', 'confirmed', 'pending', 'cancelled'];

        $start = Carbon::now()->subDays(60);
        $end = Carbon::now()->addDays(15);

        $appointmentsToCreate = 40;
        for ($i = 0; $i < $appointmentsToCreate; $i++) {
            $randDays = rand(0, $start->diffInDays($end));
            $date = $start->copy()->addDays($randDays)->toDateString();
            $startHour = rand(8, 16);
            $startMinute = rand(0, 1) * 30; // 0 or 30
            $startTime = Carbon::parse("{$startHour}:" . sprintf('%02d', $startMinute));
            $endTime = $startTime->copy()->addMinutes(30);

            $patient = $patients[array_rand($patients)];
            $status = $statuses[array_rand($statuses)];

            $apt = Appointment::create([
                'doctor_id' => $doctor->id,
                'patient_id' => $patient->id,
                'appointment_date' => $date,
                'start_time' => $startTime->format('H:i:s'),
                'end_time' => $endTime->format('H:i:s'),
                'status' => $status,
                'notes' => 'Demo appointment',
            ]);

            // Create notification for doctor on new appointment (pending/confirmed)
            if (in_array($status, ['pending', 'confirmed'])) {
                Notification::create([
                    'user_id' => $doctorUser->id,
                    'type' => Notification::TYPE_APPOINTMENT_REQUEST,
                    'title' => 'New appointment request',
                    'message' => "Appointment requested by {$patient->name} on {$date}",
                    'data' => json_encode([
                        'appointment_id' => $apt->id,
                        'patient_name' => $patient->name,
                        'date' => $date,
                    ]),
                    'is_read' => false,
                ]);
            }
        }

        $this->command->info('Demo doctor, patients and appointments seeded. Login with demo-doctor@example.com / password');
    }
}
