<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Carbon\Carbon;
use App\Models\Doctor;
use App\Models\ScheduleException;

class ScheduleExceptionSeeder extends Seeder
{
    public function run()
    {
        $doctors = Doctor::all();
        
        if ($doctors->isEmpty()) {
            $this->command->warn('No doctors found. Please run DatabaseSeeder first.');
            return;
        }

        $exceptionTypes = [
            'holiday' => 'Holiday',
            'sick_leave' => 'Sick leave',
            'special_hours' => 'Special hours',
            'meeting' => 'Team meeting',
            'unavailable' => 'Unavailable',
        ];

        foreach ($doctors as $doctor) {
            // Add 2-5 schedule exceptions per doctor
            $numExceptions = rand(2, 5);
            
            for ($i = 0; $i < $numExceptions; $i++) {
                $type = array_rand($exceptionTypes);
                $startDate = Carbon::now()->addDays(rand(-10, 30));
                
                // Some exceptions span multiple days (vacations)
                $endDate = null;
                if (rand(0, 3) === 0 && $type === 'holiday') {
                    $endDate = $startDate->copy()->addDays(rand(2, 7));
                }

                // Some have specific hours
                $startTime = null;
                $endTime = null;
                if ($type === 'special_hours') {
                    $startTime = '09:00';
                    $endTime = '14:00'; // Half day
                }

                ScheduleException::create([
                    'doctor_id' => $doctor->id,
                    'date' => $startDate,
                    'end_date' => $endDate,
                    'start_time' => $startTime,
                    'end_time' => $endTime,
                    'type' => $type,
                    'reason' => $exceptionTypes[$type] . ' - Demo data',
                    'recurrence' => 'none',
                    'recurrence_end_date' => null,
                ]);
            }

            // Add some past exceptions too
            $numPastExceptions = rand(1, 3);
            for ($i = 0; $i < $numPastExceptions; $i++) {
                $type = array_rand($exceptionTypes);
                $startDate = Carbon::now()->subDays(rand(15, 60));
                
                ScheduleException::create([
                    'doctor_id' => $doctor->id,
                    'date' => $startDate,
                    'end_date' => null,
                    'start_time' => null,
                    'end_time' => null,
                    'type' => $type,
                    'reason' => 'Past ' . strtolower($exceptionTypes[$type]) . ' - Demo data',
                    'recurrence' => 'none',
                    'recurrence_end_date' => null,
                ]);
            }
        }

        $this->command->info('Schedule exception seeder completed.');
    }
}

