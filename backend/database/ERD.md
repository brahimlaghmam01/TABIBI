# Database ERD - Tabibi (طبيبي) Medical Appointment Platform

## Overview
This document describes the optimized database schema for the Tabibi medical appointment booking platform, supporting Morocco with Arabic RTL and French LTR interfaces.

## Entity Relationship Diagram

```
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                                    USERS                                                │
├─────────────────────────────────────────────────────────────────────────────────────────┤
│ id (PK)          │ bigint unsigned    │ NOT NULL, AUTO_INCREMENT                      │
│ name             │ varchar(255)       │ NOT NULL                                      │
│ email            │ varchar(255)       │ NOT NULL, UNIQUE                              │
│ password         │ varchar(255)       │ NOT NULL                                      │
│ phone            │ varchar(20)        │ NULL                                          │
│ role             │ enum('patient','doctor','admin') │ NOT NULL, DEFAULT 'patient'     │
│ avatar           │ varchar(255)       │ NULL                                          │
│ is_active        │ boolean            │ NOT NULL, DEFAULT TRUE                       │
│ remember_token   │ varchar(100)       │ NULL                                          │
│ email_verified_at│ timestamp          │ NULL                                          │
│ created_at       │ timestamp          │ NOT NULL                                      │
│ updated_at       │ timestamp          │ NOT NULL                                      │
├─────────────────────────────────────────────────────────────────────────────────────────┤
│ INDEXES: role, is_active, [role, is_active]                                           │
└─────────────────────────────────────────────────────────────────────────────────────────┘
                                        │
                                        │ 1:1 (one doctor per user)
                                        ▼
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                                    DOCTORS                                              │
├─────────────────────────────────────────────────────────────────────────────────────────┤
│ id (PK)          │ bigint unsigned    │ NOT NULL, AUTO_INCREMENT                     │
│ user_id (FK)     │ bigint unsigned    │ NOT NULL, REFERENCES users(id) ON DELETE CASCADE│
│ specialty        │ varchar(100)       │ NOT NULL                                      │
│ bio              │ text               │ NULL                                          │
│ bio_fr           │ text               │ NULL                                          │
│ price            │ decimal(10,2)      │ NOT NULL, DEFAULT 0                          │
│ address          │ varchar(255)       │ NULL                                          │
│ city             │ varchar(100)       │ NULL                                          │
│ latitude         │ decimal(10,8)      │ NULL                                          │
│ longitude        │ decimal(11,8)       │ NULL                                          │
│ experience_years │ unsigned tinyint   │ NOT NULL, DEFAULT 0                          │
│ is_featured      │ boolean            │ NOT NULL, DEFAULT FALSE                      │
│ is_verified      │ boolean            │ NOT NULL, DEFAULT FALSE                      │
│ rating           │ decimal(3,2)       │ NOT NULL, DEFAULT 0                          │
│ total_reviews    │ unsigned int       │ NOT NULL, DEFAULT 0                          │
│ created_at       │ timestamp          │ NOT NULL                                      │
│ updated_at       │ timestamp          │ NOT NULL                                      │
├─────────────────────────────────────────────────────────────────────────────────────────┤
│ INDEXES: specialty, city, is_verified, is_featured, rating, [specialty, city, is_verified],│
│          [is_featured, rating]                                                          │
└─────────────────────────────────────────────────────────────────────────────────────────┘
            │                    │                    │                    │
            │ 1:N                │ 1:N                 │ 1:1               │
            ▼                    ▼                    ▼                    ▼
┌───────────────────┐ ┌─────────────────────┐ ┌─────────────────┐ ┌─────────────────┐
│ DOCTOR_SCHEDULES │ │   APPOINTMENTS     │ │ SUBSCRIPTIONS   │ │ DOCTOR_PROFILES │
├───────────────────┤ ├─────────────────────┤ ├─────────────────┤ ├─────────────────┤
│ doctor_id (FK)   │ │ doctor_id (FK)     │ │ doctor_id (FK) │ │ doctor_id (FK)  │
│ day_of_week      │ │ patient_id (FK)    │ │ plan_type      │ │ cabinet_name    │
│ start_time       │ │ appointment_date   │ │ price          │ │ cabinet_address │
│ end_time         │ │ start_time         │ │ starts_at      │ │ cabinet_city    │
│ slot_duration    │ │ end_time           │ │ ends_at        │ │ cabinet_phone   │
│ is_available     │ │ status             │ │ is_active      │ │ certifications  │
│                  │ │ notes              │ │ payment_status │ │ education       │
│                  │ │ cancellation_reason │ │                │ │ languages       │
│                  │ │ is_paid            │ │                │ │ online_link     │
│                  │ │ paid_amount        │ │                │ │ license_number  │
└───────────────────┘ └─────────────────────┘ └─────────────────┘ └─────────────────┘
            │
            │ 1:N
            ▼
┌─────────────────────────────┐
│ SCHEDULE_EXCEPTIONS        │
├─────────────────────────────┤
│ doctor_id (FK)             │
│ date                       │
│ end_date (optional)        │
│ start_time (optional)     │
│ end_time (optional)        │
│ type (holiday/sick/etc)    │
│ reason                     │
│ recurrence                 │
└─────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                                    APPOINTMENTS                                         │
├─────────────────────────────────────────────────────────────────────────────────────────┤
│ id (PK)          │ bigint unsigned    │ NOT NULL, AUTO_INCREMENT                      │
│ doctor_id (FK)    │ bigint unsigned    │ NOT NULL, REFERENCES doctors(id) ON DELETE CASCADE│
│ patient_id (FK)   │ bigint unsigned    │ NOT NULL, REFERENCES users(id) ON DELETE CASCADE│
│ appointment_date │ date               │ NOT NULL                                      │
│ start_time        │ time               │ NOT NULL                                      │
│ end_time          │ time               │ NOT NULL                                      │
│ status            │ enum('pending','confirmed','cancelled','completed') │ NOT NULL    │
│ notes             │ text               │ NULL                                          │
│ cancellation_reason│ text              │ NULL                                          │
│ is_paid           │ boolean            │ NOT NULL, DEFAULT FALSE                      │
│ paid_amount       │ decimal(10,2)      │ NULL                                          │
│ created_at        │ timestamp          │ NOT NULL                                      │
│ updated_at        │ timestamp          │ NOT NULL                                      │
├─────────────────────────────────────────────────────────────────────────────────────────┤
│ INDEXES: [doctor_id, appointment_date], [patient_id, appointment_date]                 │
└─────────────────────────────────────────────────────────────────────────────────────────┘
            │
            │ 1:1 (optional)
            ▼
┌─────────────────────────────┐     ┌─────────────────────────────┐
│ PAYMENTS                    │     │ APPOINTMENT_LOCATIONS      │
├─────────────────────────────┤     ├─────────────────────────────┤
│ id (PK)                     │     │ id (PK)                    │
│ user_id (FK)                │     │ appointment_id (FK)        │
│ doctor_id (FK)               │     │ address                    │
│ appointment_id (FK, nullable)│     │ city                      │
│ subscription_id (FK, nullable)│    │ latitude                  │
│ amount                      │     │ longitude                 │
│ currency                    │     │ is_domicile               │
│ payment_method              │     │ instructions              │
│ status                      │     └─────────────────────────────┘
│ transaction_id              │
│ paid_at                     │
└─────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                                 CONVERSATIONS                                           │
├─────────────────────────────────────────────────────────────────────────────────────────┤
│ id (PK)          │ bigint unsigned    │ NOT NULL, AUTO_INCREMENT                      │
│ title            │ varchar(255)       │ NULL (NULL for direct chats)                  │
│ type             │ enum('direct','group') │ NOT NULL, DEFAULT 'direct'               │
│ created_by (FK)  │ bigint unsigned    │ NOT NULL, REFERENCES users(id)               │
│ last_message_at  │ timestamp          │ NULL                                          │
│ created_at       │ timestamp          │ NOT NULL                                      │
│ updated_at       │ timestamp          │ NOT NULL                                      │
├─────────────────────────────────────────────────────────────────────────────────────────┤
│ INDEXES: [type, created_by], last_message_at                                           │
└─────────────────────────────────────────────────────────────────────────────────────────┘
            │
            │ N:M (participants)
            ▼
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                            CONVERSATION_PARTICIPANTS                                   │
├─────────────────────────────────────────────────────────────────────────────────────────┤
│ conversation_id (FK)    │ bigint unsigned │ NOT NULL                                  │
│ user_id (FK)            │ bigint unsigned │ NOT NULL                                  │
│ joined_at               │ timestamp       │ NOT NULL                                  │
│ last_read_at            │ timestamp       │ NULL                                      │
├─────────────────────────────────────────────────────────────────────────────────────────┤
│ PRIMARY KEY: [conversation_id, user_id]                                                │
└─────────────────────────────────────────────────────────────────────────────────────────┘
            │
            │ 1:N
            ▼
┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                                    MESSAGES                                             │
├─────────────────────────────────────────────────────────────────────────────────────────┤
│ id (PK)          │ bigint unsigned    │ NOT NULL, AUTO_INCREMENT                      │
│ conversation_id (FK)│ bigint unsigned │ NOT NULL, REFERENCES conversations(id)       │
│ sender_id (FK)    │ bigint unsigned    │ NOT NULL, REFERENCES users(id) ON DELETE CASCADE│
│ receiver_id (FK) │ bigint unsigned    │ NOT NULL, REFERENCES users(id) ON DELETE CASCADE│
│ content          │ text               │ NOT NULL                                      │
│ is_read          │ boolean            │ NOT NULL, DEFAULT FALSE                       │
│ read_at          │ timestamp          │ NULL                                          │
│ created_at       │ timestamp          │ NOT NULL                                      │
│ updated_at       │ timestamp          │ NOT NULL                                      │
├─────────────────────────────────────────────────────────────────────────────────────────┤
│ INDEXES: [sender_id, receiver_id], [receiver_id, is_read], [conversation_id]           │
└─────────────────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                                    REVIEWS                                              │
├─────────────────────────────────────────────────────────────────────────────────────────┤
│ id (PK)          │ bigint unsigned    │ NOT NULL, AUTO_INCREMENT                      │
│ doctor_id (FK)   │ bigint unsigned    │ NOT NULL, REFERENCES doctors(id) ON DELETE CASCADE│
│ patient_id (FK)  │ bigint unsigned    │ NOT NULL, REFERENCES users(id) ON DELETE CASCADE│
│ rating           │ unsigned tinyint   │ NOT NULL                                      │
│ comment          │ text               │ NULL                                          │
│ is_approved      │ boolean            │ NOT NULL, DEFAULT FALSE                      │
│ created_at       │ timestamp          │ NOT NULL                                      │
│ updated_at       │ timestamp          │ NOT NULL                                      │
├─────────────────────────────────────────────────────────────────────────────────────────┤
│ UNIQUE: [doctor_id, patient_id]                                                        │
│ INDEXES: [doctor_id, is_approved], is_approved                                         │
└─────────────────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                                 SUBSCRIPTIONS                                           │
├─────────────────────────────────────────────────────────────────────────────────────────┤
│ id (PK)          │ bigint unsigned    │ NOT NULL, AUTO_INCREMENT                      │
│ doctor_id (FK)   │ bigint unsigned    │ NOT NULL, REFERENCES doctors(id) ON DELETE CASCADE│
│ plan_type        │ enum('basic','premium','enterprise') │ NOT NULL, DEFAULT 'basic'  │
│ price            │ decimal(10,2)      │ NOT NULL                                      │
│ starts_at        │ timestamp          │ NULL                                          │
│ ends_at          │ timestamp          │ NULL                                          │
│ is_active        │ boolean            │ NOT NULL, DEFAULT TRUE                        │
│ payment_status   │ enum('pending','paid','failed') │ NOT NULL, DEFAULT 'pending'    │
│ created_at       │ timestamp          │ NOT NULL                                      │
│ updated_at       │ timestamp          │ NOT NULL                                      │
├─────────────────────────────────────────────────────────────────────────────────────────┤
│ INDEXES: doctor_id, is_active, [doctor_id, is_active]                                  │
└─────────────────────────────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────────────────────────────┐
│                           DOCTOR_BLOCKED_DATES                                         │
├─────────────────────────────────────────────────────────────────────────────────────────┤
│ id (PK)          │ bigint unsigned    │ NOT NULL, AUTO_INCREMENT                      │
│ doctor_id (FK)   │ bigint unsigned    │ NOT NULL, REFERENCES doctors(id) ON DELETE CASCADE│
│ date             │ date               │ NOT NULL                                      │
│ reason           │ varchar(255)       │ NULL                                          │
│ created_at       │ timestamp          │ NOT NULL                                      │
│ updated_at       │ timestamp          │ NOT NULL                                      │
├─────────────────────────────────────────────────────────────────────────────────────────┤
│ INDEXES: [doctor_id, date]                                                             │
└─────────────────────────────────────────────────────────────────────────────────────────┘
```

## New Tables Added

### 1. payments
Stores payment transactions for appointments and subscriptions.
- Supports Stripe, PayPal, Cash, Bank Transfer
- Links to appointments and subscriptions
- Tracks payment status and transaction IDs

### 2. conversations
Groups messages between users/doctors.
- Supports direct (1:1) and group chats
- Tracks last message timestamp for sorting

### 3. conversation_participants
Junction table for N:M relationship between conversations and users.

### 4. schedule_exceptions
Manages doctor's unavailable dates.
- Holiday, sick leave, special hours, meetings
- Supports date ranges
- Optional specific time ranges

### 5. doctor_profiles
Extended doctor information.
- Cabinet details (address, phone, GPS)
- Online consultation settings
- Certifications and education
- Languages spoken

### 6. appointment_locations
Stores addresses for domicile appointments.
- GPS coordinates for mapping
- Address and city
- Special instructions

## Database Optimization Features

### Indexes Added
- Composite indexes for common query patterns
- Foreign key indexes for JOIN optimization
- Status indexes for filtering
- Date-based indexes for range queries

### Foreign Keys
- All relationships have proper CASCADE deletes
- Prevents orphan records
- Enforces referential integrity

### Performance Considerations
- Denormalized rating/total_reviews on doctors table
- Indexed for search filtering (specialty, city, verified status)
- Conversation last_message_at for efficient sorting

## Running the Migrations

```bash
# Navigate to backend
cd backend

# Run migrations
php artisan migrate

# Seed database with demo data
php artisan db:seed

# Or fresh seed
php artisan migrate:fresh --seed
```

## Docker Setup

```bash
# Start MySQL and phpMyAdmin
docker-compose up -d

# Access phpMyAdmin
# http://localhost:8080
# Username: root
# Password: root
```

## API Endpoints Summary

### Payments
- `GET /api/payments` - List user payments
- `POST /api/payments` - Create payment
- `GET /api/payments/{id}` - Get payment details
- `PATCH /api/payments/{id}/status` - Update payment status
- `GET /api/payments/doctor` - Doctor's payments
- `GET /api/payments/doctor/stats` - Payment statistics

### Conversations
- `GET /api/conversations` - List conversations
- `POST /api/conversations` - Create conversation
- `GET /api/conversations/{id}` - Get conversation with messages
- `POST /api/conversations/{id}/messages` - Send message
- `DELETE /api/conversations/{id}` - Delete conversation

### Doctor Profile (Extended)
- `GET /api/doctors/me/profile` - Get my extended profile
- `PUT /api/doctors/me/profile` - Update extended profile
- `GET /api/doctors/me/schedule-exceptions` - List exceptions
- `POST /api/doctors/me/schedule-exceptions` - Add exception
- `DELETE /api/doctors/me/schedule-exceptions/{id}` - Delete exception

