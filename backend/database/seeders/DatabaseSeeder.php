<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Doctor;
use App\Models\DoctorSchedule;
use App\Models\DoctorHomeVisitSetting;
use App\Models\DoctorCoverageArea;
use App\Models\Appointment;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Carbon\Carbon;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // Create admin user
        User::create([
            'name' => 'Admin',
            'email' => 'admin@nationalmedia.ma',
            'password' => Hash::make('password'),
            'role' => 'admin',
            'is_active' => true,
        ]);

        // Create sample doctors
        $doctors = [
            [
                'name' => 'Dr. Ahmed Benali',
                'email' => 'ahmed.benali@example.com',
                'specialty' => 'Cardiology',
                'city' => 'Casablanca',
                'price' => 300,
                'bio' => 'طبيب قلب متخصص مع أكثر من 15 عامًا من الخبرة',
                'bio_fr' => 'Cardiologue spécialisé avec plus de 15 ans d\'expérience',
            ],
            [
                'name' => 'Dr. Fatima Zahra',
                'email' => 'fatima.zahra@example.com',
                'specialty' => 'Dermatology',
                'city' => 'Rabat',
                'price' => 250,
                'bio' => 'طبيبة جلدية متخصصة في علاج الأمراض الجلدية',
                'bio_fr' => 'Dermatologue spécialisée dans le traitement des maladies cutanées',
            ],
            [
                'name' => 'Dr. Youssef Alami',
                'email' => 'youssef.alami@example.com',
                'specialty' => 'Pediatrics',
                'city' => 'Marrakech',
                'price' => 200,
                'bio' => 'طبيب أطفال ذو خبرة واسعة في رعاية الأطفال',
                'bio_fr' => 'Pédiatre avec une vaste expérience dans les soins aux enfants',
            ],
        ];

        $createdDoctors = [];
        
        foreach ($doctors as $doctorData) {
            $user = User::create([
                'name' => $doctorData['name'],
                'email' => $doctorData['email'],
                'password' => Hash::make('password'),
                'role' => 'doctor',
                'is_active' => true,
            ]);

            $doctor = Doctor::create([
                'user_id' => $user->id,
                'specialty' => $doctorData['specialty'],
                'city' => $doctorData['city'],
                'price' => $doctorData['price'],
                'bio' => $doctorData['bio'],
                'bio_fr' => $doctorData['bio_fr'],
                'is_verified' => true,
                'experience_years' => rand(5, 20),
                'rating' => rand(40, 50) / 10,
            ]);

            $createdDoctors[] = $doctor;

            // Create schedules for weekdays
            $days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday'];
            foreach ($days as $day) {
                DoctorSchedule::create([
                    'doctor_id' => $doctor->id,
                    'day_of_week' => $day,
                    'start_time' => '09:00',
                    'end_time' => '17:00',
                    'slot_duration' => 30,
                    'is_available' => true,
                ]);
            }
        }

        // Create sample patients
        $patients = [
            ['name' => 'Patient Test', 'email' => 'patient@example.com'],
            ['name' => 'Ali Bennis', 'email' => 'ali.bennis@example.com'],
            ['name' => 'Sarah Johnson', 'email' => 'sarah.j@example.com'],
            ['name' => 'Mohammed Rami', 'email' => 'mohammed.r@example.com'],
            ['name' => 'Fatima Ezzahra', 'email' => 'fatima.ez@example.com'],
        ];

        $createdPatients = [];
        
        foreach ($patients as $patientData) {
            $patient = User::create([
                'name' => $patientData['name'],
                'email' => $patientData['email'],
                'password' => Hash::make('password'),
                'role' => 'patient',
                'is_active' => true,
            ]);
            $createdPatients[] = $patient;
        }

        // Create sample appointments for demo
        $statuses = ['pending', 'confirmed', 'completed', 'cancelled'];
        
        foreach ($createdDoctors as $doctor) {
            foreach ($createdPatients as $patient) {
                // Past appointments
                for ($i = 1; $i <= 3; $i++) {
                    $date = Carbon::now()->subDays(rand(1, 30));
                    Appointment::create([
                        'doctor_id' => $doctor->id,
                        'patient_id' => $patient->id,
                        'appointment_date' => $date->format('Y-m-d'),
                        'start_time' => '09:00:00',
                        'end_time' => '09:30:00',
                        'status' => $statuses[array_rand($statuses)],
                        'notes' => 'Demo appointment ' . $i,
                        'is_paid' => rand(0, 1),
                        'paid_amount' => rand(0, 1) ? $doctor->price : null,
                    ]);
                }
                
                // Upcoming appointments
                for ($i = 1; $i <= 2; $i++) {
                    $date = Carbon::now()->addDays(rand(1, 14));
                    Appointment::create([
                        'doctor_id' => $doctor->id,
                        'patient_id' => $patient->id,
                        'appointment_date' => $date->format('Y-m-d'),
                        'start_time' => '10:00:00',
                        'end_time' => '10:30:00',
                        'status' => rand(0, 1) ? 'confirmed' : 'pending',
                        'notes' => 'Upcoming demo appointment ' . $i,
                    ]);
                }
            }
        }

        // Demo doctor + additional seeders
        $this->call(DemoDoctorSeeder::class);
        
        // Run new seeders
        $this->call(DoctorProfileSeeder::class);
        $this->call(ScheduleExceptionSeeder::class);
        $this->call(ConversationSeeder::class);
        $this->call(PaymentSeeder::class);
    }
}

