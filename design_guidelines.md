# Design Guidelines: Moroccan Medical Appointment Platform

## Design Approach

**Selected System:** Material Design principles with healthcare-specific adaptations, inspired by modern medical platforms like Zocdoc and Doctolib.

**Rationale:** Healthcare applications demand trust, clarity, and accessibility. Material Design provides robust patterns for complex forms, calendars, and data displays while maintaining a professional, clean aesthetic suitable for medical contexts.

**Key Principles:**
- Professional trustworthiness over visual flair
- Information clarity and scannable layouts
- Accessibility-first form design
- Cultural sensitivity for Moroccan market (green/blue palette, Arabic RTL)

---

## Typography

**Font Families:**
- Primary (Latin/French): Inter or Poppins (via Google Fonts CDN)
- Arabic: Cairo or Noto Sans Arabic (via Google Fonts CDN)
- Both fonts must support Medium (500) and SemiBold (600) weights

**Hierarchy:**
- Hero Headlines: text-4xl md:text-5xl lg:text-6xl, font-semibold
- Section Headers: text-2xl md:text-3xl, font-semibold
- Card Titles: text-xl font-medium
- Body Text: text-base, font-normal
- Captions/Labels: text-sm, font-medium
- Button Text: text-sm md:text-base, font-medium

**RTL Considerations:** Use `dir="rtl"` attribute on HTML element when Arabic is active. All text-alignment classes must flip (text-left becomes text-right).

---

## Layout System

**Spacing Primitives:** Limit to Tailwind units: **2, 4, 6, 8, 12, 16, 20, 24** for consistent rhythm.

**Common Patterns:**
- Section Padding: py-12 md:py-20 lg:py-24
- Card Padding: p-6 md:p-8
- Form Field Gaps: space-y-6
- Grid Gaps: gap-6 md:gap-8
- Button Padding: px-6 py-3 md:px-8 md:py-4

**Container Strategy:**
- Full-width sections: w-full with inner max-w-7xl mx-auto px-4
- Content sections: max-w-6xl mx-auto
- Form containers: max-w-2xl mx-auto
- Dashboard layouts: max-w-full (use sidebar + main content grid)

**Grid Structures:**
- Doctor cards grid: grid-cols-1 md:grid-cols-2 lg:grid-cols-3
- Dashboard stats: grid-cols-2 md:grid-cols-4
- Mobile: Always single column

---

## Component Library

### Navigation
**Public Header:**
- Fixed top navigation with max-w-7xl container
- Logo left, language switcher (AR/FR flag icons) and auth CTAs right
- Mobile: Hamburger menu with slide-out drawer
- Height: h-16 md:h-20

**Dashboard Sidebar:**
- Fixed left sidebar, w-64, hidden on mobile (drawer toggle)
- Navigation items with icons (Heroicons) + labels
- Active state with subtle background accent

### Hero Section
**Homepage Hero:**
- Full-width section with medical-themed background image (blurred hospital/clinic environment)
- Overlay with semi-transparent backdrop
- Centered content: headline + search widget
- Search widget: Two dropdowns (City, Specialty) + Search button in horizontal row on desktop, stacked on mobile
- Height: min-h-[500px] md:min-h-[600px]

### Cards & Lists
**Doctor Profile Cards:**
- White background, rounded-lg, shadow-md, border border-gray-200
- Photo: rounded-full w-20 h-20, positioned top or left
- Content: Name (text-xl font-semibold), specialty, price, rating stars, location icon
- CTA button: "View Profile" or "Book Appointment"
- Hover: shadow-lg transition

**Appointment Cards:**
- Compact layout: Date/time left, doctor info center, status badge right
- Border-left accent stripe indicating status (pending/confirmed/completed)

### Forms
**Input Fields:**
- Labels: text-sm font-medium, mb-2
- Inputs: p-3 rounded-lg border border-gray-300, focus:ring-2 focus:ring-primary
- Dropdowns: Same styling with chevron-down icon
- Validation messages: text-sm text-red-600, mt-1

**Buttons:**
- Primary: px-6 py-3 rounded-lg font-medium, full shadow
- Secondary: Same padding, border variant
- Ghost: Transparent with hover background
- Sizes: Small (px-4 py-2), Medium (px-6 py-3), Large (px-8 py-4)

### Calendar Component
**Availability Calendar (Doctor Dashboard):**
- Month view grid: 7 columns (days of week)
- Clickable date cells: Available (white), Unavailable (gray), Selected (accent)
- Time slot selector: Grid of buttons in 30-min increments

### Data Tables (Admin)
- Responsive table with sticky header
- Row hover states
- Action buttons column (Edit, Delete icons)
- Pagination controls at bottom

### Messaging Interface
- Split layout: Conversation list left (w-1/3), message thread right (w-2/3)
- Message bubbles: Sent (right-aligned, accent background), Received (left-aligned, gray background)
- Input box fixed at bottom with send button

---

## Images

**Required Images:**

1. **Homepage Hero Background:**
   - Modern Moroccan hospital/clinic interior or doctor-patient consultation scene
   - Professional, warm, trustworthy atmosphere
   - Dimensions: 1920x800px minimum
   - Usage: Background with overlay in hero section

2. **Doctor Profile Photos:**
   - Professional headshots, circular crop
   - Dimensions: 300x300px
   - Usage: Profile cards, detail pages, dashboards

3. **Medical Specialty Icons/Illustrations:**
   - Use Heroicons for specialty categories (heart, brain, etc.) OR
   - Placeholder comment for custom specialty icons if needed

4. **Empty State Illustrations:**
   - No appointments, no messages, no search results
   - Simple line illustrations, minimal style
   - Dimensions: 400x300px

**Image Strategy:** Use images decisively for trust-building (hero, doctor photos) but maintain clean, professional aesthetic throughout. Avoid decorative imagery in dashboards—focus on data clarity.

---

## Moroccan Design Elements

- Accent patterns: Subtle geometric Moroccan tile patterns in section dividers or backgrounds (very light opacity)
- Language switcher: AR/FR flags or text toggle prominently placed in header
- Right-to-left layouts fully supported for Arabic interface

---

## Animations

**Minimal Animation Strategy:**
- Card hover: Subtle shadow lift (shadow-md to shadow-lg)
- Button clicks: Scale down slightly (active:scale-95)
- Page transitions: Simple fade-in
- NO complex scroll animations or parallax effects