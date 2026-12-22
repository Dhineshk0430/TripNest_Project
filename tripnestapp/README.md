# TripNest 2.0 🌍 | Multi-Vendor Travel Marketplace + AI Travel Intelligence

TripNest 2.0 transforms TripNest into a fully connected, production-ready multi-vendor travel marketplace and conversational AI travel platform with genuine bi-directional data flow across **Customer**, **Partner**, and **Admin** portals, powered by a relational backend (Node.js, Express, Prisma ORM, SQLite/PostgreSQL) and real-time Socket.IO synchronization.

---

## 🌟 Key Upgraded Modules

### MODULE 1: Three Connected Applications

TripNest 2.0 connects three role-based portals sharing one backend database:

1. **Customer Application (`/`)**:
   - Register, authenticate, manage profile & favourites.
   - **Tamil Nadu Location Selector**: Explore all 38 districts with English and Tamil names.
   - **AI Trip Planner**: Free-form natural language prompts + conversational follow-up refinement.
   - **Service Bookings**: Book bike taxis, city cabs, outstation cabs, hotel rooms, and local certified guides.
   - **Restaurant & Food Ordering**: Two distinct options: **Option 1: Dine-In Table Reservation** vs **Option 2: Doorstep Delivery**.
   - **Real-Time Booking Status**: Instant updates when a partner accepts, starts, or completes service.
   - **Ratings & Reviews**: Post-trip ratings for verified partners.
   - **Cancellation & Refunds**: Policy-controlled cancellation with sandbox refund triggers.

2. **Partner Portal (`/partner`)**:
   - Multi-step registration covering all 8 partner categories:
     1. Bike taxi partner
     2. Car and cab operator
     3. Outstation travel operator
     4. Hotel partner
     5. Restaurant partner
     6. Food delivery partner
     7. Local tour guide
     8. Travel agency partner
   - Mandatory **Mobile Number OTP Verification** (`123456` demo OTP).
   - District & locality service area assignment.
   - **Partner Dashboard Overview**:
     - Today's earnings and total earnings.
     - Realized net earnings breakdown (gross customer amount − platform commission).
     - Orders counts: Total, New Requests, Accepted, In-Progress, Completed, Cancelled.
     - Availability toggle: **Online** vs **Offline**.
   - **Order Lifecycle Management**:
     - Real-time incoming booking audio/visual notification.
     - Instant actions: **Accept** (with quotation/driver ETA notes), **Decline / Reject** (triggers admin reassignment workflow), **Start Service** (`IN_PROGRESS`), **Mark Completed** (`COMPLETED`).
     - Strict data isolation: Partners only access authorized orders within their private scope.

3. **Admin Control Panel (`/admin`)**:
   - Protected route requiring `ADMIN` role (`admin@tripnest.com` / `adminpassword123`).
   - **Overview Metrics**: Gross Booking Value (GBV), platform commission realized, partner payouts, total customers, total registered partners, active partners, and orders breakdown.
   - **Partner Verification Pipeline**:
     - Review submitted identity documents (Aadhaar, PAN, Driving License, RC Book, Guide Certificate).
     - **Approve**, **Reject** (with reason), **Suspend**, or **Reactivate**.
     - *Strict Policy*: Unverified partners cannot receive or accept live customer orders.
   - **Central Orders Management**:
     - Live queue of all orders (Bike, Cab, Hotel, Dine-In, Delivery, Guide, Outstation).
     - Filter by category, district (38 TN districts), and status.
     - **Manual Partner Assignment / Reassignment** for declined or timed-out orders.
     - **Admin Order Approval** workflow for bookings requiring central sign-off.
   - **Configurable Platform Commissions**:
     - Configure commission % separately for Bike Taxi, Cabs, Outstation, Hotels, Food Dine-In, Food Delivery, and Guides.
   - **Immutable Audit Trail**:
     - Full chronological log of administrative and status actions.

---

### MODULE 3: Tamil Nadu Geographic Database (All 38 Districts)

Full hierarchical location engine:
`Country (India) -> State (Tamil Nadu) -> District (38 Districts) -> City/Town -> Locality -> Pincode -> Coordinates`

**Supported Districts**:
1. Ariyalur (அரியலூர்)
2. Chengalpattu (செங்கல்பட்டு)
3. Chennai (சென்னை)
4. Coimbatore (கோயம்புத்தூர்)
5. Cuddalore (கடலூர்)
6. Dharmapuri (தருமபுரி)
7. Dindigul (திண்டுக்கல்)
8. Erode (ஈரோடு)
9. Kallakurichi (கள்ளக்குறிச்சி)
10. Kancheepuram (காஞ்சிபுரம்)
11. Kanniyakumari (கன்னியாகுமரி)
12. Karur (கரூர்)
13. Krishnagiri (கிருஷ்ணகிரி)
14. Madurai (மதுரை)
15. Mayiladuthurai (மயிலாடுதுறை)
16. Nagapattinam (நாகப்பட்டினம்)
17. Namakkal (நாமக்கல்)
18. Nilgiris (நீலகிரி - Ooty)
19. Perambalur (பெரம்பலூர்)
20. Pudukkottai (புதுக்கோட்டை)
21. Ramanathapuram (இராமநாதபுரம் - Rameswaram)
22. Ranipet (ராணிப்பேட்டை)
23. Salem (சேலம் - Yercaud)
24. Sivaganga (சிவகங்கை - Karaikudi)
25. Tenkasi (தென்காசி - Courtallam)
26. Thanjavur (தஞ்சாவூர்)
27. Theni (தேனி - Megamalai)
28. Thoothukudi (தூத்துக்குடி)
29. Tiruchirappalli (திருச்சிராப்பள்ளி)
30. Tirunelveli (திருநெல்வேலி)
31. Tirupathur (திருப்பத்தூர் - Yelagiri)
32. Tiruppur (திருப்பூர்)
33. Tiruvallur (திருவள்ளூர்)
34. Tiruvannamalai (திருவண்ணாமலை)
35. Tiruvarur (திருவாரூர்)
36. Vellore (வேலூர்)
37. Viluppuram (விழுப்புரம் - Gingee)
38. Virudhunagar (விருதுநகர் - Srivilliputhur)

---

### MODULE 4: Conversational & Form-Based AI Trip Planner

- **Free-Input AI Interface**: Natural language description input (e.g. *"Plan a 3-day trip from Chennai to Ooty for 4 people. Total budget ₹20,000. I prefer waterfalls, viewpoints, local food, and affordable hotels. I want to travel by car."*)
- **Automated Entity Extraction**: Extracts start point, destination, dates, travelers count, budget, transport type, accommodation style, dietary preferences, and activity interests.
- **Conversational Refinement**: Refine existing itineraries via follow-up chat (*"Reduce the budget"*, *"Change transport to bike"*, *"Make restaurants vegetarian"*, *"Add adventure activities"*) without losing the trip.
- **Architecture**: Secure backend AI service supporting Google Gemini Interactions API (`GEMINI_API_KEY`) with deterministic local smart travel engine fallback.

---

### MODULE 5: Rebuilt Travel Budget Engine

Strict mathematical formulas eliminating arbitrary percentages:
- **Private Vehicle**: $\text{Fuel Cost} = \frac{\text{Billable Distance}}{\text{Mileage}} \times \text{Fuel Price} + \text{Highway Tolls} + \text{Daily Parking}$
- **Commercial Cabs**: $\text{Total Fare} = \text{Base Fare} + (\text{Billable Extra Km} \times \text{Per-Km Rate}) + \text{GST} + \text{Tolls}$
- **Accommodation**: $\text{Rooms Needed} \times \text{Nights} \times \text{Price Per Room Per Night}$ (capacity-aware, standard 2 adults per room).
- **Food & Dining**: $\text{Travelers} \times \text{Days} \times \text{Daily Tier Budget}$ (Budget ₹400 / Standard ₹850 / Premium ₹1,800).
- **Attractions & Monument Tickets**: Per-person destination tickets.
- **Local Guide Fees**: Hourly rate $\times$ tour duration.
- **Emergency Contingency**: 8% buffer calculated strictly on subtotal.
- **Budget Variance**: Flags warnings if expected total exceeds customer budget.

---

### MODULE 6: Google Places Discovery (Restaurants & Hotels)

- Secure backend proxy for Google Maps Platform Places API.
- Verified Tamil Nadu local directory fallback with full compliance (photos, addresses, opening hours, directions link).
- **Strict Distinction**: Google Places provides discovery; live room booking and table orders are routed to TripNest-verified partners.

---

### MODULE 7: Restaurant Food Ordering (Dine-in vs Delivery)

Two distinct selection cards with dedicated workflows:
- **Option 1: Dine-In Table Reservation**:
  - Select guest count, dining date & time, table selection (e.g. Courtyard Window), special dietary requests.
  - Zero delivery fee. No delivery address required.
  - Order confirmed only after restaurant partner accepts table reservation.
- **Option 2: Doorstep Food Delivery**:
  - Delivery address input, delivery fee calculation (₹40), 5% GST, cart validation.
  - Live order tracking and delivery assignment.
- Separate order history tabs for Dine-In and Delivery.

---

### MODULE 8: Real-Time Event System (Socket.IO)

Bi-directional real-time communication across:
- `new_order_received`: Sent to Admin central queue.
- `new_incoming_request`: Sent to target partner.
- `booking_status_changed`: Instant customer & admin update upon partner action.
- `partner_verification_result`: Instant update upon admin approval.

---

## 🛠️ Technology Stack

- **Frontend**: React 19 + Vite 8 + Tailwind CSS v4 + React Router v7 + Socket.IO Client + Lucide React.
- **Backend**: Node.js + Express.js + Socket.IO Server.
- **Database**: Prisma ORM with SQLite (`prisma/schema.prisma` -> `dev.db`), PostgreSQL ready.
- **Authentication**: JWT token with role-based access control (RBAC) + bcrypt password hashing.

---

## ⚡ Quick Start

### 1. Install Dependencies
```bash
npm install
```

### 2. Configure Environment (`.env`)
```env
PORT=5000
NODE_ENV=development
DATABASE_URL="file:./dev.db"
JWT_SECRET="tripnest_jwt_secret_key_tamizhnadu_travel_2026"
GEMINI_API_KEY=""
GOOGLE_MAPS_API_KEY=""
```

### 3. Seed Database
Seeds all 38 Tamil Nadu districts, cities, localities, verified partners, vehicles, hotels, restaurants, menus, guides, and initial bookings:
```bash
npm run seed
```

### 4. Start the Application

In terminal 1 (Backend Server):
```bash
npm run server
```
Server runs on `http://localhost:5000`.

In terminal 2 (Frontend Client):
```bash
npm run dev
```
Client runs on `http://localhost:5173`.

---

## 🔑 Demo Login Accounts

| Role | Email | Password | Details |
| :--- | :--- | :--- | :--- |
| **Customer** | `alex@tripnest.com` | `tripnest123` | Alex Morgan (Chennai) |
| **Bike Partner** | `chennai.bike@tripnest.com` | `partner123` | Chennai Swift Bike Taxi |
| **Cab Partner** | `madurai.cabs@tripnest.com` | `partner123` | Madurai Meenakshi Royal Cabs |
| **Hotel Partner** | `taj.chennai@tripnest.com` | `partner123` | Taj Connemara Heritage Hotel |
| **Restaurant Partner** | `murugan.idli@tripnest.com` | `partner123` | Murugan Idli Shop (Mylapore) |
| **Local Guide** | `murugan.guide@tripnest.com` | `partner123` | Murugan Sundaram (Madurai) |
| **Master Admin** | `admin@tripnest.com` | `adminpassword123` | Central Administration |

---

## 🧪 Automated Testing (TEST A to TEST G)

Run the full automated test suite verifying all 7 acceptance criteria scenarios:
```bash
npm test
```

### Verified Test Scenarios:
- **TEST A**: Customer books Bike Taxi in Chennai -> Admin & partner receive request -> Partner accepts -> Customer sees confirmed booking.
- **TEST B**: Customer reserves Hotel room -> Admin approval workflow -> Reservation confirmed.
- **TEST C**: Customer orders food (Dine-in vs Delivery) -> Restaurant partner accepts, prepares, and completes order.
- **TEST D**: New local guide registers -> Admin audits documents and verifies -> Guide becomes visible to travelers in service area.
- **TEST E**: Natural language trip prompt -> NLP extracts starting point, destination, budget, duration -> Day-wise itinerary generated with rebuilt budget engine -> Conversational refinement updates itinerary.
- **TEST F**: All 38 Tamil Nadu districts supported with location discovery and partner listings.
- **TEST G**: Admin central control panel monitors realized gross booking value, commissions, partner verifications, and audit logs.
