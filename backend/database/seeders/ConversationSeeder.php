<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;
use Carbon\Carbon;
use App\Models\User;
use App\Models\Doctor;
use App\Models\Conversation;
use App\Models\Message;

class ConversationSeeder extends Seeder
{
    public function run()
    {
        $patients = User::where('role', 'patient')->get();
        $doctors = Doctor::with('user')->get();
        
        if ($patients->isEmpty() || $doctors->isEmpty()) {
            $this->command->warn('No patients or doctors found. Please run DatabaseSeeder first.');
            return;
        }

        // Create conversations between patients and doctors
        foreach ($doctors as $doctor) {
            // Each doctor has conversations with 3-5 patients
            $numConversations = rand(3, 5);
            $selectedPatients = $patients->random(min($numConversations, $patients->count()));
            
            foreach ($selectedPatients as $patient) {
                // Create conversation
                $conversation = Conversation::create([
                    'title' => null,
                    'type' => 'direct',
                    'created_by' => $patient->id,
                ]);

                // Add participants
                $conversation->participants()->attach([
                    $patient->id => ['joined_at' => now()],
                    $doctor->user->id => ['joined_at' => now()],
                ]);

                // Add some messages
                $numMessages = rand(3, 10);
                $lastMessageAt = Carbon::now()->subDays(rand(0, 30));
                
                for ($i = 0; $i < $numMessages; $i++) {
                    $sender = rand(0, 1) ? $patient : $doctor->user;
                    $receiver = $sender->id === $patient->id ? $doctor->user : $patient;
                    
                    $message = Message::create([
                        'conversation_id' => $conversation->id,
                        'sender_id' => $sender->id,
                        'receiver_id' => $receiver->id,
                        'content' => $this->getRandomMessage($sender->id === $patient->id),
                        'is_read' => rand(0, 1),
                        'read_at' => rand(0, 1) ? $lastMessageAt->copy()->addMinutes(rand(1, 30)) : null,
                        'created_at' => $lastMessageAt,
                        'updated_at' => $lastMessageAt,
                    ]);
                    
                    $lastMessageAt = $lastMessageAt->addHours(rand(1, 48));
                }

                // Update conversation last message timestamp
                $conversation->update(['last_message_at' => $lastMessageAt]);
            }
        }

        $this->command->info('Conversation seeder completed.');
    }

    private function getRandomMessage($isPatient)
    {
        $patientMessages = [
            'Hello doctor, I have a question about my appointment.',
            'Thank you for the consultation yesterday.',
            'Can I reschedule my appointment?',
            'What are your available times this week?',
            'I need a prescription refill.',
            'Is it possible to get a home visit?',
            'How do I prepare for the appointment?',
            'Do you accept new patients?',
        ];

        $doctorMessages = [
            'Hello! How can I help you today?',
            'Thank you for reaching out. What are your symptoms?',
            'Yes, I have availability this week.',
            'Please arrive 15 minutes before your appointment.',
            'I\'ll send you the prescription shortly.',
            'Yes, I offer home visits in this area.',
            'Let me check and get back to you.',
            'Your appointment has been confirmed.',
        ];

        $messages = $isPatient ? $patientMessages : $doctorMessages;
        return $messages[array_rand($messages)];
    }
}

