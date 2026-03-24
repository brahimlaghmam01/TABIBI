<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Add conversation_id to messages table if it doesn't exist
        if (!Schema::hasColumn('messages', 'conversation_id')) {
            Schema::table('messages', function (Blueprint $table) {
                $table->foreignId('conversation_id')->nullable()->constrained()->onDelete('cascade');
                $table->dropIndex(['sender_id', 'receiver_id']);
            });
            
            // Re-add indexes with conversation_id
            Schema::table('messages', function (Blueprint $table) {
                $table->index(['conversation_id', 'created_at']);
                $table->index(['sender_id', 'receiver_id']);
            });
        }
    }

    public function down(): void
    {
        Schema::table('messages', function (Blueprint $table) {
            if (Schema::hasColumn('messages', 'conversation_id')) {
                $table->dropForeign(['conversation_id']);
                $table->dropColumn('conversation_id');
            }
        });
    }
};

