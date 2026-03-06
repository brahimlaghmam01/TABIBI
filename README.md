# Tabibii - Medical Appointment Booking Platform for Morocco

## Overview
Tabibii (طبيبي) is a national medical appointment booking platform for Morocco with full bilingual support (Arabic as default + French). The platform enables patients to find and book appointments with doctors, while providing doctors with a comprehensive back-office system for managing their practice.

## Current State
**Phase**: Full-Stack Development
**Status**: Frontend completed, Laravel Backend ready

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
│   │   │   └── AdminController.php
│   │   └── Middleware/      # Custom middleware
│   └── Models/              # Eloquent models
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
1. **Patient**: Search doctors, book appointments, manage bookings, message doctors
2. **Doctor**: Manage schedule, view/confirm appointments, respond to messages, subscription management
3. **Admin**: Manage all users, view statistics, approve doctors, manage subscriptions

### Design System
- Moroccan-inspired color palette (green primary #158A65)
- Cairo font for Arabic, Poppins/Inter for French
- Material Design principles adapted for healthcare
- Full dark mode support

## Running the Project

### Seeder: Demo data for doctor dashboard

A convenience seeder is available to populate a demo doctor, several demo patients, and a set of appointments (past and future) useful for validating the doctor dashboard visuals.

Run:

```bash
cd backend
php artisan db:seed --class=DemoDoctorSeeder
```

Then login with: `demo-doctor@example.com` / `password`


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

### Protected (requires JWT token)
- `GET /api/auth/me` - Current user info
- `POST /api/appointments` - Book appointment
- `GET /api/appointments` - List user appointments
- `POST /api/messages` - Send message
- `GET /api/messages/conversations` - List conversations

### Admin Only
- `GET /api/admin/dashboard` - Dashboard stats
- `GET /api/admin/users` - Manage users
- `GET /api/admin/doctors` - Manage doctors
- `PATCH /api/admin/doctors/{id}/verify` - Verify doctor

### Doctor Dashboard
- `GET /api/doctors/me/dashboard` - Get consolidated dashboard payload for the authenticated doctor (earnings, appointments, patients, charts, recent bookings)
- `GET /api/doctors/{id}/dashboard` - Get dashboard payload for the specified doctor (admin-only or owner)
## Recent Changes
- 2024-12-17: Migrated to Laravel + MySQL backend
  - Replaced Express.js with Laravel 10
  - Added MySQL database with phpMyAdmin
  - Implemented JWT authentication
  - Created full API for all features
  - Added Docker Compose for database services
