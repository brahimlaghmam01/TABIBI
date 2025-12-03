# Tabibii - Medical Appointment Booking Platform for Morocco

## Overview
Tabibii (طبيبي) is a national medical appointment booking platform for Morocco with full bilingual support (Arabic as default + French). The platform enables patients to find and book appointments with doctors, while providing doctors with a comprehensive back-office system for managing their practice.

## Current State
**Phase**: Frontend Development (Design First)
**Status**: Core UI components and pages completed with mock data

## Project Architecture

### Tech Stack
- **Frontend**: React + TypeScript + Vite
- **Styling**: Tailwind CSS + shadcn/ui components
- **Backend**: Express.js (Node.js)
- **Database**: PostgreSQL (Neon-backed via Replit)
- **ORM**: Drizzle ORM
- **State Management**: TanStack React Query
- **Routing**: Wouter

### Directory Structure
```
client/
├── src/
│   ├── components/          # Reusable UI components
│   │   ├── examples/        # Component usage examples
│   │   ├── ui/             # shadcn/ui base components
│   │   ├── Header.tsx       # Main navigation header
│   │   ├── Footer.tsx       # Site footer
│   │   ├── HeroSection.tsx  # Home page hero with search
│   │   ├── DoctorCard.tsx   # Doctor listing card
│   │   ├── SpecialtyCard.tsx # Specialty card for navigation
│   │   ├── AppointmentCard.tsx # Appointment display card
│   │   ├── ReviewCard.tsx   # Patient review card
│   │   ├── TimeSlotPicker.tsx # Time slot selection
│   │   ├── StatCard.tsx     # Dashboard statistics card
│   │   ├── MessageThread.tsx # Chat message thread
│   │   ├── ConversationList.tsx # Message conversation list
│   │   ├── SubscriptionCard.tsx # Pricing plan card
│   │   ├── NotificationItem.tsx # Notification display
│   │   ├── DataTable.tsx    # Admin data table
│   │   └── LanguageSwitcher.tsx # Language toggle
│   ├── contexts/
│   │   ├── LanguageContext.tsx # Bilingual support (AR/FR)
│   │   └── AuthContext.tsx  # Authentication state
│   ├── pages/
│   │   ├── Home.tsx         # Landing page with search
│   │   ├── Search.tsx       # Doctor search results
│   │   ├── DoctorProfile.tsx # Doctor profile & booking
│   │   ├── Booking.tsx      # Appointment booking flow
│   │   ├── Login.tsx        # User login
│   │   ├── Register.tsx     # User registration
│   │   ├── PatientDashboard.tsx # Patient dashboard
│   │   ├── DoctorDashboard.tsx # Doctor dashboard
│   │   ├── DoctorSchedule.tsx # Doctor schedule management
│   │   ├── Messages.tsx     # Messaging system
│   │   ├── Subscriptions.tsx # Pricing plans page
│   │   └── AdminDashboard.tsx # Admin management panel
│   └── App.tsx              # Main app with routing
server/
├── index.ts                 # Express server entry
├── routes.ts                # API routes
├── storage.ts               # Data access layer
└── vite.ts                  # Vite dev server setup
shared/
└── schema.ts                # Drizzle ORM schema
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

## Development Notes

### Mock Data
All components currently use mock data for demonstration. Files containing mock data are marked with:
```typescript
// todo: remove mock functionality
```

### Backend Implementation (Pending)
The following needs to be implemented:
- Database schema (users, doctors, appointments, messages, subscriptions)
- API endpoints for all CRUD operations
- Authentication with Passport.js
- Real-time messaging with WebSocket
- Stripe integration for subscriptions

## User Preferences
- Bilingual support (Arabic default + French)
- Healthcare-focused design
- Mobile-responsive layout
- Simple booking flow

## Recent Changes
- 2024-12-03: Initial frontend implementation
  - Created all core components
  - Implemented all main pages
  - Added bilingual context with complete translations
  - Set up routing for all user flows

## Running the Project
The application runs via the "Start application" workflow which executes:
```bash
npm run dev
```
This starts both the Express backend and Vite frontend development server on port 5000.
