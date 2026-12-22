# 📘 TripNest 2.0 & AI Travel Companion — Product Requirements Document (PRD)

## 1. Executive Summary & Vision
TripNest 2.0 is a unified intelligent travel companion and hyper-local multi-vendor marketplace platform purpose-built for Tamil Nadu Tourism. The platform seamlessly bridges real-time logistics (Rapido-style bike taxis, outstation cabs, heritage homestays, verified dining, and certified local guides) with an advanced 24/7 AI Travel Companion powered by Claude Sonnet intelligence.

---

## 2. Core Architecture & Stack
- **Frontend Core**: React 18, Vite, Tailwind CSS, Lucide Icons, Leaflet / Google Maps integration with networkless offline vector fallback.
- **Mobile Blueprint Compatibility**: Expo Router compatible data structures, 5-tab flow (`Home`, `Explore/Map`, `Trips`, `Chat`, `Profile & Wallet`).
- **Backend Core**: Express.js REST API with Socket.IO real-time event dispatcher, Prisma ORM 6.4, MySQL production database.
- **Companion AI Engine**:
  - `POST /planner/generate`: Deterministic + LLM structured JSON output (4–6 items/day, mixed categories, mandatory daily hidden gem).
  - `POST /chat/send`: Session-based memory, concise under-120-words responses, emergency safety info, persistent storage in `ChatMessage`.
- **Payment & Wallet System**:
  - TripNest Travel Wallet with instant credit/debit ledger, quick top-ups (+₹500, +₹1,000, +₹2,000), and loyalty tiers.

---

## 3. User Actors & Flows

### A. Traveler (Consumer & Companion User)
- **Authentication**: Email/Password, Mobile OTP (123456), or 1-click Demo (`demo@travel.app` / `demo1234`).
- **AI Trip Planner**: Form input (Destination, Duration, Budget, Travel Style, Interests) generates day-by-day itinerary with exact cost breakdown, highway routing corridors, and verified hidden gems.
- **24/7 AI Travel Companion**: Floating widget + dedicated full-page conversational screen (`/chat`) for transit queries, Tamil phrase translations, emergency helplines, and dining recommendations.
- **Travel Wallet**: Live balance (default ₹5,000 demo credit), top-ups via simulated UPI/Card, and instant checkout for rides and stays.
- **Isolated Booking History**: User-specific order isolation ensuring account orders never merge.

### B. Multi-Vendor Partners
- **Categories**: Bike Taxis, Cabs, Hotels, Restaurants, Local Guides.
- **Workflow**:
  1. Instant order arrival via Socket.IO real-time dispatch.
  2. One-click Accept, In-Progress, and Complete state transitions.
  3. Live earnings ledger and commission deductions.

### C. Master Administrator
- Central control panel (`/admin`) for:
  1. Supervised order dispatch and real-time partner reassignment.
  2. Partner verification pipeline (Document audits & approval toggles).
  3. Platform commission rate slider configuration.
  4. Immutable tamper-evident security audit logs.

---

## 4. Key Datasets & Regional Intelligence
- **38 Tamil Nadu Districts**: Authentic coordinates, headquarters, Tamil names, and local highlights.
- **Verified Corridors**: Dedicated Chennai–Villupuram–Trichy–Madurai–Tiruchendur highway corridor excluding unrelated districts (e.g. Tiruvannamalai) unless requested.
- **Hidden Gems Directory**: Authentic uncrowded spots across all 38 districts (Nazhi Kinaru, Valli Cave, Manapad Dunes, Samanar Malai, Darasuram stairs, etc.).
- **TTDC Emergency Helpline Directory**:
  - Police: `100`
  - Ambulance: `108`
  - Women Helpline: `1091`
  - TTDC 24x7 Tourist Support: `1800-425-31111`
  - State Highway Patrol: `1033`

---

## 5. Non-Functional & Reliability Requirements
1. **Offline & Networkless Fallback**: When offline or in remote ghat sections, the application serves cached districts, vector map tiles, and offline AI heuristics.
2. **Deterministic Schema Compliance**: `/planner/generate` guarantees valid parseable JSON matching the `Trip` model schema without markdown backticks.
3. **Responsive UI**: No header overlapping across any screen breakpoint (from 375px mobile to 1024px tablet/laptop to 1920px desktop).
