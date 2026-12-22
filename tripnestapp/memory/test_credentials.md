# 🔑 TripNest 2.0 & AI Travel Companion Test Credentials

This document provides verified login credentials for testing all actor roles across TripNest 2.0 and the AI Travel Companion.

---

## 🚀 1. AI Travel Companion Demo Account (Recommended)

| Role | Email | Password | Default Wallet | Access / Scope |
| :--- | :--- | :--- | :--- | :--- |
| **Travel Companion Demo** | `demo@travel.app` | `demo1234` | **₹5,000.00** | Traveler Dashboard, AI Planner, 24/7 AI Companion Chat, Wallet Top-Up, Cab & Hotel Bookings |

> **Quick Login Tip**: Click the purple **"Companion Demo (demo@travel.app)"** button on the `/login` screen to autofill and log in with 1 click.

---

## 👥 2. Traveler Accounts (Separated Order Isolation)

| Name | Email | Password | Profile & Orders |
| :--- | :--- | :--- | :--- |
| **Alex Morgan (Customer 1)** | `alex@tripnest.com` | `tripnest123` | 11 active/completed bookings in Chennai & Madurai |
| **Priya Sundaram (Customer 2)**| `priya.sundaram@tripnest.com` | `tripnest123` | 3 bookings in Madurai (strictly isolated history) |
| **Guest Mode** | *(No password)* | *(One-click)* | Instant anonymous exploration & local caching |

---

## 🛠️ 3. Multi-Vendor Partner Portals

| Category | Partner Business | Email | Password | Service Area |
| :--- | :--- | :--- | :--- | :--- |
| **Bike Taxi Partner** | Chennai Super Fast Bikes | `chennai.bike@tripnest.com` | `partner123` | Chennai Central / T. Nagar |
| **Hotel Partner** | Taj Connemara Luxury Heritage | `taj.chennai@tripnest.com` | `partner123` | Chennai Central |
| **Restaurant Partner** | Murugan Idli Shop | `murugan.idli@tripnest.com` | `partner123` | Chennai & Madurai |
| **Certified Local Guide**| Murugan Sundaram (Heritage) | `murugan.guide@tripnest.com` | `partner123` | Madurai & Rameswaram |

---

## 🛡️ 4. Administration & Control Panel

| Role | Email | Password | Access Panel |
| :--- | :--- | :--- | :--- |
| **TripNest Master Admin** | `admin@tripnest.com` | `adminpassword123` | `/admin` (Central dispatch, commission rates, partner approvals, audit logs) |

---

## 📡 5. AI Endpoints & API Summary

- **Trip Planner Endpoint**: `POST /planner/generate` or `POST /api/planner/generate`
  - Input: `{ destination: "Tiruchendur", days: 3, budget: 15000, interests: ["Heritage"], travel_style: "Comfort" }`
  - Output: Structured JSON conforming to Claude Sonnet schema (2-sentence summary, total cost, 4-6 items/day, guaranteed `hidden_gem`).
- **24/7 Assistant Chat**: `POST /chat/send` or `POST /api/chat/send`
  - Input: `{ message: "...", session_id: "..." }`
  - Output: Concise answer (< 120 words), emergency info, and persistent DB storage.
- **Chat History**: `GET /chat/history/:sessionId`
- **Wallet & Companion Stats**: `GET /api/wallet`, `POST /api/wallet/topup`, `POST /api/wallet/pay`
- **Saved Trips**: `GET /api/trips`, `POST /api/trips`, `GET /api/trips/:id`
