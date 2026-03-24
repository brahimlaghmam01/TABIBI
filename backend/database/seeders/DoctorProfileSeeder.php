<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Doctor;
use App\Models\DoctorProfile;

class DoctorProfileSeeder extends Seeder
{
    public function run()
    {
        $doctors = Doctor::all();
        
        if ($doctors->isEmpty()) {
            $this->command->warn('No doctors found. Please run DatabaseSeeder first.');
            return;
        }

        $cities = ['Casablanca', 'Rabat', 'Marrakech', 'Fes', 'Tangier', 'Agadir'];
        $languages = ['Arabic', 'French', 'English', 'Spanish'];
        $platforms = ['zoom', 'google_meet', 'microsoft_teams', 'whatsapp'];
        
        foreach ($doctors as $doctor) {
            // Check if profile already exists
            if ($doctor->profile) {
                continue;
            }

            $city = $doctor->city ?? $cities[array_rand($cities)];
            
            DoctorProfile::create([
                'doctor_id' => $doctor->id,
                'cabinet_name' => 'Cabinet Médical ' . $doctor->user->name,
                'cabinet_address' => rand(1, 500) . ' Rue Mohammed V, ' . $city,
                'cabinet_city' => $city,
                'cabinet_phone' => '+212 6' . rand(10, 99) . ' ' . rand(100, 999) . ' ' . rand(100, 999),
                'cabinet_latitude' => match($city) {
                    'Casablanca' => 33.5731 + (rand(-100, 100) / 10000),
                    'Rabat' => 34.0209 + (rand(-100, 100) / 10000),
                    'Marrakech' => 31.6295 + (rand(-100, 100) / 10000),
                    default => 33.0 + (rand(-500, 500) / 10000),
                },
                'cabinet_longitude' => match($city) {
                    'Casablanca' => -7.5898 + (rand(-100, 100) / 10000),
                    'Rabat' => -6.8366 + (rand(-100, 100) / 10000),
                    'Marrakech' => -7.9811 + (rand(-100, 100) / 10000),
                    default => -7.0 + (rand(-500, 500) / 10000),
                },
                'offers_online_consultation' => rand(0, 1) === 1,
                'online_link' => 'https://' . $platforms[array_rand($platforms)] . '.com/room/' . bin2hex(random_bytes(4)),
                'online_platform' => $platforms[array_rand($platforms)],
                'certifications' => json_encode([
                    'Certified by Ministry of Health',
                    'Specialization Certificate in ' . $doctor->specialty,
                ]),
                'education' => json_encode([
                    'MD - Medical School of ' . $city,
                    'Specialization in ' . $doctor->specialty,
                ]),
                'languages' => json_encode(array_rand(array_flip($languages), rand(2, 3))),
                'specializations' => json_encode([$doctor->specialty]),
                'years_experience' => $doctor->experience_years ?? rand(5, 20),
                'previous_hospitals' => json_encode([
                    'Central Hospital ' . $city,
                    'University Medical Center',
                ]),
                'awards' => json_encode([]),
                'publications' => json_encode([]),
                'professional_memberships' => json_encode([
                    'Moroccan Medical Association',
                ]),
                'license_number' => 'MC' . rand(100000, 999999),
                'license_issued_by' => 'Ministry of Health - ' . $city,
                'website' => null,
                'facebook' => null,
                'instagram' => null,
                'accepts_new_patients' => true,
                'show_in_search' => true,
            ]);
        }

        $this->command->info('Doctor profile seeder completed.');
    }
}

