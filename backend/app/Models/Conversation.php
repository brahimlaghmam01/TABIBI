<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Conversation extends Model
{
    use HasFactory;

    protected $fillable = [
        'title',
        'type',
        'created_by',
        'last_message_at',
    ];

    protected $casts = [
        'last_message_at' => 'datetime',
    ];

    // Conversation type constants
    const TYPE_DIRECT = 'direct';
    const TYPE_GROUP = 'group';

    /**
     * Get the user who created the conversation
     */
    public function creator()
    {
        return $this->belongsTo(User::class, 'created_by');
    }

    /**
     * Get all participants in the conversation
     */
    public function participants()
    {
        return $this->belongsToMany(User::class, 'conversation_participants')
            ->withPivot('joined_at', 'last_read_at');
    }

    /**
     * Get all messages in the conversation
     */
    public function messages()
    {
        return $this->hasMany(Message::class);
    }

    /**
     * Get the latest message
     */
    public function latestMessage()
    {
        return $this->hasOne(Message::class)->latestOfMany();
    }

    /**
     * Get unread message count for a specific user
     */
    public function unreadCountForUser($userId)
    {
        $participant = $this->participants()->where('user_id', $userId)->first();
        
        if (!$participant) {
            return 0;
        }
        
        $lastReadAt = $participant->pivot->last_read_at;
        
        if (!$lastReadAt) {
            return $this->messages()->count();
        }
        
        return $this->messages()
            ->where('created_at', '>', $lastReadAt)
            ->where('sender_id', '!=', $userId)
            ->count();
    }

    /**
     * Check if a user is a participant
     */
    public function hasParticipant($userId)
    {
        return $this->participants()->where('user_id', $userId)->exists();
    }

    /**
     * Add a participant to the conversation
     */
    public function addParticipant($userId)
    {
        if (!$this->hasParticipant($userId)) {
            $this->participants()->attach($userId, ['joined_at' => now()]);
        }
    }

    /**
     * Remove a participant from the conversation
     */
    public function removeParticipant($userId)
    {
        $this->participants()->detach($userId);
    }

    /**
     * Mark conversation as read for a user
     */
    public function markAsReadForUser($userId)
    {
        $this->participants()->updateExistingPivot($userId, [
            'last_read_at' => now()
        ]);
    }

    /**
     * Update last message timestamp
     */
    public function updateLastMessage()
    {
        $this->update(['last_message_at' => now()]);
    }

    /**
     * Scope for direct conversations
     */
    public function scopeDirect($query)
    {
        return $query->where('type', self::TYPE_DIRECT);
    }

    /**
     * Scope for group conversations
     */
    public function scopeGroup($query)
    {
        return $query->where('type', self::TYPE_GROUP);
    }

    /**
     * Find or create a direct conversation between two users
     */
    public static function findOrCreateDirect($userId1, $userId2)
    {
        // Find conversations where both users are participants
        $conversations = self::direct()
            ->whereHas('participants', function ($query) use ($userId1) {
                $query->where('user_id', $userId1);
            })
            ->whereHas('participants', function ($query) use ($userId2) {
                $query->where('user_id', $userId2);
            })
            ->get();

        foreach ($conversations as $conversation) {
            if ($conversation->participants()->count() === 2) {
                return $conversation;
            }
        }

        // Create new conversation
        $conversation = self::create([
            'type' => self::TYPE_DIRECT,
            'created_by' => $userId1,
        ]);

        $conversation->addParticipant($userId1);
        $conversation->addParticipant($userId2);

        return $conversation;
    }
}

