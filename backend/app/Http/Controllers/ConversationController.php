<?php

namespace App\Http\Controllers;

use App\Models\Conversation;
use App\Models\Message;
use App\Models\User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class ConversationController extends Controller
{
    /**
     * List user's conversations
     */
    public function index(Request $request)
    {
        $user = auth()->user();

        $conversations = Conversation::whereHas('participants', function ($query) use ($user) {
            $query->where('user_id', $user->id);
        })
        ->with(['participants:id,name,avatar', 'latestMessage'])
        ->orderBy('last_message_at', 'desc')
        ->get();

        // Add unread count for each conversation
        $conversations->transform(function ($conversation) use ($user) {
            $conversation->unread_count = $conversation->unreadCountForUser($user->id);
            return $conversation;
        });

        return $this->successResponse($conversations);
    }

    /**
     * Create a new conversation
     */
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'participant_id' => 'required|exists:users,id',
            'title' => 'nullable|string|max:255',
            'type' => 'nullable|in:direct,group',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Validation failed', 422, $validator->errors());
        }

        $user = auth()->user();

        // Cannot create conversation with yourself
        if ($request->participant_id === $user->id) {
            return $this->errorResponse('Cannot create conversation with yourself', 400);
        }

        // Check if direct conversation already exists
        if ($request->type !== 'group' || !$request->type) {
            $existingConversation = Conversation::findOrCreateDirect($user->id, $request->participant_id);
            return $this->successResponse($existingConversation->load('participants'), 'Conversation found');
        }

        // Create new group conversation
        $conversation = Conversation::create([
            'title' => $request->title ?? 'Group Chat',
            'type' => $request->type,
            'created_by' => $user->id,
        ]);

        // Add creator and participant
        $conversation->addParticipant($user->id);
        $conversation->addParticipant($request->participant_id);

        return $this->successResponse($conversation->load('participants'), 'Conversation created', 201);
    }

    /**
     * Get conversation details with messages
     */
    public function show($id, Request $request)
    {
        $user = auth()->user();

        $conversation = Conversation::whereHas('participants', function ($query) use ($user) {
            $query->where('user_id', $user->id);
        })
        ->with(['participants:id,name,avatar,role'])
        ->findOrFail($id);

        // Get messages
        $messages = Message::where('conversation_id', $conversation->id)
            ->with(['sender:id,name,avatar'])
            ->orderBy('created_at', 'desc')
            ->paginate(50);

        // Mark conversation as read
        $conversation->markAsReadForUser($user->id);

        return $this->successResponse([
            'conversation' => $conversation,
            'messages' => $messages,
        ]);
    }

    /**
     * Get messages for a conversation
     */
    public function messages($id, Request $request)
    {
        $user = auth()->user();

        $conversation = Conversation::whereHas('participants', function ($query) use ($user) {
            $query->where('user_id', $user->id);
        })->findOrFail($id);

        $messages = Message::where('conversation_id', $conversation->id)
            ->with(['sender:id,name,avatar'])
            ->orderBy('created_at', 'desc')
            ->paginate(50);

        // Mark as read
        $conversation->markAsReadForUser($user->id);

        return $this->successResponse($messages);
    }

    /**
     * Send message in conversation
     */
    public function sendMessage(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'content' => 'required|string|max:5000',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Validation failed', 422, $validator->errors());
        }

        $user = auth()->user();

        $conversation = Conversation::whereHas('participants', function ($query) use ($user) {
            $query->where('user_id', $user->id);
        })->findOrFail($id);

        // Get other participant for receiver_id (for backwards compatibility)
        $otherParticipant = $conversation->participants()
            ->where('user_id', '!=', $user->id)
            ->first();

        $message = Message::create([
            'conversation_id' => $conversation->id,
            'sender_id' => $user->id,
            'receiver_id' => $otherParticipant ? $otherParticipant->id : $user->id,
            'content' => $request->content,
        ]);

        // Update conversation last_message_at
        $conversation->updateLastMessage();

        return $this->successResponse($message->load('sender'), 'Message sent', 201);
    }

    /**
     * Add participant to group conversation
     */
    public function addParticipant(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'user_id' => 'required|exists:users,id',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Validation failed', 422, $validator->errors());
        }

        $user = auth()->user();

        $conversation = Conversation::where('created_by', $user->id)
            ->where('type', Conversation::TYPE_GROUP)
            ->findOrFail($id);

        $conversation->addParticipant($request->user_id);

        return $this->successResponse($conversation->load('participants'), 'Participant added');
    }

    /**
     * Remove participant from group conversation
     */
    public function removeParticipant(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'user_id' => 'required|exists:users,id',
        ]);

        if ($validator->fails()) {
            return $this->errorResponse('Validation failed', 422, $validator->errors());
        }

        $user = auth()->user();

        $conversation = Conversation::where('created_by', $user->id)
            ->where('type', Conversation::TYPE_GROUP)
            ->findOrFail($id);

        $conversation->removeParticipant($request->user_id);

        return $this->successResponse($conversation->load('participants'), 'Participant removed');
    }

    /**
     * Delete conversation
     */
    public function destroy($id)
    {
        $user = auth()->user();

        $conversation = Conversation::whereHas('participants', function ($query) use ($user) {
            $query->where('user_id', $user->id);
        })->findOrFail($id);

        // Only allow creator to delete group chats
        if ($conversation->type === Conversation::TYPE_GROUP && $conversation->created_by !== $user->id) {
            return $this->errorResponse('Only conversation creator can delete group', 403);
        }

        // Remove all participants
        $conversation->participants()->detach();
        
        // Delete messages
        $conversation->messages()->delete();
        
        // Delete conversation
        $conversation->delete();

        return $this->successResponse(null, 'Conversation deleted');
    }

    /**
     * Get unread conversations count
     */
    public function unreadCount()
    {
        $user = auth()->user();

        $conversations = Conversation::whereHas('participants', function ($query) use ($user) {
            $query->where('user_id', $user->id);
        })->get();

        $totalUnread = 0;
        foreach ($conversations as $conversation) {
            $totalUnread += $conversation->unreadCountForUser($user->id);
        }

        return $this->successResponse(['unread_count' => $totalUnread]);
    }
}

