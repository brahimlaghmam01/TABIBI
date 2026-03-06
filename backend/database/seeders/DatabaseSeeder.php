<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Doctor;
use App\Models\DoctorSchedule;
use App\Models\DoctorHomeVisitSetting;
use App\Models\DoctorCoverageArea;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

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
            ]);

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

        // Create sample patient
        User::create([
            'name' => 'Patient Test',
            'email' => 'patient@example.com',
            'password' => Hash::make('password'),
            'role' => 'patient',
            'is_active' => true,
        ]);

        // Demo doctor + appointments
        $this->call(DemoDoctorSeeder::class);
    }
}

