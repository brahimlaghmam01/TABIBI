# Tabibii - Medical Appointment Booking Platform for Morocco

## Overview
Tabibii (طبيبي) is a national medical appointment booking platform for Morocco with full bilingual support (Arabic as default + French). The platform enables patients to find and book appointments with doctors, while providing doctors with a comprehensive back-office system for managing their practice.

## Current State
**Phase**: Full-Stack Development
**Status**: Backend optimized with new features (Payments, Conversations, Schedule Exceptions, Doctor Profiles)

## Project Architecture

### Tech Stack
- **Frontend**: React + TypeScript + Vite
- **Styling**: Tailwind CSS + shadcn/ui components
- **Backend**: Laravel (PHP 8.1+)
- **Database**: MySQL 8.0
- **Database Admin**: phpMyAdmin
- **Authentication**: JWT (tymon/jwt-auth)
- **State Management**: TanStack React Query
- **Routing**: Wouter

### Directory Structure
```
client/                      # React Frontend
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── ui/              # shadcn/ui base components
│   │   ├── Header.tsx       # Main navigation header
│   │   ├── Footer.tsx       # Site footer
│   │   ├── DoctorCard.tsx   # Doctor listing card
│   │   └── ...              # Other components
│   ├── contexts/
│   │   ├── LanguageContext.tsx # Bilingual support (AR/FR)
│   │   └── AuthContext.tsx  # Authentication state
│   ├── pages/               # All application pages
│   └── App.tsx              # Main app with routing

backend/                     # Laravel Backend
├── app/
│   ├── Http/
│   │   ├── Controllers/     # API Controllers
│   │   │   ├── AuthController.php
│   │   │   ├── DoctorController.php
│   │   │   ├── AppointmentController.php
│   │   │   ├── MessageController.php
│   │   │   ├── ReviewController.php
│   │   │   ├── SubscriptionController.php
│   │   │   ├── AdminController.php
│   │   │   ├── PaymentController.php    # NEW
│   │   │   ├── ConversationController.php # NEW
│   │   │   └── DoctorProfileController.php # NEW
│   │   └── Middleware/      # Custom middleware
│   └── Models/              # Eloquent models
│       ├── Payment.php      # NEW
│       ├── Conversation.php # NEW
│       ├── ScheduleException.php # NEW
│       ├── DoctorProfile.php # NEW
│       └── AppointmentLocation.php # NEW
├── database/
│   ├── migrations/          # Database migrations
│   └── seeders/             # Database seeders
├── routes/
│   └── api.php              # API routes
└── config/                  # Laravel configuration
```

## Key Features

### Bilingual Support
- Arabic (default) with RTL layout
- French with LTR layout
- Automatic direction switching
- Complete translations for all UI text

### User Roles
1. **Patient**: Search doctors, book appointments, manage bookings, message doctors, make payments
2. **Doctor**: Manage schedule, view/confirm appointments, respond to messages, subscription management, manage schedule exceptions, view earnings
3. **Admin**: Manage all users, view statistics, approve doctors, manage subscriptions, view payment analytics

### New Features (v2.0)
1. **Payments System**
   - Stripe, PayPal, Cash, Bank Transfer support
   - Payment tracking and history
   - Doctor earnings dashboard
   - Payment status management

2. **Conversations**
   - Direct messaging between patients and doctors
   - Group conversations support
   - Read receipts
   - Unread message counts

3. **Schedule Exceptions**
   - Holiday management
   - Sick leave tracking
   - Special hours
   - Date ranges support

4. **Extended Doctor Profiles**
   - Cabinet address and GPS coordinates
   - Online consultation links
   - Certifications and education
   - Languages spoken
   - License information

5. **Appointment Locations**
   - Domicile appointment addresses
   - GPS coordinates for mapping
   - Special instructions

### Design System
- Moroccan-inspired color palette (green primary #158A65)
- Cairo font for Arabic, Poppins/Inter for French
- Material Design principles adapted for healthcare
- Full dark mode support

## Running the Project

### Prerequisites
- PHP 8.1+
- Composer
- Node.js 18+
- Docker & Docker Compose (for MySQL and phpMyAdmin)

### 1. Start Database Services
```bash
docker-compose up -d
```
This starts:
- MySQL on port 3306
- phpMyAdmin on http://localhost:8080

### 2. Setup Laravel Backend
```bash
cd backend
cp .env.example .env
composer install
php artisan key:generate
php artisan jwt:secret
php artisan migrate
php artisan db:seed
php artisan serve
```
Backend API runs on http://localhost:8000

### 3. Start Frontend
```bash
npm install
npm run dev
```
Frontend runs on http://localhost:5173

### Running New Migrations
After pulling updates, run new migrations:
```bash
cd backend
php artisan migrate
php artisan db:seed
```

### Default Users (after seeding)
| Role    | Email                      | Password |
|---------|----------------------------|----------|
| Admin   | admin@nationalmedia.ma     | password |
| Doctor  | ahmed.benali@example.com   | password |
| Patient | patient@example.com        | password |

## API Endpoints

### Public
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/doctors` - List doctors (with filters)
- `GET /api/doctors/{id}` - Doctor details
- `GET /api/doctors/{id}/schedules` - Doctor schedules
- `GET /api/doctors/{id}/available-slots?date=YYYY-MM-DD` - Available time slots
- `GET /api/availability/check` - Check doctor availability

### Protected (requires JWT token)
- `GET /api/auth/me` - Current user info
- `POST /api/appointments` - Book appointment
- `GET /api/appointments` - List user appointments

### Payments (NEW)
- `GET /api/payments` - List user payments
- `POST /api/payments` - Create payment
- `GET /api/payments/{id}` - Payment details
- `PATCH /api/payments/{id}/status` - Update payment status (webhook)
- `GET /api/payments/doctor` - Doctor's payment history
- `GET /api/payments/doctor/stats` - Payment statistics

### Conversations (NEW)
- `GET /api/conversations` - List conversations
- `POST /api/conversations` - Create conversation
- `GET /api/conversations/{id}` - Get conversation with messages
- `POST /api/conversations/{id}/messages` - Send message
- `DELETE /api/conversations/{id}` - Delete conversation

### Doctor Profile Extended (NEW)
- `GET /api/doctors/me/profile` - Get extended profile
- `PUT /api/doctors/me/profile` - Update extended profile
- `GET /api/doctors/me/schedule-exceptions` - List schedule exceptions
- `POST /api/doctors/me/schedule-exceptions` - Add schedule exception
- `DELETE /api/doctors/me/schedule-exceptions/{id}` - Delete exception

### Admin Only
- `GET /api/admin/dashboard` - Dashboard stats
- `GET /api/admin/users` - Manage users
- `GET /api/admin/doctors` - Manage doctors
- `PATCH /api/admin/doctors/{id}/verify` - Verify doctor
- `GET /api/admin/payments` - All payments
- `GET /api/admin/payments/stats` - Payment analytics

### Doctor Dashboard
- `GET /api/doctors/me/dashboard` - Get consolidated dashboard payload for the authenticated doctor (earnings, appointments, patients, charts, recent bookings)
- `GET /api/doctors/{id}/dashboard` - Get dashboard payload for the specified doctor (admin-only or owner)

## Database Schema

See `backend/database/ERD.md` for the complete Entity Relationship Diagram with all tables, indexes, and relationships.

### New Tables
- `payments` - Payment transactions
- `conversations` - Message conversations
- `conversation_participants` - Conversation participants (N:M)
- `schedule_exceptions` - Doctor unavailable dates
- `doctor_profiles` - Extended doctor information
- `appointment_locations` - Domicile appointment addresses

## Recent Changes
- 2025-01-01: Database Optimization & New Features
  - Added payments system with Stripe/PayPal support
  - Added conversations for messaging
  - Added schedule exceptions management
  - Added extended doctor profiles
  - Added appointment locations for domicile visits
  - Optimized indexes for better query performance
  - Added comprehensive seeders for demo data
