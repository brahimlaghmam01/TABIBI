<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Notification extends Model
{
    use HasFactory;

    protected $fillable = [
        'user_id',
        'type',
        'title',
        'message',
        'action_url',
        'data',
        'is_read',
        'read_at',
    ];

    protected $casts = [
        'data' => 'array',
        'is_read' => 'boolean',
        'read_at' => 'datetime',
    ];

    const TYPE_HOME_VISIT_REQUEST = 'home_visit_request';
    const TYPE_HOME_VISIT_ACCEPTED = 'home_visit_accepted';
    const TYPE_HOME_VISIT_ON_WAY = 'home_visit_on_way';
    const TYPE_TELECONSULT_REMINDER = 'teleconsult_reminder';
    const TYPE_TELECONSULT_STARTED = 'teleconsult_started';
    const TYPE_PRESCRIPTION_READY = 'prescription_ready';
    const TYPE_APPOINTMENT_REMINDER = 'appointment_reminder';
    const TYPE_APPOINTMENT_REQUEST = 'appointment_request';

    public function user()
    {
        return $this->belongsTo(User::class);
    }

    public function markAsRead(): void
    {
        $this->update([
            'is_read' => true,
            'read_at' => now(),
        ]);
    }

    public static function send(
        int $userId,
        string $type,
        string $title,
        string $message,
        ?string $actionUrl = null,
        ?array $data = null
    ): self {
        return self::create([
            'user_id' => $userId,
            'type' => $type,
            'title' => $title,
            'message' => $message,
            'action_url' => $actionUrl,
            'data' => $data,
        ]);
    }
}

