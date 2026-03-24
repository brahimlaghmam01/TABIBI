<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    /**
     * Helper function to check if an index exists
     */
    private function indexExists(string $table, string $indexName): bool
    {
        try {
            $result = DB::select("SHOW INDEX FROM `{$table}` WHERE Key_name = ?", [$indexName]);
            return !empty($result);
        } catch (\Exception $e) {
            return false;
        }
    }

    /**
     * Helper function to add index if it doesn't exist
     */
    private function addIndexIfNotExists(Blueprint $table, string $tableName, string $indexName, $columns): void
    {
        if (!$this->indexExists($tableName, $indexName)) {
            $table->index($columns, $indexName);
        }
    }

    public function up(): void
    {
        // Optimize users table - add additional indexes
        Schema::table('users', function (Blueprint $table) {
            $this->addIndexIfNotExists($table, 'users', 'users_email_index', 'email');
            $this->addIndexIfNotExists($table, 'users', 'users_role_active_created_index', ['role', 'is_active', 'created_at']);
        });

        // Optimize appointments table - add more indexes
        Schema::table('appointments', function (Blueprint $table) {
            $this->addIndexIfNotExists($table, 'appointments', 'appointments_status_index', 'status');
            $this->addIndexIfNotExists($table, 'appointments', 'appointments_doctor_date_status_index', ['doctor_id', 'appointment_date', 'status']);
            $this->addIndexIfNotExists($table, 'appointments', 'appointments_patient_date_status_index', ['patient_id', 'appointment_date', 'status']);
        });

        // Optimize reviews table
        Schema::table('reviews', function (Blueprint $table) {
            $this->addIndexIfNotExists($table, 'reviews', 'reviews_doctor_rating_index', ['doctor_id', 'rating']);
            $this->addIndexIfNotExists($table, 'reviews', 'reviews_patient_created_index', ['patient_id', 'created_at']);
        });

        // Optimize subscriptions table
        Schema::table('subscriptions', function (Blueprint $table) {
            $this->addIndexIfNotExists($table, 'subscriptions', 'subscriptions_plan_active_index', ['plan_type', 'is_active']);
            $this->addIndexIfNotExists($table, 'subscriptions', 'subscriptions_dates_index', ['starts_at', 'ends_at']);
        });

        // Optimize messages table - add more indexes
        Schema::table('messages', function (Blueprint $table) {
            $this->addIndexIfNotExists($table, 'messages', 'messages_sender_created_index', ['sender_id', 'created_at']);
            $this->addIndexIfNotExists($table, 'messages', 'messages_receiver_created_index', ['receiver_id', 'created_at']);
            $this->addIndexIfNotExists($table, 'messages', 'messages_read_receiver_index', ['is_read', 'receiver_id']);
        });

        // Add is_paid column to appointments for payment tracking
        if (!Schema::hasColumn('appointments', 'is_paid')) {
            Schema::table('appointments', function (Blueprint $table) {
                $table->boolean('is_paid')->default(false)->after('status');
                $table->decimal('paid_amount', 10, 2)->nullable()->after('is_paid');
                $this->addIndexIfNotExists($table, 'appointments', 'appointments_is_paid_index', 'is_paid');
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasColumn('appointments', 'is_paid')) {
            Schema::table('appointments', function (Blueprint $table) {
                $table->dropColumn(['is_paid', 'paid_amount']);
            });
        }
    }
};

