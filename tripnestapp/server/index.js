import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import http from 'node:http';
import express from 'express';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import { Server as SocketIOServer } from 'socket.io';
import { GoogleGenAI, Type } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const ROOT_DIR = path.resolve(__dirname, '..');

dotenv.config({ path: path.join(ROOT_DIR, '.env') });
if (fs.existsSync(path.join(ROOT_DIR, '.env.local'))) {
  dotenv.config({ path: path.join(ROOT_DIR, '.env.local'), override: false });
}

const PORT = Number(process.env.PORT || 5000);
const JWT_SECRET = process.env.JWT_SECRET || 'tripnest_jwt_secret_key_tamizhnadu_travel_2026';

const app = express();
const server = http.createServer(app);
const io = new SocketIOServer(server, {
  cors: { origin: '*', methods: ['GET', 'POST', 'PUT', 'DELETE'] },
});

app.use(cors());
app.use(express.json({ limit: '2mb' }));

// --- Seeded Users & Partners ---
const users = [
  {
    id: 'usr-demo-companion',
    name: 'Travel Companion Demo',
    email: 'demo@travel.app',
    password: 'demo1234',
    phone: '+91 98840 12345',
    role: 'CUSTOMER',
    avatar: '/images/avatars/alex.jpg',
    homeCity: 'Chennai, Tamil Nadu',
    preferredLanguage: 'English',
    travelInterests: ['Heritage & Forts', 'Local Street Food', 'Photography', 'Beaches'],
    preferredBudget: 'Moderate',
    preferredTransport: 'Sedan / Mini Cab',
    dietaryPreferences: 'Vegetarian Friendly',
    joinedDate: 'November 2026',
    bio: 'Travel Companion Demo user exploring Tamil Nadu with AI planning and wallet.',
  },
  {
    id: 'usr-cust-01',
    name: 'Alex Morgan',
    email: 'alex@tripnest.com',
    password: 'tripnest123',
    phone: '+91 98765 43210',
    role: 'CUSTOMER',
    avatar: '/images/avatars/alex.jpg',
    homeCity: 'Chennai, Tamil Nadu',
    preferredLanguage: 'English',
    travelInterests: ['Heritage & Forts', 'Local Street Food', 'Photography', 'Nature Treks'],
    preferredBudget: 'Moderate',
    preferredTransport: 'Sedan / Mini Cab',
    dietaryPreferences: 'Vegetarian Friendly',
    joinedDate: 'January 2025',
    bio: 'Passionate travel enthusiast and food explorer across Tamil Nadu.',
  },
  {
    id: 'usr-cust-02',
    name: 'Priya Sundaram',
    email: 'priya.sundaram@tripnest.com',
    password: 'tripnest123',
    phone: '+91 98401 23456',
    role: 'CUSTOMER',
    avatar: '/images/avatars/priya.jpg',
    homeCity: 'Madurai, Tamil Nadu',
    preferredLanguage: 'Tamil',
    travelInterests: ['Temple Trails', 'Spiritual Walks', 'Classical Music'],
    preferredBudget: 'Luxury',
    preferredTransport: 'Prime Sedan',
    dietaryPreferences: 'Pure Vegetarian',
    joinedDate: 'February 2025',
    bio: 'Heritage and spiritual traveler exploring Tamil Nadu temples.',
  },
  {
    id: 'usr-admin-01',
    name: 'TripNest Master Admin',
    email: 'admin@tripnest.com',
    password: 'adminpassword123',
    phone: '+91 99000 11223',
    role: 'ADMIN',
    avatar: '/images/avatars/admin.jpg',
    homeCity: 'Chennai, Tamil Nadu',
    joinedDate: 'January 2024',
    bio: 'TripNest Core Operations & Marketplace Administrator.',
  },
  {
    id: 'usr-part-bike',
    name: 'Karthik Raja',
    email: 'chennai.bike@tripnest.com',
    password: 'partner123',
    phone: '+91 94441 22334',
    role: 'PARTNER',
    avatar: '/images/avatars/karthik.jpg',
    homeCity: 'Chennai, Tamil Nadu',
    partnerId: 'part-bike-chn-01',
  },
  {
    id: 'usr-part-cab',
    name: 'Madurai Royal Cabs',
    email: 'madurai.cabs@tripnest.com',
    password: 'partner123',
    phone: '+91 94430 11223',
    role: 'PARTNER',
    avatar: '/images/avatars/karthik.jpg',
    homeCity: 'Madurai, Tamil Nadu',
    partnerId: 'part-cab-mdu-01',
  },
  {
    id: 'usr-part-hotel',
    name: 'Vikram Sundaram',
    email: 'taj.chennai@tripnest.com',
    password: 'partner123',
    phone: '+91 98840 55667',
    role: 'PARTNER',
    avatar: '/images/avatars/vikram.jpg',
    homeCity: 'Chennai, Tamil Nadu',
    partnerId: 'part-htl-chn-01',
  },
  {
    id: 'usr-part-rest',
    name: 'S. Murugesan',
    email: 'murugan.idli@tripnest.com',
    password: 'partner123',
    phone: '+91 97910 88990',
    role: 'PARTNER',
    avatar: '/images/avatars/murugesan.jpg',
    homeCity: 'Chennai, Tamil Nadu',
    partnerId: 'part-rest-chn-01',
  },
  {
    id: 'usr-part-guide',
    name: 'M. Pandian',
    email: 'murugan.guide@tripnest.com',
    password: 'partner123',
    phone: '+91 98421 77665',
    role: 'PARTNER',
    avatar: '/images/avatars/pandian.jpg',
    homeCity: 'Madurai, Tamil Nadu',
    partnerId: 'part-gd-mdu-01',
  },
];

const partners = [
  {
    id: 'part-bike-chn-01',
    userId: 'usr-part-bike',
    fullName: 'Karthik Raja',
    businessName: 'Chennai Swift Bike Taxi Services',
    partnerCategory: 'BIKE_TAXI',
    district: 'chennai',
    city: 'Chennai Central',
    phone: '+91 94441 22334',
    verificationStatus: 'VERIFIED',
    isAvailable: true,
    todayEarnings: 840,
    totalEarnings: 15600,
    rating: 4.8,
  },
  {
    id: 'part-cab-mdu-01',
    userId: 'usr-part-cab',
    fullName: 'Madurai Royal Cabs',
    businessName: 'Madurai Meenakshi Royal Cabs',
    partnerCategory: 'CAB_OPERATOR',
    district: 'madurai',
    city: 'Madurai Central',
    phone: '+91 94430 11223',
    verificationStatus: 'VERIFIED',
    isAvailable: true,
    todayEarnings: 2400,
    totalEarnings: 42800,
    rating: 4.9,
  },
  {
    id: 'part-htl-chn-01',
    userId: 'usr-part-hotel',
    fullName: 'Vikram Sundaram',
    businessName: 'Taj Connemara Hospitality Partner',
    partnerCategory: 'HOTEL',
    district: 'chennai',
    city: 'Chennai Central',
    phone: '+91 98840 55667',
    verificationStatus: 'VERIFIED',
    isAvailable: true,
    todayEarnings: 28500,
    totalEarnings: 214000,
    rating: 4.9,
  },
  {
    id: 'part-rest-chn-01',
    userId: 'usr-part-rest',
    fullName: 'S. Murugesan',
    businessName: 'Murugan Idli Shop Partner',
    partnerCategory: 'RESTAURANT',
    district: 'chennai',
    city: 'Chennai Central',
    phone: '+91 97910 88990',
    verificationStatus: 'VERIFIED',
    isAvailable: true,
    todayEarnings: 4200,
    totalEarnings: 48900,
    rating: 4.7,
  },
  {
    id: 'part-gd-mdu-01',
    userId: 'usr-part-guide',
    fullName: 'M. Pandian',
    businessName: 'Meenakshi Temple Scholars & Cultural Walks',
    partnerCategory: 'LOCAL_GUIDE',
    district: 'madurai',
    city: 'Madurai Heritage Zone',
    phone: '+91 98421 77665',
    verificationStatus: 'VERIFIED',
    isAvailable: true,
    todayEarnings: 2500,
    totalEarnings: 31200,
    rating: 4.9,
  },
];

const bookings = [
  {
    id: 'bk-seed-1',
    bookingReference: 'TN-BIKE-1001',
    userId: 'usr-cust-01',
    customerName: 'Alex Morgan',
    user: { name: 'Alex Morgan', phone: '+91 98765 43210' },
    partnerId: 'part-bike-chn-01',
    partner: { id: 'part-bike-chn-01', businessName: 'Chennai Swift Bike Taxi Services', partnerCategory: 'BIKE_TAXI' },
    orderType: 'BIKE',
    title: 'Bike Taxi — Chennai Central to Mylapore',
    pickupAddress: 'Chennai Central Railway Station',
    destinationAddress: 'Kapaleeshwarar Temple, Mylapore',
    scheduledDate: new Date().toISOString().split('T')[0],
    district: 'chennai',
    city: 'Chennai',
    status: 'PENDING_ACCEPTANCE',
    amount: 140,
    totalAmount: 140,
    commissionRate: 10,
    commissionAmount: 14,
    partnerNetPayout: 126,
    partnerPayoutAmount: 126,
    payoutCredited: false,
    createdAt: new Date(Date.now() - 3600_000).toISOString(),
  },
  {
    id: 'bk-seed-2',
    bookingReference: 'TN-HTL-1002',
    userId: 'usr-cust-01',
    customerName: 'Alex Morgan',
    user: { name: 'Alex Morgan', phone: '+91 98765 43210' },
    partnerId: 'part-htl-chn-01',
    partner: { id: 'part-htl-chn-01', businessName: 'Taj Connemara Hospitality Partner', partnerCategory: 'HOTEL' },
    orderType: 'HOTEL',
    title: 'Taj Connemara Heritage Suite (1 Night)',
    scheduledDate: new Date().toISOString().split('T')[0],
    district: 'chennai',
    city: 'Chennai',
    status: 'ACCEPTED',
    amount: 8500,
    totalAmount: 8500,
    commissionRate: 15,
    commissionAmount: 1275,
    partnerNetPayout: 7225,
    partnerPayoutAmount: 7225,
    payoutCredited: true,
    createdAt: new Date(Date.now() - 86400_000).toISOString(),
  },
  {
    id: 'bk-seed-3',
    bookingReference: 'TN-GD-1003',
    userId: 'usr-cust-02',
    customerName: 'Priya Sundaram',
    user: { name: 'Priya Sundaram', phone: '+91 98401 23456' },
    partnerId: 'part-gd-mdu-01',
    partner: { id: 'part-gd-mdu-01', businessName: 'Meenakshi Temple Scholars & Cultural Walks', partnerCategory: 'LOCAL_GUIDE' },
    orderType: 'GUIDE',
    title: 'Meenakshi Amman Temple Heritage Walk',
    scheduledDate: new Date(Date.now() - 86400_000).toISOString().split('T')[0],
    district: 'madurai',
    city: 'Madurai',
    status: 'COMPLETED',
    amount: 1500,
    totalAmount: 1500,
    commissionRate: 8,
    commissionAmount: 120,
    partnerNetPayout: 1380,
    partnerPayoutAmount: 1380,
    payoutCredited: true,
    createdAt: new Date(Date.now() - 172800_000).toISOString(),
  },
];

const wallets = new Map([
  ['usr-demo-companion', { balance: 5000, currency: 'INR', transactions: [{ id: 'tx-welcome-demo', type: 'CREDIT', amount: 5000, title: 'Welcome Companion Credits', description: 'Complimentary demo wallet balance', createdAt: new Date().toISOString() }] }],
  ['usr-cust-01', { balance: 5000, currency: 'INR', transactions: [{ id: 'tx-welcome-alex', type: 'CREDIT', amount: 5000, title: 'Welcome Credits', description: 'Initial wallet credit', createdAt: new Date().toISOString() }] }],
  ['usr-cust-02', { balance: 5000, currency: 'INR', transactions: [{ id: 'tx-welcome-priya', type: 'CREDIT', amount: 5000, title: 'Welcome Credits', description: 'Initial wallet credit', createdAt: new Date().toISOString() }] }],
]);

let commissionRates = {
  BIKE: Number(process.env.COMMISSION_BIKE || 10),
  CAB: Number(process.env.COMMISSION_CAB || 12),
  OUTSTATION: Number(process.env.COMMISSION_OUTSTATION || 14),
  HOTEL: Number(process.env.COMMISSION_HOTEL || 15),
  RESTAURANT_DINE_IN: Number(process.env.COMMISSION_RESTAURANT || 10),
  RESTAURANT_DELIVERY: Number(process.env.COMMISSION_RESTAURANT || 12),
  GUIDE: Number(process.env.COMMISSION_GUIDE || 8),
};

const chatHistory = new Map();
const supportTickets = [];
const auditLogs = [
  {
    id: 'audit-1',
    action: 'SYSTEM_INITIALIZED',
    actor: 'System',
    details: 'TripNest 2.0 marketplace backend started',
    timestamp: new Date().toISOString(),
    createdAt: new Date().toISOString(),
  },
];

function sanitizeUser(u) {
  const { password: _p, partnerId, ...rest } = u;
  const partner = partnerId ? partners.find((p) => p.id === partnerId) || null : null;
  return partner ? { ...rest, partner } : rest;
}

function signToken(u) {
  return jwt.sign({ id: u.id, email: u.email, role: u.role, partnerId: u.partnerId || null }, JWT_SECRET, { expiresIn: '7d' });
}

function getAuthUser(req) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return null;
  try {
    const payload = jwt.verify(token, JWT_SECRET);
    return users.find((u) => u.id === payload.id) || null;
  } catch {
    return null;
  }
}

function addAudit(action, actor, details) {
  const now = new Date().toISOString();
  auditLogs.unshift({
    id: `audit-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    action,
    actor,
    details,
    timestamp: now,
    createdAt: now,
  });
}

// --- Socket.IO ---
io.on('connection', (socket) => {
  socket.on('register_user', (user) => {
    if (user?.id) socket.join(`user:${user.id}`);
    if (user?.role) socket.join(`role:${user.role}`);
    if (user?.partner?.id) socket.join(`partner:${user.partner.id}`);
  });
});

// --- Health ---
app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'TripNest Backend', timestamp: new Date().toISOString() });
});

// --- Auth ---
app.post('/api/auth/login', (req, res) => {
  const { email, password } = req.body || {};
  const user = users.find((u) => u.email.toLowerCase() === String(email || '').trim().toLowerCase() && u.password === password);
  if (!user) return res.status(401).json({ error: 'Invalid email or password' });
  res.json({ token: signToken(user), user: sanitizeUser(user) });
});

app.post('/api/auth/register', (req, res) => {
  const { name, email, password, phone, homeCity } = req.body || {};
  if (!email || !password) return res.status(400).json({ error: 'Email and password are required' });
  const normalizedEmail = String(email).trim().toLowerCase();
  if (users.some((u) => u.email.toLowerCase() === normalizedEmail)) {
    return res.status(409).json({ error: 'An account with this email already exists' });
  }
  const newUser = {
    id: `usr-${Date.now()}`,
    name: name || normalizedEmail.split('@')[0],
    email: normalizedEmail,
    password,
    phone: phone || '+91 98765 00000',
    role: 'CUSTOMER',
    avatar: '/images/avatars/guest.jpg',
    homeCity: homeCity || 'Chennai, Tamil Nadu',
    joinedDate: new Date().toLocaleDateString('en-US', { month: 'long', year: 'numeric' }),
  };
  users.push(newUser);
  wallets.set(newUser.id, { balance: 5000, currency: 'INR', transactions: [] });
  res.status(201).json({ token: signToken(newUser), user: sanitizeUser(newUser) });
});

app.post('/api/auth/register-partner', (req, res) => {
  const body = req.body || {};
  const email = String(body.email || '').trim().toLowerCase();
  if (!email || !body.password) return res.status(400).json({ error: 'Email and password are required' });
  if (users.some((u) => u.email.toLowerCase() === email)) {
    return res.status(409).json({ error: 'An account with this email already exists' });
  }
  const partnerId = `part-${Date.now()}`;
  const partner = {
    id: partnerId,
    fullName: body.fullName || body.name || 'Partner',
    businessName: body.businessName || 'TripNest Partner',
    partnerCategory: body.partnerCategory || 'CAB_OPERATOR',
    district: (body.district || 'chennai').toLowerCase(),
    city: body.city || 'Chennai',
    phone: body.phone || '+91 98765 00000',
    verificationStatus: 'PENDING',
    isAvailable: true,
    todayEarnings: 0,
    totalEarnings: 0,
    rating: 4.8,
  };
  const newUser = {
    id: `usr-part-${Date.now()}`,
    name: partner.fullName,
    email,
    password: body.password,
    phone: partner.phone,
    role: 'PARTNER',
    avatar: '/images/avatars/karthik.jpg',
    homeCity: `${partner.city}, Tamil Nadu`,
    partnerId,
  };
  partner.userId = newUser.id;
  partners.push(partner);
  users.push(newUser);
  addAudit('PARTNER_REGISTERED', email, `New partner ${partner.businessName} awaiting verification`);
  res.status(201).json({ token: signToken(newUser), user: sanitizeUser(newUser) });
});

app.post('/api/auth/send-otp', (req, res) => {
  const { phone } = req.body || {};
  res.json({ success: true, message: `OTP sent to ${phone || 'mobile'}. Demo OTP: 123456`, demoOtp: '123456' });
});

app.post('/api/auth/verify-otp', (req, res) => {
  const { otp } = req.body || {};
  if (String(otp) === '123456') {
    return res.json({ success: true, verified: true, message: 'Mobile number verified!' });
  }
  return res.status(400).json({ error: 'Invalid OTP code. Please enter 123456.' });
});

app.put('/api/auth/profile', (req, res) => {
  const user = getAuthUser(req) || users[0];
  Object.assign(user, req.body || {});
  res.json({ user: sanitizeUser(user) });
});

// --- Bookings ---
app.get('/api/bookings', (req, res) => {
  const user = getAuthUser(req);
  if (!user) return res.json({ bookings: [] });
  if (user.role === 'ADMIN') return res.json({ bookings });
  const scoped = bookings.filter((b) => b.userId === user.id);
  res.json({ bookings: scoped });
});

function resolvePartnerCategory(orderType) {
  const t = String(orderType || 'CAB').toUpperCase();
  if (t.includes('RENTAL_BIKE')) return 'BIKE_TAXI';
  if (t.includes('RENTAL')) return 'OUTSTATION_OPERATOR';
  if (t.includes('BIKE')) return 'BIKE_TAXI';
  if (t.includes('OUTSTATION')) return 'OUTSTATION_OPERATOR';
  if (t.includes('CAB')) return 'CAB_OPERATOR';
  if (t.includes('HOTEL')) return 'HOTEL';
  if (t.includes('RESTAURANT') || t.includes('FOOD')) return 'RESTAURANT';
  if (t.includes('GUIDE')) return 'LOCAL_GUIDE';
  return 'CAB_OPERATOR';
}

function getCommissionPercent(orderType) {
  const t = String(orderType || 'CAB').toUpperCase();
  if (commissionRates[t] != null) return Number(commissionRates[t]);
  if (t.includes('RENTAL_BIKE') || t.includes('BIKE')) return Number(commissionRates.BIKE || 10);
  if (t.includes('RENTAL') || t.includes('CAB')) return Number(commissionRates.CAB || 12);
  if (t.includes('HOTEL')) return Number(commissionRates.HOTEL || 15);
  if (t.includes('GUIDE')) return Number(commissionRates.GUIDE || 8);
  return 12;
}

app.post('/api/bookings', (req, res) => {
  const user = getAuthUser(req) || users[0];
  const body = req.body || {};
  const category = (body.orderType || body.type || 'CAB').toUpperCase();
  const district = String(body.district || 'chennai').toLowerCase();
  const targetPartnerCat = resolvePartnerCategory(category);
  const matchedPartner =
    partners.find((p) => p.id === body.partnerId) ||
    partners.find((p) => p.verificationStatus === 'VERIFIED' && p.partnerCategory === targetPartnerCat && p.district === district) ||
    partners.find((p) => p.verificationStatus === 'VERIFIED' && p.partnerCategory === targetPartnerCat) ||
    partners.find((p) => p.verificationStatus === 'VERIFIED') ||
    partners[0];

  const amount = Number(body.amount || body.totalAmount || body.baseAmount || 500);
  const commissionRate = getCommissionPercent(category);
  const commissionAmount = Math.round((amount * commissionRate) / 100);
  const partnerNetPayout = Math.max(0, amount - commissionAmount);

  const booking = {
    id: `bk-${Date.now()}`,
    bookingReference: `TN-${category.slice(0, 4)}-${Math.floor(1000 + Math.random() * 9000)}`,
    userId: user.id,
    customerName: user.name,
    user: { name: user.name, phone: user.phone || '+91 98765 00000' },
    partnerId: matchedPartner?.id || null,
    partner: matchedPartner
      ? { id: matchedPartner.id, businessName: matchedPartner.businessName, partnerCategory: matchedPartner.partnerCategory }
      : null,
    providerName: matchedPartner?.businessName || body.providerName || 'TripNest Partner',
    orderType: category,
    title: body.title || `${category} Booking`,
    pickupAddress: body.pickupAddress || body.pickup || null,
    destinationAddress: body.destinationAddress || body.destination || null,
    scheduledDate: body.scheduledDate || body.date || new Date().toISOString().split('T')[0],
    district,
    city: body.city || 'Chennai',
    status: 'PENDING_ACCEPTANCE',
    amount,
    totalAmount: amount,
    commissionRate,
    commissionAmount,
    partnerNetPayout,
    partnerPayoutAmount: partnerNetPayout,
    payoutCredited: false,
    details: body,
    createdAt: new Date().toISOString(),
  };
  bookings.unshift(booking);
  addAudit('BOOKING_CREATED', user.email, `Dispatched ${booking.bookingReference} (${booking.title}) to ${booking.providerName} (Comm: ${commissionRate}% = ₹${commissionAmount})`);
  io.emit('new_order_received', booking);
  io.emit('new_incoming_request', booking);
  res.status(201).json({ booking });
});

app.post('/api/bookings/:id/cancel', (req, res) => {
  const booking = bookings.find((b) => b.id === req.params.id);
  if (!booking) return res.status(404).json({ error: 'Booking not found' });
  booking.status = 'CANCELLED';
  booking.cancellationReason = req.body?.reason || 'Cancelled by customer';
  io.emit('booking_status_changed', booking);
  res.json({ booking });
});

app.post('/api/bookings/:id/review', (req, res) => {
  const booking = bookings.find((b) => b.id === req.params.id);
  if (!booking) return res.status(404).json({ error: 'Booking not found' });
  booking.review = { rating: Number(req.body?.rating || 5), comment: req.body?.comment || '' };
  res.json({ booking });
});

// --- Wallet ---
function getOrInitWallet(userId) {
  if (!wallets.has(userId)) {
    wallets.set(userId, {
      balance: 5000,
      currency: 'INR',
      transactions: [{ id: `tx-${Date.now()}`, type: 'CREDIT', amount: 5000, title: 'Welcome Companion Credits', description: 'Complimentary demo wallet balance', createdAt: new Date().toISOString() }],
    });
  }
  return wallets.get(userId);
}

app.get('/api/wallet', (req, res) => {
  const user = getAuthUser(req) || users[0];
  const wallet = getOrInitWallet(user.id);
  const totalCredited = wallet.transactions.filter((t) => t.type === 'CREDIT').reduce((s, t) => s + t.amount, 0);
  const totalDebited = wallet.transactions.filter((t) => t.type === 'DEBIT').reduce((s, t) => s + t.amount, 0);
  res.json({
    success: true,
    wallet: { balance: wallet.balance, currency: wallet.currency },
    stats: {
      totalCredited,
      totalDebited,
      tripsCount: 2,
      bookingsCount: bookings.filter((b) => b.userId === user.id).length,
      loyaltyTier: 'Gold Explorer',
    },
    transactions: wallet.transactions,
  });
});

app.post('/api/wallet/topup', (req, res) => {
  const user = getAuthUser(req) || users[0];
  const wallet = getOrInitWallet(user.id);
  const amount = Math.max(1, Number(req.body?.amount || 1000));
  wallet.balance += amount;
  const transaction = {
    id: `tx-${Date.now()}`,
    type: 'CREDIT',
    amount,
    title: `Wallet Top-Up (${req.body?.method || 'UPI Instant'})`,
    description: `Loaded ₹${amount.toLocaleString()} to TripNest Wallet`,
    createdAt: new Date().toISOString(),
  };
  wallet.transactions.unshift(transaction);
  res.json({ success: true, wallet: { balance: wallet.balance, currency: wallet.currency }, transaction, message: `Loaded ₹${amount.toLocaleString()} to wallet!` });
});

// --- AI & Planner (Realistic Cost + Strict Budget Validation + Gemini API) ---
const PLANNER_SYSTEM_INSTRUCTION = `You are TripNest AI, a realistic and strict travel budget planner. Your primary goal is to generate an accurate, geographically sensible, real-world itinerary that strictly respects the user's given budget in INR (₹).

STRICT BUDGET RULES:
1. FIT THE GIVEN BUDGET WHENEVER FEASIBLE FOR THE DISTANCE & PLACE: Always plan the trip so \`total_estimated_cost\` fits cleanly WITHIN \`user_budget\` (ideally 85%–100% of \`user_budget\`) whenever the user's budget is enough to cover the realistic minimum transport, stay, food, and essentials for that route distance and destination. Scale hotel tier (budget lodge/hostel vs mid-range vs resort), dining tier (local mess vs standard restaurants), and paid activities to match the user's budget.
2. REAL-WORLD PRICING FLOOR (NO FAKE ULTRA-LOW PRICES): Never invent fake, unrealistically low prices.
3. MATH ACCURACY:
   - Each activity in \`days[].activities[]\` must have a realistic \`estimatedCostINR\` for the group.
   - Each day's \`day_total\` MUST equal the exact sum of its \`activities[].estimatedCostINR\`.
   - \`cost_breakdown\` must contain 5 non-overlapping category totals in INR: \`transport\`, \`accommodation\`, \`food\`, \`activities_and_entry\`, \`local_commute_and_misc\` (never double-count intercity \`transport\`).
   - \`total_estimated_cost\` (and \`totalEstimatedCostINR\`) MUST exactly equal \`cost_breakdown.transport + cost_breakdown.accommodation + cost_breakdown.food + cost_breakdown.activities_and_entry + cost_breakdown.local_commute_and_misc\`. Double-check your addition.
4. BUDGET HANDLING LOGIC:
   - Case A (OPTIMAL — Fits User Budget): \`total_estimated_cost\` is between 85% and 100% of \`user_budget\`. Set \`budget_status\` to "OPTIMAL", \`remaining_or_savings\` to \`user_budget - total_estimated_cost\`, \`shortfall\` to 0.
   - Case B (INSUFFICIENT — Truly Too Low for Distance & Place): ONLY if \`user_budget\` is genuinely below the minimum realistic cost for the route distance, destination, days, travelers, and transport mode, set \`budget_status\` to "INSUFFICIENT", \`shortfall\` to \`total_estimated_cost - user_budget\`, \`remaining_or_savings\` to 0, and explain why based on the distance & place with practical cost-cutting options in \`budget_message\`.
   - Case C (SURPLUS — Budget Much Higher Than Needed): If \`user_budget\` is noticeably higher than a comfortable realistic trip cost (\`total_estimated_cost\` < 85% of \`user_budget\`), DO NOT artificially pad or inflate prices. Set \`budget_status\` to "SURPLUS", \`remaining_or_savings\` to \`user_budget - total_estimated_cost\`, \`shortfall\` to 0.`;

const PLAN_RESPONSE_SCHEMA = {
  type: Type.OBJECT,
  properties: {
    tripTitle: { type: Type.STRING },
    destination: { type: Type.STRING },
    startLocation: { type: Type.STRING },
    budget_status: { type: Type.STRING },
    user_budget: { type: Type.NUMBER },
    total_estimated_cost: { type: Type.NUMBER },
    totalEstimatedCostINR: { type: Type.NUMBER },
    remaining_or_savings: { type: Type.NUMBER },
    shortfall: { type: Type.NUMBER },
    budget_message: { type: Type.STRING },
    cost_breakdown: {
      type: Type.OBJECT,
      properties: {
        transport: { type: Type.NUMBER },
        accommodation: { type: Type.NUMBER },
        food: { type: Type.NUMBER },
        activities_and_entry: { type: Type.NUMBER },
        local_commute_and_misc: { type: Type.NUMBER },
      },
      required: ['transport', 'accommodation', 'food', 'activities_and_entry', 'local_commute_and_misc'],
    },
    summary: { type: Type.STRING },
    weatherAndTravelTip: { type: Type.STRING },
    duration_advice: {
      type: Type.OBJECT,
      properties: {
        feasibility_verdict: { type: Type.STRING },
        recommended_days_range: { type: Type.STRING },
        how_much_you_can_cover: { type: Type.STRING },
        best_trip_suggestion: { type: Type.STRING },
      },
      required: ['feasibility_verdict', 'recommended_days_range', 'how_much_you_can_cover', 'best_trip_suggestion'],
    },
    recommendedRestaurants: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          cuisine: { type: Type.STRING },
          area: { type: Type.STRING },
          estimatedCostForGroupINR: { type: Type.NUMBER },
          mustTryDish: { type: Type.STRING },
          reason: { type: Type.STRING },
        },
        required: ['name', 'cuisine', 'area', 'estimatedCostForGroupINR'],
      },
    },
    recommendedStays: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          stayType: { type: Type.STRING },
          area: { type: Type.STRING },
          pricePerNightINR: { type: Type.NUMBER },
          highlights: { type: Type.STRING },
        },
        required: ['name', 'stayType', 'area', 'pricePerNightINR'],
      },
    },
    recommendedGuides: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING },
          specialty: { type: Type.STRING },
          languages: { type: Type.STRING },
          estimatedFeeINR: { type: Type.NUMBER },
          reason: { type: Type.STRING },
        },
        required: ['name', 'specialty', 'languages', 'estimatedFeeINR'],
      },
    },
    recommendedFacilities: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          facilityName: { type: Type.STRING },
          serviceType: { type: Type.STRING },
          howItHelps: { type: Type.STRING },
          estimatedCostINR: { type: Type.NUMBER },
        },
        required: ['facilityName', 'serviceType', 'howItHelps', 'estimatedCostINR'],
      },
    },
    recommendedTransportPlan: {
      type: Type.OBJECT,
      properties: {
        modeCategory: { type: Type.STRING },
        selectedMode: { type: Type.STRING },
        outboundSummary: { type: Type.STRING },
        localTransitTip: { type: Type.STRING },
        estimatedTransportCostINR: { type: Type.NUMBER },
        suggestedOptions: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              name: { type: Type.STRING },
              timing: { type: Type.STRING },
              details: { type: Type.STRING },
              estimatedCostINR: { type: Type.NUMBER },
            },
            required: ['name', 'timing', 'details', 'estimatedCostINR'],
          },
        },
      },
    },
    days: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          dayNumber: { type: Type.INTEGER },
          theme: { type: Type.STRING },
          day_total: { type: Type.NUMBER },
          activities: {
            type: Type.ARRAY,
            items: {
              type: Type.OBJECT,
              properties: {
                timeSlot: { type: Type.STRING },
                placeName: { type: Type.STRING },
                category: { type: Type.STRING },
                description: { type: Type.STRING },
                estimatedCostINR: { type: Type.NUMBER },
              },
              required: ['timeSlot', 'placeName', 'description', 'estimatedCostINR'],
            },
          },
        },
        required: ['dayNumber', 'theme', 'activities', 'day_total'],
      },
    },
  },
  required: ['tripTitle', 'budget_status', 'total_estimated_cost', 'totalEstimatedCostINR', 'cost_breakdown', 'days'],
};

const GEMINI_PLANNER_MODELS = [
  { model: 'gemini-3.1-flash-lite', extraConfig: { thinkingConfig: { thinkingBudget: 0 } } },
  { model: 'gemini-3.5-flash-lite', extraConfig: {} },
  { model: 'gemini-3.5-flash', extraConfig: { thinkingConfig: { thinkingBudget: 0 } } },
  { model: 'gemini-3.6-flash', extraConfig: { thinkingConfig: { thinkingBudget: 0 } } },
  { model: 'gemini-3.8-flash', extraConfig: { thinkingConfig: { thinkingBudget: 0 } } },
];

const CITY_COORDS = {
  'chennai international airport': [12.9941, 80.1709],
  'chennai airport': [12.9941, 80.1709],
  '(maa)': [12.9941, 80.1709],
  chennai: [13.0827, 80.2707],
  meenambakkam: [12.9941, 80.1709],
  kapaleeshwarar: [13.0334, 80.2699],
  mylapore: [13.0339, 80.2687],
  marina: [13.05, 80.2824],
  tambaram: [12.9249, 80.12],
  egmore: [13.0788, 80.2608],
  ooty: [11.4102, 76.695],
  nilgiris: [11.4102, 76.695],
  coonoor: [11.353, 76.7959],
  munnar: [10.0889, 77.0595],
  madurai: [9.9252, 78.1198],
  meenakshi: [9.9195, 78.1193],
  kodaikanal: [10.2381, 77.4892],
  rameswaram: [9.2876, 79.3129],
  ramanathapuram: [9.3639, 78.8395],
  dhanushkodi: [9.1764, 79.4144],
  kanyakumari: [8.0883, 77.5385],
  kanniyakumari: [8.0883, 77.5385],
  tiruchendur: [8.4966, 78.1278],
  thoothukudi: [8.7642, 78.1348],
  tuticorin: [8.7642, 78.1348],
  tirunelveli: [8.7139, 77.7567],
  coimbatore: [11.0168, 76.9558],
  adiyogi: [10.976, 76.736],
  pollachi: [10.658, 77.008],
  valparai: [10.3269, 76.951],
  thanjavur: [10.787, 79.1378],
  brihadeeswarar: [10.7826, 79.1314],
  trichy: [10.7905, 78.7047],
  tiruchirappalli: [10.7905, 78.7047],
  srirangam: [10.8624, 78.69],
  mahabalipuram: [12.6208, 80.1945],
  mamallapuram: [12.6208, 80.1945],
  chengalpattu: [12.6841, 79.9836],
  kanchipuram: [12.8342, 79.7036],
  kancheepuram: [12.8342, 79.7036],
  tiruvannamalai: [12.2319, 79.0668],
  thiruvannamalai: [12.2319, 79.0668],
  arunachaleswarar: [12.2319, 79.0668],
  annamalaiyar: [12.2319, 79.0668],
  ramana: [12.224, 79.0568],
  kumbakonam: [10.9602, 79.3845],
  chidambaram: [11.3992, 79.6936],
  pichavaram: [11.4226, 79.7748],
  velankanni: [10.6819, 79.8437],
  nagapattinam: [10.7672, 79.8449],
  courtallam: [8.9324, 77.2747],
  tenkasi: [8.9585, 77.3156],
  chettinad: [10.066, 78.78],
  karaikudi: [10.066, 78.78],
  sivaganga: [9.8433, 78.4809],
  hogenakkal: [12.1182, 77.7779],
  dharmapuri: [12.1211, 78.1582],
  pondicherry: [11.9416, 79.8083],
  puducherry: [11.9416, 79.8083],
  yercaud: [11.7753, 78.2093],
  salem: [11.6643, 78.146],
  erode: [11.341, 77.7172],
  tiruppur: [11.1085, 77.3411],
  theni: [10.0104, 77.4768],
  dindigul: [10.3624, 77.9695],
  vellore: [12.9165, 79.1325],
  yelagiri: [12.5856, 78.6341],
  krishnagiri: [12.5186, 78.2137],
  karur: [10.9601, 78.0766],
  namakkal: [11.2189, 78.1674],
  pudukkottai: [10.3797, 78.8208],
  ariyalur: [11.14, 79.0786],
  viluppuram: [11.9401, 79.4861],
  gingee: [12.253, 79.417],
  cuddalore: [11.748, 79.7714],
  tiruvallur: [13.1438, 79.9089],
  tiruvarur: [10.7725, 79.6368],
  virudhunagar: [9.568, 77.9624],
  goa: [15.2993, 74.124],
  coorg: [12.3375, 75.8069],
  bengaluru: [12.9716, 77.5946],
  bangalore: [12.9716, 77.5946],
  kochi: [9.9312, 76.2673],
  trivandrum: [8.5241, 76.9366],
  jaipur: [26.9124, 75.7873],
  ladakh: [34.1526, 77.5771],
  leh: [34.1526, 77.5771],
  varanasi: [25.3176, 82.9739],
  mumbai: [19.076, 72.8777],
  delhi: [28.6139, 77.209],
  hyderabad: [17.385, 78.4867],
  kolkata: [22.5726, 88.3639],
  manali: [32.2432, 77.1892],
  shimla: [31.1048, 77.1734],
  srinagar: [34.0837, 74.7973],
  kashmir: [34.0837, 74.7973],
  andaman: [11.6234, 92.7265],
  udaipur: [24.5854, 73.7125],
  mysore: [12.2958, 76.6394],
  mysuru: [12.2958, 76.6394],
  alleppey: [9.4981, 76.3388],
  alappuzha: [9.4981, 76.3388],
  wayanad: [11.6854, 76.132],
  hampi: [15.335, 76.46],
  tirupati: [13.6288, 79.4192],
  tirupathi: [13.6288, 79.4192],
  pondy: [11.9416, 79.8083],
  auroville: [12.007, 79.8104],
  kovai: [11.0168, 76.9558],
  tanjore: [10.787, 79.1378],
  udhagamandalam: [11.4102, 76.695],
  mettupalayam: [11.299, 76.935],
  palani: [10.4494, 77.521],
  nagercoil: [8.1833, 77.4119],
  chikmagalur: [13.3161, 75.772],
  madikeri: [12.4244, 75.7382],
  gokarna: [14.5479, 74.3188],
  varkala: [8.7379, 76.7163],
  kovalam: [8.4004, 76.9787],
  thekkady: [9.6031, 77.1615],
  kumarakom: [9.6175, 76.4301],
  vagamon: [9.6862, 76.9052],
  kozhikode: [11.2588, 75.7804],
  thiruvananthapuram: [8.5241, 76.9366],
  mangalore: [12.9141, 74.856],
  udupi: [13.3409, 74.7421],
  pune: [18.5204, 73.8567],
  lonavala: [18.7557, 73.4091],
  mahabaleshwar: [17.9307, 73.6477],
  agra: [27.1767, 78.0081],
  rishikesh: [30.0869, 78.2676],
  haridwar: [29.9457, 78.1642],
  amritsar: [31.634, 74.8723],
  darjeeling: [27.041, 88.2663],
  gangtok: [27.3314, 88.6138],
  shillong: [25.5788, 91.8933],
  nainital: [29.3919, 79.4542],
  mussoorie: [30.4598, 78.0644],
  jodhpur: [26.2389, 73.0243],
  jaisalmer: [26.9157, 70.9083],
  pushkar: [26.4899, 74.5511],
  visakhapatnam: [17.6868, 83.2185],
  araku: [18.3273, 82.8775],
  kolli: [11.248, 78.3387],
  jawadhu: [12.58, 78.85],
  topslip: [10.465, 76.842],
  athirappilly: [10.285, 76.5698],
};

const DIRECT_AIRPORT_CITIES = {
  chennai: { code: 'MAA', name: 'Chennai International Airport (MAA)' },
  meenambakkam: { code: 'MAA', name: 'Chennai International Airport (MAA)' },
  coimbatore: { code: 'CJB', name: 'Coimbatore International Airport (CJB)' },
  madurai: { code: 'IXM', name: 'Madurai International Airport (IXM)' },
  trichy: { code: 'TRZ', name: 'Tiruchirappalli International Airport (TRZ)' },
  tiruchirappalli: { code: 'TRZ', name: 'Tiruchirappalli International Airport (TRZ)' },
  tuticorin: { code: 'TCR', name: 'Tuticorin / Thoothukudi Airport (TCR)' },
  thoothukudi: { code: 'TCR', name: 'Tuticorin / Thoothukudi Airport (TCR)' },
  salem: { code: 'SXV', name: 'Salem Airport (SXV)' },
  pondicherry: { code: 'PNY', name: 'Puducherry Airport (PNY)' },
  puducherry: { code: 'PNY', name: 'Puducherry Airport (PNY)' },
  bengaluru: { code: 'BLR', name: 'Kempegowda International Airport (BLR)' },
  bangalore: { code: 'BLR', name: 'Kempegowda International Airport (BLR)' },
  kochi: { code: 'COK', name: 'Cochin International Airport (COK)' },
  trivandrum: { code: 'TRV', name: 'Thiruvananthapuram Intl Airport (TRV)' },
  mumbai: { code: 'BOM', name: 'Chhatrapati Shivaji Maharaj Intl (BOM)' },
  delhi: { code: 'DEL', name: 'Indira Gandhi International (DEL)' },
  hyderabad: { code: 'HYD', name: 'Rajiv Gandhi International (HYD)' },
  goa: { code: 'GOX', name: 'Goa Mopa / Dabolim Airport (GOX)' },
};

const NEAREST_AIRPORT_HINT = {
  tiruvannamalai: 'Chennai Airport (MAA ~185 km)',
  thiruvannamalai: 'Chennai Airport (MAA ~185 km)',
  ooty: 'Coimbatore Airport (CJB ~88 km)',
  kodaikanal: 'Madurai Airport (IXM ~135 km)',
  rameswaram: 'Madurai Airport (IXM ~175 km)',
  kanyakumari: 'Thiruvananthapuram Airport (TRV ~90 km)',
  thanjavur: 'Trichy Airport (TRZ ~58 km)',
  mahabalipuram: 'Chennai Airport (MAA ~55 km)',
  kanchipuram: 'Chennai Airport (MAA ~65 km)',
  vellore: 'Chennai Airport (MAA ~130 km)',
  tiruchendur: 'Tuticorin Airport (TCR ~38 km)',
  tirunelveli: 'Tuticorin Airport (TCR ~42 km)',
  kumbakonam: 'Trichy Airport (TRZ ~95 km)',
  chidambaram: 'Puducherry Airport (PNY ~65 km)',
  yercaud: 'Salem Airport (SXV ~48 km)',
  courtallam: 'Tuticorin / Madurai Airport (~105–155 km)',
  chettinad: 'Madurai / Trichy Airport (~85–90 km)',
  hogenakkal: 'Salem / Bengaluru Airport (~95–135 km)',
  velankanni: 'Trichy Airport (TRZ ~150 km)',
};

const NO_DIRECT_RAIL_HUBS = {
  kodaikanal: 'Kodai Road Station (KQN, ~45 km)',
  yercaud: 'Salem Junction (SA, ~32 km)',
  hogenakkal: 'Dharmapuri Station (DPJ, ~46 km)',
  valparai: 'Pollachi Junction (POY, ~65 km)',
  yelagiri: 'Jolarpettai Junction (JTJ, ~21 km)',
  mahabalipuram: 'Chengalpattu Junction (CGL, ~29 km)',
  courtallam: 'Tenkasi Junction (TSI, ~6 km)',
  munnar: 'Aluva / Ernakulam Junction (~110 km)',
};

function findAirportInfo(name) {
  const key = String(name || '').toLowerCase();
  for (const [k, info] of Object.entries(DIRECT_AIRPORT_CITIES)) {
    if (key.includes(k)) return { hasAirport: true, cityKey: k, ...info };
  }
  for (const [k, hint] of Object.entries(NEAREST_AIRPORT_HINT)) {
    if (key.includes(k)) return { hasAirport: false, cityKey: k, nearestHint: hint };
  }
  return { hasAirport: false, cityKey: key.split(',')[0].trim() || name, nearestHint: 'nearest regional airport' };
}

function validateTransportMode(origin, destination, mode = 'bus', distanceKm = 100) {
  const m = String(mode || 'bus').toLowerCase();
  const recommendedModes = distanceKm < 25 ? ['cab', 'bike'] : ['train', 'bus', 'cab'];

  if (m === 'flight') {
    const oAir = findAirportInfo(origin);
    const dAir = findAirportInfo(destination);
    if (distanceKm < 110 || (oAir.hasAirport && dAir.hasAirport && oAir.code === dAir.code)) {
      const recText = distanceKm < 25 ? 'Cab/Car or Bike Taxi' : 'Train, Bus, or Cab/Car';
      return {
        available: false,
        reason: `Flights are not available for this ${distanceKm} km ${distanceKm < 25 ? 'intra-city' : 'short-distance'} route (${origin.split(',')[0]} → ${destination.split(',')[0]}). Please choose ${recText} instead.`,
        recommendedModes,
      };
    }
    if (!oAir.hasAirport || !dAir.hasAirport) {
      const missing = !oAir.hasAirport
        ? `${origin.split(',')[0]} does not have an airport (nearest: ${oAir.nearestHint})`
        : `${destination.split(',')[0]} does not have an airport (nearest: ${dAir.nearestHint})`;
      return {
        available: false,
        reason: `Flights are not available for ${origin.split(',')[0]} → ${destination.split(',')[0]}: ${missing}. Please choose Train, Bus, or Cab/Car instead.`,
        recommendedModes,
      };
    }
    return { available: true, originAirport: oAir, destAirport: dAir, recommendedModes: ['flight', 'train', 'bus', 'cab'] };
  }

  if (m === 'train') {
    if (distanceKm < 18) {
      return {
        available: false,
        reason: `Short intra-city trip (~${distanceKm} km): Intercity express trains are not needed. Use Local Cab, Bike Taxi, or Metro/Suburban instead.`,
        recommendedModes: ['cab', 'bike'],
      };
    }
    const ol = String(origin || '').toLowerCase();
    const dl = String(destination || '').toLowerCase();
    for (const [k, nearest] of Object.entries(NO_DIRECT_RAIL_HUBS)) {
      if (ol.includes(k) || dl.includes(k)) {
        return {
          available: false,
          reason: `No direct railway station inside ${k.charAt(0).toUpperCase() + k.slice(1)} (nearest railhead: ${nearest}). Recommended: Bus or Cab/Car.`,
          recommendedModes: ['bus', 'cab'],
        };
      }
    }
    return { available: true, recommendedModes: ['train', 'bus', 'cab'] };
  }

  if (m === 'bus' && distanceKm < 16) {
    return {
      available: false,
      reason: `Short intra-city route (~${distanceKm} km): Intercity SETC highway buses are not required. Recommended: Local Cab, Bike Taxi, or City Bus/Metro.`,
      recommendedModes: ['cab', 'bike'],
    };
  }

  return { available: true, recommendedModes };
}

const CITY_CANONICAL_ALIASES = {
  pondy: 'pondicherry',
  puducherry: 'pondicherry',
  auroville: 'pondicherry',
  bangalore: 'bengaluru',
  mamallapuram: 'mahabalipuram',
  kanniyakumari: 'kanyakumari',
  leh: 'ladakh',
  srinagar: 'kashmir',
  udhagamandalam: 'ooty',
  nilgiris: 'ooty',
  kovai: 'coimbatore',
  tanjore: 'thanjavur',
  tiruchirappalli: 'trichy',
  thiruvannamalai: 'tiruvannamalai',
  kancheepuram: 'kanchipuram',
  tirupathi: 'tirupati',
  madikeri: 'coorg',
  alappuzha: 'alleppey',
  mysuru: 'mysore',
  tuticorin: 'thoothukudi',
  thiruvananthapuram: 'trivandrum',
  meenambakkam: 'chennai',
  tambaram: 'chennai',
  egmore: 'chennai',
  marina: 'chennai',
  mylapore: 'chennai',
  kapaleeshwarar: 'chennai',
  'chennai airport': 'chennai',
  'chennai international airport': 'chennai',
  '(maa)': 'chennai',
};

const KNOWN_ROAD_KM = {
  'chennai|ooty': 555,
  'chennai|kodaikanal': 528,
  'chennai|munnar': 585,
  'chennai|madurai': 462,
  'chennai|kanyakumari': 705,
  'chennai|rameswaram': 558,
  'chennai|tiruchendur': 625,
  'chennai|mahabalipuram': 58,
  'chennai|pondicherry': 155,
  'chennai|tiruvannamalai': 194,
  'chennai|thanjavur': 345,
  'chennai|trichy': 332,
  'chennai|coimbatore': 505,
  'chennai|yercaud': 365,
  'chennai|yelagiri': 230,
  'chennai|valparai': 590,
  'chennai|hogenakkal': 335,
  'chennai|kumbakonam': 295,
  'chennai|chidambaram': 235,
  'chennai|velankanni': 340,
  'chennai|kanchipuram': 75,
  'chennai|vellore': 138,
  'chennai|tirupati': 135,
  'chennai|bengaluru': 346,
  'chennai|mysore': 482,
  'chennai|coorg': 595,
  'chennai|wayanad': 615,
  'chennai|kochi': 690,
  'chennai|alleppey': 735,
  'chennai|goa': 910,
  'chennai|hyderabad': 625,
  'chennai|hampi': 660,
  'chennai|chikmagalur': 585,
  'chennai|jaipur': 2100,
  'chennai|delhi': 2180,
  'chennai|mumbai': 1335,
  'chennai|manali': 2660,
  'chennai|ladakh': 3060,
  'chennai|varanasi': 1890,
  'chennai|courtallam': 605,
  'chennai|chettinad': 405,
  'coimbatore|ooty': 86,
  'coimbatore|coonoor': 70,
  'coimbatore|munnar': 156,
  'coimbatore|valparai': 105,
  'coimbatore|kodaikanal': 174,
  'coimbatore|yercaud': 195,
  'coimbatore|bengaluru': 365,
  'coimbatore|kochi': 190,
  'coimbatore|madurai': 212,
  'madurai|kodaikanal': 117,
  'madurai|rameswaram': 173,
  'madurai|kanyakumari': 245,
  'madurai|munnar': 155,
  'madurai|courtallam': 158,
  'madurai|tiruchendur': 172,
  'madurai|trichy': 135,
  'bengaluru|ooty': 275,
  'bengaluru|coorg': 265,
  'bengaluru|mysore': 145,
  'bengaluru|chikmagalur': 245,
  'bengaluru|munnar': 475,
  'bengaluru|kodaikanal': 465,
  'bengaluru|goa': 560,
  'bengaluru|hampi': 340,
  'bengaluru|pondicherry': 310,
  'bengaluru|wayanad': 280,
  'bengaluru|yercaud': 220,
  'trichy|thanjavur': 58,
  'trichy|kumbakonam': 95,
  'trichy|velankanni': 150,
  'kochi|munnar': 130,
  'kochi|alleppey': 55,
  'kochi|thekkady': 155,
  'kochi|wayanad': 250,
};

const SORTED_CITY_COORDS = Object.entries(CITY_COORDS).sort((a, b) => b[0].length - a[0].length);

function findCityEntry(name) {
  const key = String(name || '').toLowerCase();
  for (const [k, coords] of SORTED_CITY_COORDS) {
    if (key.includes(k)) {
      const canonical = CITY_CANONICAL_ALIASES[k] || k;
      return { key: canonical, coords };
    }
  }
  return null;
}

function estimateOneWayKm(origin, destination, originCoords = null, destCoords = null) {
  const toRad = (deg) => (deg * Math.PI) / 180;
  const distBetween = (a, b, isHill = false) => {
    if (Math.abs(a[0] - b[0]) < 0.0005 && Math.abs(a[1] - b[1]) < 0.0005) return 2;
    const dLat = toRad(b[0] - a[0]);
    const dLon = toRad(b[1] - a[1]);
    const h =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(toRad(a[0])) * Math.cos(toRad(b[0])) * Math.sin(dLon / 2) ** 2;
    const straightKm = 6371 * 2 * Math.atan2(Math.sqrt(h), Math.sqrt(1 - h));
    const factor = straightKm < 25 ? 1.22 : straightKm < 150 ? 1.25 : 1.18;
    const ghatExtra = isHill && straightKm < 180 ? 18 : 0;
    return Math.max(1, Math.round(straightKm * factor + ghatExtra));
  };

  if (originCoords?.lat && originCoords?.lng && destCoords?.lat && destCoords?.lng) {
    return distBetween([Number(originCoords.lat), Number(originCoords.lng)], [Number(destCoords.lat), Number(destCoords.lng)]);
  }
  const eA = findCityEntry(origin);
  const eB = findCityEntry(destination);
  if (eA && eB) {
    if (eA.key === eB.key) return 15;
    const pair1 = `${eA.key}|${eB.key}`;
    const pair2 = `${eB.key}|${eA.key}`;
    if (KNOWN_ROAD_KM[pair1]) return KNOWN_ROAD_KM[pair1];
    if (KNOWN_ROAD_KM[pair2]) return KNOWN_ROAD_KM[pair2];
    const hillRegex = /ooty|coonoor|kodaikanal|munnar|valparai|yercaud|yelagiri|kolli|wayanad|coorg|chikmagalur/;
    return distBetween(eA.coords, eB.coords, hillRegex.test(eA.key) || hillRegex.test(eB.key));
  }
  const normA = String(origin || '').toLowerCase().split(',')[0].trim();
  const normB = String(destination || '').toLowerCase().split(',')[0].trim();
  if (normA && normB && normA === normB) return 15;
  return 160;
}

function resolveDaysCount(payload = {}) {
  const raw = Array.isArray(payload.days)
    ? payload.days.length
    : Number(payload.days ?? payload.durationDays ?? 3);
  return Math.max(1, Math.min(14, Number.isFinite(raw) && raw > 0 ? Math.round(raw) : 3));
}

function resolveTransportModePair(payload = {}) {
  const tm = String(payload.transportMode || payload.recommendedTransportPlan?.selectedMode || '').toLowerCase();
  const hasCat = Boolean(payload.transportCategory);
  let transportCategory = String(payload.transportCategory || 'public').toLowerCase();
  if (!hasCat && tm) {
    transportCategory = /bus|train|flight|rail|air/.test(tm) ? 'public' : 'individual';
  }
  const defaultSub = transportCategory === 'public' ? 'bus' : 'cab';
  const subMode = String(payload.transportSubMode || (tm || defaultSub)).toLowerCase();
  const isRental = transportCategory === 'individual' && (subMode === 'rental_bike' || subMode === 'rental_car');
  const isOwnVehicle =
    transportCategory === 'individual' &&
    (subMode === 'private_car' || subMode === 'bike' || subMode === 'rental_bike' || subMode === 'rental_car');
  return { transportCategory, subMode, isOwnVehicle, isRental };
}

function calcOwnVehicleFuelCost(payload = {}) {
  const origin = String(payload.startLocation || payload.origin || payload.from || 'Chennai').trim();
  const destination = String(payload.destination || payload.to || 'Ooty').trim();
  const days = resolveDaysCount(payload);
  const subMode = String(payload.transportSubMode || 'private_car').toLowerCase();
  const isBike = subMode === 'bike' || subMode === 'rental_bike';
  const isRental = subMode === 'rental_bike' || subMode === 'rental_car';
  const sameCity = origin.toLowerCase().split(',')[0].trim() === destination.toLowerCase().split(',')[0].trim();
  const oneWayKm = sameCity ? 15 : estimateOneWayKm(origin, destination);
  const localKm = days * 30;
  const totalKm = oneWayKm * 2 + localKm;
  const mileage = Math.max(1, Number(payload.vehicleMileage) || (isBike ? 42 : 16));
  const fuelPrice = Math.max(1, Number(payload.fuelPricePerLiter) || 102.5);
  const liters = Math.round((totalKm / mileage) * 10) / 10;
  const fuelCost = Math.round((totalKm / mileage) * fuelPrice);
  const rentalRatePerDay = isRental
    ? Math.max(0, Number(payload.rentalRatePerDay) || (subMode === 'rental_bike' ? 650 : 2200))
    : 0;
  const rentalCost = days * rentalRatePerDay;
  const tollCost = isBike ? 0 : Math.round(((oneWayKm * 2) / 100) * 120);
  const parkingCost = days * (isBike ? 50 : 150);
  return {
    oneWayKm,
    localKm,
    totalKm,
    mileage,
    fuelPrice,
    liters,
    fuelCost,
    isBike,
    isRental,
    rentalRatePerDay,
    rentalCost,
    tollCost,
    parkingCost,
    totalTransportCost: fuelCost + rentalCost + tollCost + parkingCost,
  };
}

function estimateMinimumTripBudget(payload = {}) {
  const destination = String(payload.destination || payload.to || 'Ooty').trim();
  const origin = String(payload.startLocation || payload.origin || payload.from || 'Chennai').trim();
  const days = resolveDaysCount(payload);
  const travelers = Math.max(1, Number(payload.travelers || payload.people || 2) || 2);
  const nights = Math.max(0, days - 1);
  const rooms = travelers <= 3 ? 1 : Math.ceil(travelers / 2);
  const includeStays = payload.includeStays !== false;
  const includeRestaurants = payload.includeRestaurants !== false;
  const { transportCategory, subMode, isOwnVehicle } = resolveTransportModePair(payload);

  const sameCity = origin.toLowerCase().split(',')[0].trim() === destination.toLowerCase().split(',')[0].trim();
  const oneWayKm = sameCity ? 15 : estimateOneWayKm(origin, destination);
  const dl = destination.toLowerCase();
  const placeTier = /ladakh|leh|andaman|lakshadweep|spiti|kashmir|gulmarg|srinagar|darjeeling|gangtok/i.test(dl)
    ? 'remote'
    : /ooty|nilgiri|munnar|kodaikanal|coorg|goa|manali|shimla|mumbai|delhi|jaipur|udaipur|valparai|yercaud/i.test(dl)
      ? 'hill_resort'
      : 'standard';

  let minTransport = 0;
  if (isOwnVehicle) {
    minTransport = calcOwnVehicleFuelCost(payload).totalTransportCost;
  } else if (transportCategory === 'public') {
    if (subMode === 'flight') {
      minTransport = oneWayKm < 110 ? Math.max(150, Math.round(oneWayKm * 2)) * travelers : Math.max(4800, Math.round(oneWayKm * 3.8) * 2) * travelers;
    } else if (subMode === 'train') {
      minTransport = Math.max(100, Math.round(oneWayKm * 0.42)) * 2 * travelers;
    } else {
      minTransport = Math.max(100, Math.round(oneWayKm * 0.78)) * 2 * travelers;
    }
  } else {
    const ratePerKm = subMode === 'tempo' ? 24 : subMode === 'suv' ? 17 : 13;
    minTransport = Math.round(Math.max(oneWayKm * 2, 80 * days) * ratePerKm);
  }

  const minStayPerNight = nights <= 0 || !includeStays ? 0 : placeTier === 'remote' ? 1100 : placeTier === 'hill_resort' ? 800 : 600;
  const minAccommodation = nights * rooms * minStayPerNight;
  const minFood = !includeRestaurants ? 0 : days * travelers * (placeTier === 'remote' ? 300 : 220);
  const minActivities = days * travelers * (placeTier === 'remote' ? 100 : 40);
  const minLocalCommute = transportCategory === 'individual' ? days * 100 : days * Math.max(80, travelers * 60);
  const minTotal = minTransport + minAccommodation + minFood + minActivities + minLocalCommute;

  return {
    origin,
    destination,
    oneWayKm,
    days,
    nights,
    rooms,
    travelers,
    placeTier,
    transportCategory,
    subMode,
    isOwnVehicle,
    minStayPerNight,
    minTransport,
    minAccommodation,
    minFood,
    minActivities,
    minLocalCommute,
    minTotal,
  };
}

function buildDurationAdvice(origin = 'Chennai', destination = 'Ooty', oneWayKm = 120, days = 3) {
  const estDriveHrs = Math.max(1, Math.round((oneWayKm / 55) * 10) / 10);
  const idealRange = oneWayKm <= 120 ? '1–2 Days' : oneWayKm <= 320 ? '2–3 Days' : oneWayKm <= 750 ? '3–4 Days' : '5–7 Days';
  const minComfortDays = oneWayKm <= 120 ? 1 : oneWayKm <= 320 ? 2 : oneWayKm <= 750 ? 3 : 5;
  const isShortForDistance = days < minComfortDays;
  const feasibility_verdict = isShortForDistance
    ? `${days} day(s) is tight for ${origin} → ${destination} (~${oneWayKm} km, ~${estDriveHrs} hrs each way). ${idealRange} is comfortably possible.`
    : `${days} day(s) is a great, realistic fit for ${origin} → ${destination} (~${oneWayKm} km one-way).`;
  const how_much_you_can_cover =
    days === 1
      ? isShortForDistance
        ? `With 1 day and ~${estDriveHrs * 2} hrs total travel, you can only fit 2–3 key spots near ${destination} central area (best via overnight arrival).`
        : `In 1 day you can comfortably cover 4–5 main landmarks, a local meal stop, and an evening viewpoint in ${destination}.`
      : days === 2
        ? isShortForDistance
          ? `In 2 days you can cover 4–5 signature attractions in ${destination} at a brisk pace (ideally taking an overnight bus/train on Night 0).`
          : `In 2 days you can enjoy 6–8 highlights across ${destination}, relaxed local dining, and hidden gems without rushing.`
        : `In ${days} days you can cover major attractions, nearby day-excursions, local food trails, and relaxed downtime in ${destination}.`;
  const best_trip_suggestion = isShortForDistance
    ? `Best Trip Suggestion: Plan for ${idealRange} (or take an overnight bus/train the night before Day 1) so you spend more time exploring ${destination} instead of in transit.`
    : `Best Trip Suggestion: Start early from ${origin}, group nearby ${destination} zones per day, and keep evenings free for local food & sunset views.`;
  return {
    feasibility_verdict,
    recommended_days_range: idealRange,
    how_much_you_can_cover,
    best_trip_suggestion,
  };
}

function buildRealisticPrompt(payload = {}) {
  const destination = String(payload.destination || payload.to || 'Ooty').trim();
  const origin = String(payload.startLocation || payload.origin || payload.from || 'Chennai').trim();
  const days = resolveDaysCount(payload);
  const budget = Math.max(100, Number(payload.budget || payload.budgetINR || payload.targetBudgetINR || 15000));
  const travelers = Math.max(1, Number(payload.travelers || payload.people || 2));
  const travelStyle = String(payload.travelStyle || 'Balanced');
  const interests = String(payload.interests || '').trim() || 'top attractions, local food, scenic views';
  const { transportCategory, subMode: transportSubMode, isOwnVehicle } = resolveTransportModePair(payload);
  const travelDate = String(payload.travelDate || '');
  const nights = Math.max(0, days - 1);
  const sameCity = origin.toLowerCase().split(',')[0].trim() === destination.toLowerCase().split(',')[0].trim();
  const oneWayKm = sameCity ? 15 : estimateOneWayKm(origin, destination);
  const includeRestaurants = payload.includeRestaurants !== false;
  const includeStays = payload.includeStays !== false;
  const includeGuides = payload.includeGuides !== false;
  const includeFacilities = payload.includeFacilities !== false;
  const selectedFacilities = Array.isArray(payload.selectedFacilities) && payload.selectedFacilities.length > 0
    ? payload.selectedFacilities
    : ['Cab & Bike Taxi', 'Verified Hotels & Stays', 'Verified Restaurants & Dining', 'Govt. Certified Local Guides', 'Downloaded Offline Google Maps', '24/7 AI Companion & Support'];
  const ownFuel = isOwnVehicle ? calcOwnVehicleFuelCost(payload) : null;
  const ownVehicleRule = ownFuel
    ? `\n- ${ownFuel.isRental ? 'SELF-DRIVE RENTAL + MILEAGE FUEL' : 'OWN VEHICLE MILEAGE FUEL'} CALCULATION REQUIRED: Using ${payload.ownVehicleModel || transportSubMode} (${ownFuel.mileage} km/L) at ₹${ownFuel.fuelPrice}/L over ~${ownFuel.totalKm} km (${ownFuel.oneWayKm} km × 2 + ${ownFuel.localKm} km local): Fuel Cost ₹${ownFuel.fuelCost} (${ownFuel.liters}L)${ownFuel.isRental ? ` + Vehicle Rental (${days}d × ₹${ownFuel.rentalRatePerDay}/day) ₹${ownFuel.rentalCost}` : ''} + Tolls ₹${ownFuel.tollCost} + Parking ₹${ownFuel.parkingCost} = Total Transport ₹${ownFuel.totalTransportCost}. Use ₹${ownFuel.totalTransportCost} in recommendedTransportPlan.estimatedTransportCostINR and cost_breakdown.transport.`
    : '';
  const restaurantRule = includeRestaurants
    ? `- Populate "recommendedRestaurants" with 2 to 4 realistic local dining options near ${destination}${payload.restaurantPreference ? ` matching "${payload.restaurantPreference}"` : ''} suited to the ₹${budget} budget.`
    : '- Return an empty array [] for "recommendedRestaurants".';
  const stayRule = includeStays
    ? `- Populate "recommendedStays" with realistic hotel/homestay/lodge per-night tariffs in INR in ${destination}${payload.stayPreference ? ` matching "${payload.stayPreference}"` : ''} suited to the ₹${budget} budget (budget lodge/hostel/dorm if budget is modest, mid-range/resort if budget allows).`
    : '- Return an empty array [] for "recommendedStays".';
  const guideRule = includeGuides
    ? `- Populate "recommendedGuides" with 0 to 2 local guide options for ${destination}${payload.guidePreference ? ` matching "${payload.guidePreference}"` : ''} (if budget is modest/tight, use 0 fee self-guided option or omit paid guides so essential travel & stay fit the budget).`
    : '- Return an empty array [] for "recommendedGuides".';
  const facilityRule = includeFacilities
    ? `- Populate "recommendedFacilities" with helpful TripNest services from (${selectedFacilities.join(', ')}) and realistic INR costs (keep 0 for free services like Offline Maps / 24x7 Support or tight budgets).`
    : '- Return an empty array [] for "recommendedFacilities".';

  return `Create a realistic, geographically sensible ${days}-day travel itinerary for "${destination}" starting from "${origin}"${travelDate ? ` departing on ${travelDate}` : ''} for ${travelers} traveler(s).
Route Distance: ~${oneWayKm} km one-way (~${oneWayKm * 2} km round trip).
Duration: ${days} day(s), ${nights} night(s).
Target User Budget (user_budget): ₹${budget} INR.
Travel style: ${travelStyle}.
Transport: ${transportCategory} (${transportSubMode}).
Focus on: ${interests}.${ownVehicleRule}

Guidelines:
- Group nearby attractions together in each day so travel time makes sense.
- Include realistic time slots, real places/neighborhoods in ${destination}, helpful 1-2 sentence descriptions, category ("Sightseeing", "Food", "Transit", "Hidden Gem", or "Leisure"), and realistic estimatedCostINR for the group.
- Set each day's "day_total" to the exact sum of its activities' estimatedCostINR.
- Populate "recommendedTransportPlan" with realistic round-trip intercity + local transit options and estimatedTransportCostINR.
${stayRule}
${restaurantRule}
${guideRule}
${facilityRule}
- GEMINI FULL BUDGET & REALITY PRICING RULES:
  1) Calculate ALL costs yourself using real-world Indian local rates for ${origin} → ${destination} (~${oneWayKm} km one-way, ${days} day(s), ${nights} night(s), ${travelers} traveler(s), mode: ${transportSubMode}).
  2) FIT THE USER BUDGET WHENEVER FEASIBLE: Choose realistic tier options (e.g. SETC/state bus or sleeper train, ₹500–₹900/night budget lodges/hostels/shared rooms, local mess/tiffin meals, and affordable/free sights) whenever needed so \`total_estimated_cost\` fits cleanly WITHIN ₹${budget} INR ("OPTIMAL" at 85%–100%, or "SURPLUS" if comfortably under 85% without padding prices).
  3) ONLY mark \`budget_status\` as "INSUFFICIENT" if ₹${budget} INR is genuinely impossible even at minimum real-world Indian market costs for this distance, destination, days, travelers, and transport mode — in that case set realistic minimum prices, exact \`shortfall\`, and explain clearly in \`budget_message\` why it falls short and how to cut costs.
  4) Ensure "cost_breakdown" sums EXACTLY to "total_estimated_cost" and "totalEstimatedCostINR".
- DURATION & BEST-TRIP ADVICE ("duration_advice" — REQUIRED for ALL destinations, especially 1-day or 2-day trips):
  Always populate "duration_advice" tailored to ${origin} → ${destination} (~${oneWayKm} km one-way) for the selected ${days} day(s):
  - "feasibility_verdict": Clearly state if ${days} day(s) is possible/comfortable or tight for ~${oneWayKm} km travel, and how many days makes it comfortably possible.
  - "recommended_days_range": Ideal duration range for ${destination} from ${origin} (e.g. "1 Day", "2–3 Days", "3–4 Days").
  - "how_much_you_can_cover": Explain clearly how many and which main places/areas in ${destination} can realistically be covered in ${days} day(s).
  - "best_trip_suggestion": Practical advice on making this trip the best possible (e.g., overnight travel timing, ideal days to pick, or best spots order).`;
}

function validateAndReconcilePlanBudget(plan = {}, targetBudgetINR = 0, options = {}) {
  const mergedPayload = { ...plan, ...options };
  const origin = String(mergedPayload.startLocation || mergedPayload.origin || mergedPayload.from || 'Chennai').trim();
  const destination = String(mergedPayload.destination || mergedPayload.to || 'Ooty').trim();
  const daysCount = resolveDaysCount(mergedPayload);
  const sameCity = origin.toLowerCase().split(',')[0].trim() === destination.toLowerCase().split(',')[0].trim();
  const oneWayKm = sameCity ? 15 : estimateOneWayKm(origin, destination);
  const userBudget = Math.max(
    0,
    Math.round(Number(targetBudgetINR || plan.user_budget || plan.targetBudgetINR || plan.budgetINR || 0))
  );
  const travelers = Math.max(1, Number(mergedPayload.travelers || mergedPayload.people || 2) || 2);
  const { isOwnVehicle } = resolveTransportModePair(mergedPayload);
  const ownFuel = isOwnVehicle ? calcOwnVehicleFuelCost(mergedPayload) : null;
  const includeStays = options.includeStays !== false && plan.includeStays !== false;
  const includeRestaurants = options.includeRestaurants !== false && plan.includeRestaurants !== false;
  const includeGuides = options.includeGuides !== false && plan.includeGuides !== false;
  const includeFacilities = options.includeFacilities !== false && plan.includeFacilities !== false;

  const rawDays = Array.isArray(plan.days) ? plan.days : [];
  const normalizedDays = rawDays.map((d, idx) => {
    const acts = (Array.isArray(d.activities) ? d.activities : []).map((a) => ({
      ...a,
      estimatedCostINR: Math.max(0, Math.round(Number(a.estimatedCostINR ?? a.estimated_cost ?? 0))),
    }));
    const dayTotal = acts.reduce((sum, a) => sum + a.estimatedCostINR, 0);
    return {
      ...d,
      dayNumber: d.dayNumber || d.day || idx + 1,
      day: d.day || d.dayNumber || idx + 1,
      activities: acts,
      day_total: dayTotal,
      dayTotalINR: dayTotal,
    };
  });

  const daysTotalSum = normalizedDays.reduce((sum, d) => sum + d.day_total, 0);
  const foodFromDays = normalizedDays.reduce(
    (sum, d) =>
      sum +
      d.activities.reduce(
        (s2, a) => (/food|dining|meal|lunch|dinner|breakfast/i.test(String(a.category || '')) ? s2 + a.estimatedCostINR : s2),
        0
      ),
    0
  );
  const rawCb = plan.cost_breakdown || {};
  let transportVal = Math.max(
    0,
    Math.round(Number(rawCb.transport ?? plan.recommendedTransportPlan?.estimatedTransportCostINR ?? 0))
  );
  if (ownFuel) transportVal = ownFuel.totalTransportCost;

  const localTransitFromDays = normalizedDays.reduce(
    (sum, d) =>
      sum +
      d.activities.reduce((s2, a) => {
        if (!/transit|commute|transport/i.test(String(a.category || ''))) return s2;
        if (transportVal > 0 && Math.abs(a.estimatedCostINR - transportVal) <= Math.max(50, transportVal * 0.1)) return s2;
        return s2 + a.estimatedCostINR;
      }, 0),
    0
  );
  const sightseeingFromDays = normalizedDays.reduce(
    (sum, d) =>
      sum +
      d.activities.reduce((s2, a) => {
        const cat = String(a.category || '');
        if (/food|dining|meal|lunch|dinner|breakfast|transit|commute|transport/i.test(cat)) return s2;
        return s2 + a.estimatedCostINR;
      }, 0),
    0
  );

  const nights = Math.max(0, normalizedDays.length - 1);
  const rooms = travelers <= 3 ? 1 : Math.ceil(travelers / 2);
  const stayPricePerNight = Number(plan.recommendedStays?.[0]?.pricePerNightINR || 0);
  const derivedStayCost = nights > 0 && includeStays && stayPricePerNight > 0 ? nights * rooms * stayPricePerNight : 0;
  const accommodationVal =
    !includeStays || nights <= 0
      ? 0
      : rawCb.accommodation !== undefined
        ? Math.max(0, Math.round(Number(rawCb.accommodation)))
        : derivedStayCost;

  const foodVal = !includeRestaurants
    ? 0
    : rawCb.food !== undefined
      ? Math.max(0, Math.round(Number(rawCb.food)))
      : foodFromDays;

  const guideFee = includeGuides ? Math.max(0, Math.round(Number(plan.recommendedGuides?.[0]?.estimatedFeeINR || 0))) : 0;
  const facilityFee = includeFacilities && Array.isArray(plan.recommendedFacilities)
    ? plan.recommendedFacilities.reduce((s, f) => s + Math.max(0, Math.round(Number(f.estimatedCostINR || 0))), 0)
    : 0;
  let activitiesVal =
    rawCb.activities_and_entry !== undefined
      ? Math.max(0, Math.round(Number(rawCb.activities_and_entry)))
      : sightseeingFromDays + guideFee + facilityFee;
  const localMiscVal =
    rawCb.local_commute_and_misc !== undefined
      ? Math.max(0, Math.round(Number(rawCb.local_commute_and_misc)))
      : localTransitFromDays;

  if (daysTotalSum > 0 && transportVal + accommodationVal + foodVal + activitiesVal + localMiscVal === 0) {
    activitiesVal = daysTotalSum;
  }

  const cost_breakdown = {
    transport: transportVal,
    accommodation: accommodationVal,
    food: foodVal,
    activities_and_entry: activitiesVal,
    local_commute_and_misc: localMiscVal,
  };
  const actualTotal = Object.values(cost_breakdown).reduce((sum, val) => sum + val, 0);

  let budget_status = 'OPTIMAL';
  let shortfall = 0;
  let remaining_or_savings = 0;
  if (userBudget > 0) {
    if (actualTotal > userBudget) {
      budget_status = 'INSUFFICIENT';
      shortfall = actualTotal - userBudget;
      remaining_or_savings = 0;
    } else if (actualTotal < userBudget * 0.85) {
      budget_status = 'SURPLUS';
      remaining_or_savings = userBudget - actualTotal;
      shortfall = 0;
    } else {
      budget_status = 'OPTIMAL';
      remaining_or_savings = userBudget - actualTotal;
      shortfall = 0;
    }
  }

  const aiMessage = String(plan.budget_message || '').trim();
  const aiStatus = String(plan.budget_status || '').toUpperCase();
  const fallbackMessage =
    budget_status === 'INSUFFICIENT'
      ? `For ${origin} → ${destination} (~${oneWayKm} km one-way, ${daysCount} day(s), ${travelers} traveler(s)), estimated realistic costs total ₹${actualTotal.toLocaleString('en-IN')}, which is ₹${shortfall.toLocaleString('en-IN')} above your ₹${userBudget.toLocaleString('en-IN')} budget.`
      : budget_status === 'SURPLUS'
        ? `Realistic plan for ${destination} (~${oneWayKm} km from ${origin}) totals ₹${actualTotal.toLocaleString('en-IN')}, saving ₹${remaining_or_savings.toLocaleString('en-IN')} from your ₹${userBudget.toLocaleString('en-IN')} budget.`
        : `Planned within your ₹${userBudget.toLocaleString('en-IN')} budget for ${destination} (~${oneWayKm} km): total ₹${actualTotal.toLocaleString('en-IN')} with a ₹${remaining_or_savings.toLocaleString('en-IN')} buffer.`;

  const budget_message = aiMessage && (!aiStatus || aiStatus === budget_status) ? aiMessage : fallbackMessage;

  const isBudgetSufficient = budget_status !== 'INSUFFICIENT';
  const budgetDifferenceINR = budget_status === 'INSUFFICIENT' ? shortfall : remaining_or_savings;
  const budgetStatusMessage =
    userBudget > 0
      ? budget_status === 'INSUFFICIENT'
        ? `Budget insufficient! You need ₹${shortfall.toLocaleString('en-IN')} more for a realistic trip.`
        : budget_status === 'SURPLUS'
          ? `Great news! You save ₹${remaining_or_savings.toLocaleString('en-IN')} on this trip.`
          : `Perfect match! Plan fits within your budget with ₹${remaining_or_savings.toLocaleString('en-IN')} buffer.`
      : `Realistic estimated cost: ₹${actualTotal.toLocaleString('en-IN')}.`;

  const recommendedTransportPlan = plan.recommendedTransportPlan
    ? { ...plan.recommendedTransportPlan, estimatedTransportCostINR: cost_breakdown.transport }
    : plan.recommendedTransportPlan;

  const fallbackAdvice = buildDurationAdvice(origin, destination, oneWayKm, daysCount);
  const rawAdvice = plan.duration_advice && typeof plan.duration_advice === 'object' ? plan.duration_advice : {};
  const duration_advice = {
    feasibility_verdict: String(rawAdvice.feasibility_verdict || '').trim() || fallbackAdvice.feasibility_verdict,
    recommended_days_range: String(rawAdvice.recommended_days_range || '').trim() || fallbackAdvice.recommended_days_range,
    how_much_you_can_cover: String(rawAdvice.how_much_you_can_cover || '').trim() || fallbackAdvice.how_much_you_can_cover,
    best_trip_suggestion: String(rawAdvice.best_trip_suggestion || '').trim() || fallbackAdvice.best_trip_suggestion,
  };

  return {
    ...plan,
    days: normalizedDays,
    recommendedTransportPlan,
    duration_advice,
    routeDistanceKm: oneWayKm,
    cost_breakdown,
    budget_status,
    user_budget: userBudget || actualTotal,
    total_estimated_cost: actualTotal,
    remaining_or_savings,
    shortfall,
    budget_message,
    targetBudgetINR: userBudget || actualTotal,
    totalEstimatedCostINR: actualTotal,
    isBudgetSufficient,
    budgetDifferenceINR,
    budgetStatusMessage,
  };
}

function attachBudgetAssessment(plan, targetBudgetINR, options = {}) {
  return validateAndReconcilePlanBudget(plan, targetBudgetINR, options);
}

function resolveGeminiApiKey(customKey = '') {
  return String(customKey || process.env.GEMINI_API_KEY || process.env.VITE_GEMINI_API_KEY || '')
    .trim()
    .replace(/^["']|["']$/g, '');
}

async function generatePlanWithGemini(promptText, customKey = '') {
  const apiKey = resolveGeminiApiKey(customKey);
  if (!apiKey) return null;
  const ai = new GoogleGenAI({ apiKey });
  const perModelTimeout = process.env.VERCEL ? 12000 : 20000;
  const startedAt = Date.now();
  let lastErr;
  for (const entry of GEMINI_PLANNER_MODELS) {
    if (Date.now() - startedAt > 25000) break;
    const model = typeof entry === 'string' ? entry : entry.model;
    const extraConfig = typeof entry === 'string' ? {} : (entry.extraConfig || {});
    try {
      const response = await ai.models.generateContent({
        model,
        contents: promptText,
        config: {
          systemInstruction: PLANNER_SYSTEM_INSTRUCTION,
          responseMimeType: 'application/json',
          responseSchema: PLAN_RESPONSE_SCHEMA,
          httpOptions: { timeout: perModelTimeout },
          ...extraConfig,
        },
      });
      return { plan: JSON.parse(response.text), model };
    } catch (err) {
      lastErr = err;
    }
  }
  throw lastErr || new Error('Gemini planner timeout');
}

function buildItinerary(payload = {}) {
  const destination = String(payload.destination || payload.to || 'Ooty').trim();
  const origin = String(payload.startLocation || payload.origin || payload.from || 'Chennai').trim();
  const days = resolveDaysCount(payload);
  const targetBudget = Math.max(100, Number(payload.budget || payload.budgetINR || payload.targetBudgetINR || 15000));
  const travelers = Math.max(1, Number(payload.travelers || payload.people || 2));
  const nights = Math.max(0, days - 1);
  const { transportCategory, subMode, isOwnVehicle } = resolveTransportModePair(payload);
  const ownFuel = isOwnVehicle ? calcOwnVehicleFuelCost(payload) : null;

  const floor = estimateMinimumTripBudget(payload);
  const rooms = floor.rooms;
  const standardTransport = floor.isOwnVehicle
    ? floor.minTransport
    : transportCategory === 'public'
      ? Math.round(floor.minTransport * 1.25)
      : Math.round(floor.minTransport * 1.15);

  const includeStays = payload.includeStays !== false;
  const includeRestaurants = payload.includeRestaurants !== false;
  const includeGuides = payload.includeGuides !== false;
  const includeFacilities = payload.includeFacilities !== false;

  // Choose realistic market tier trying to fit comfortably within targetBudget without faking below distance+place floor
  const standardStayNight = nights > 0 && includeStays ? (floor.placeTier === 'remote' ? 2800 : floor.placeTier === 'hill_resort' ? 2500 : 2100) : 0;
  const standardFoodPerPersonDay = includeRestaurants ? 750 : 0;
  const standardSightseeingPerPersonDay = 350;
  const standardLocalPerDay = transportCategory === 'public' ? 220 * travelers : 450;
  const standardGuide = includeGuides ? Math.min(days, 2) * 1400 : 0;
  const standardTotal =
    standardTransport +
    nights * rooms * standardStayNight +
    days * travelers * standardFoodPerPersonDay +
    days * travelers * standardSightseeingPerPersonDay +
    days * standardLocalPerDay +
    standardGuide;

  const useBudgetTier = standardTotal > targetBudget;
  const transportCost = useBudgetTier ? floor.minTransport : standardTransport;
  const stayPerNight = nights > 0 && includeStays ? (useBudgetTier ? floor.minStayPerNight : standardStayNight) : 0;
  const stayCost = nights * rooms * stayPerNight;
  const lunchPerPerson = includeRestaurants ? (useBudgetTier ? Math.round((floor.minFood / (days * travelers)) * 0.48) : 360) : 0;
  const dinnerPerPerson = includeRestaurants ? (useBudgetTier ? Math.max(100, Math.round(floor.minFood / (days * travelers)) - lunchPerPerson) : 390) : 0;
  const morningEntryPerPerson = useBudgetTier ? Math.round((floor.minActivities / (days * travelers)) * 0.55) : 190;
  const eveningEntryPerPerson = useBudgetTier ? Math.max(20, Math.round(floor.minActivities / (days * travelers)) - morningEntryPerPerson) : 160;
  const localTransitPerDay = useBudgetTier ? Math.round(floor.minLocalCommute / days) : standardLocalPerDay;
  const guideCost = !includeGuides ? 0 : useBudgetTier ? 0 : standardGuide;

  const facilitiesList = !includeFacilities
    ? []
    : (Array.isArray(payload.selectedFacilities) && payload.selectedFacilities.length > 0
        ? payload.selectedFacilities
        : ['Cab & Bike Taxi', 'Downloaded Offline Google Maps', '24/7 AI Companion & Support']
      ).slice(0, 4).map((facilityName) => ({
        facilityName,
        serviceType: /map|support/i.test(facilityName) ? 'Included Free' : 'On-Demand TripNest Service',
        howItHelps: `Supports smooth local travel and assistance in ${destination}.`,
        estimatedCostINR: /map|support/i.test(facilityName) || useBudgetTier ? 0 : 350,
      }));
  const facilityCost = facilitiesList.reduce((s, f) => s + Number(f.estimatedCostINR || 0), 0);

  const dayList = Array.from({ length: days }, (_, idx) => {
    const acts = [
      {
        timeSlot: '08:30 AM - 11:00 AM',
        time: '08:30 AM',
        placeName: `Morning Heritage & Scenic Visit in ${destination}`,
        title: `Morning Heritage & Scenic Visit in ${destination}`,
        category: 'Sightseeing',
        description: `Explore top landmarks in ${destination}.`,
        estimatedCostINR: morningEntryPerPerson * travelers,
      },
      ...(includeRestaurants
        ? [{
            timeSlot: '01:00 PM - 02:30 PM',
            time: '01:00 PM',
            placeName: `Authentic Local Lunch in ${destination}`,
            title: `Authentic Local Lunch in ${destination}`,
            category: 'Food',
            description: `Regional specialties for ${travelers} traveler(s).`,
            estimatedCostINR: lunchPerPerson * travelers,
          }]
        : []),
      {
        timeSlot: '04:00 PM - 06:00 PM',
        time: '04:00 PM',
        placeName: `${destination} Hidden Gem Sunset Trail`,
        title: `${destination} Hidden Gem Sunset Trail`,
        category: 'Hidden Gem',
        description: `Uncrowded local viewpoint and artisan walk.`,
        estimatedCostINR: eveningEntryPerPerson * travelers,
      },
      ...(includeRestaurants
        ? [{
            timeSlot: '07:30 PM - 09:00 PM',
            time: '07:30 PM',
            placeName: `Evening Market & Dinner`,
            title: `Evening Market & Dinner`,
            category: 'Food',
            description: `Evening stroll and dinner.`,
            estimatedCostINR: dinnerPerPerson * travelers,
          }]
        : []),
      {
        timeSlot: 'All Day Local Commute',
        time: '09:00 AM',
        placeName: `Local Autos & Sightseeing Transit in ${destination}`,
        title: `Local Autos & Sightseeing Transit`,
        category: 'Transit',
        description: `Short point-to-point local hops between attractions in ${destination}.`,
        estimatedCostINR: localTransitPerDay,
      },
    ];
    const day_total = acts.reduce((s, a) => s + Number(a.estimatedCostINR || 0), 0);
    return {
      dayNumber: idx + 1,
      day: idx + 1,
      theme: `Exploring ${destination}`,
      title: `Day ${idx + 1}: Exploring ${destination}`,
      summary: `Curated ${destination} heritage, nature, and local dining schedule.`,
      hidden_gem: `${destination} Hidden Viewpoint & Local Artisan Lane`,
      activities: acts,
      day_total,
    };
  });

  const foodTotal = includeRestaurants ? days * (lunchPerPerson + dinnerPerPerson) * travelers : 0;
  const sightseeingTotal = days * (morningEntryPerPerson + eveningEntryPerPerson) * travelers + guideCost + facilityCost;
  const localMiscTotal = days * localTransitPerDay;
  const realisticTotal = transportCost + stayCost + foodTotal + sightseeingTotal + localMiscTotal;

  return attachBudgetAssessment(
    {
      id: `trip-${Date.now()}`,
      tripTitle: `${days}-Day ${destination} Trip from ${origin}`,
      title: `${days}-Day ${destination} Trip from ${origin}`,
      startLocation: origin,
      origin,
      destination,
      durationDays: days,
      travelers,
      budgetINR: targetBudget,
      user_budget: targetBudget,
      total_estimated_cost: realisticTotal,
      totalEstimatedCostINR: realisticTotal,
      cost_breakdown: {
        transport: transportCost,
        accommodation: stayCost,
        food: foodTotal,
        activities_and_entry: sightseeingTotal,
        local_commute_and_misc: localMiscTotal,
      },
      summary: `A realistic ${days}-day journey from ${origin} to ${destination} for ${travelers} traveler(s), calculated at actual market rates (₹${realisticTotal.toLocaleString('en-IN')}).`,
      weatherAndTravelTip: `Pack light layers and carry water; check local transit timings before departure from ${origin}.`,
      recommendedTransportPlan: {
        modeCategory: transportCategory === 'public' ? 'Public Transport' : 'Individual Transport',
        selectedMode: subMode.toUpperCase(),
        outboundSummary: ownFuel
          ? `${ownFuel.isRental ? `Rental (${days}d × ₹${ownFuel.rentalRatePerDay}/day = ₹${ownFuel.rentalCost}) + ` : ''}Vehicle (${ownFuel.totalKm} km round trip + local @ ${ownFuel.mileage} km/L): ${ownFuel.liters}L fuel = ₹${ownFuel.fuelCost} + Tolls ₹${ownFuel.tollCost} + Parking ₹${ownFuel.parkingCost}.`
          : `Round-trip ${subMode} between ${origin} and ${destination} plus local sightseeing transit.`,
        localTransitTip: `Use local autos, city buses, or rental cabs for inner-city hops in ${destination}.`,
        estimatedTransportCostINR: transportCost,
        suggestedOptions: [
          { name: `${origin} ↔ ${destination} (${subMode.toUpperCase()})`, timing: 'Flexible daily departures', details: ownFuel ? `${ownFuel.totalKm} km @ ${ownFuel.mileage} km/L` : `Estimated round-trip + local transit for ${travelers} traveler(s)`, estimatedCostINR: transportCost },
        ],
      },
      recommendedStays: nights > 0 && includeStays
        ? [{ name: `${destination} ${useBudgetTier ? 'Budget Comfort Lodge' : 'Comfort Heritage Stay'}`, stayType: useBudgetTier ? 'Budget Hotel / Hostel' : 'Hotel / Homestay', area: `${destination} Central`, pricePerNightINR: stayPerNight, highlights: `${nights} night(s) × ${rooms} room(s) at realistic tariff` }]
        : [],
      recommendedRestaurants: !includeRestaurants
        ? []
        : [{ name: `${destination} Regional Kitchen`, cuisine: 'South Indian / Local', area: `${destination} Town`, estimatedCostForGroupINR: (useBudgetTier ? 240 : 420) * travelers, mustTryDish: 'Signature Thali & Filter Coffee', reason: 'Authentic local flavors at standard menu prices' }],
      recommendedGuides: guideCost > 0 ? [{ name: `${destination} Certified Local Guide`, specialty: 'Heritage & Hidden Trails', languages: 'English, Tamil', estimatedFeeINR: guideCost, reason: 'Curated local storytelling and navigation' }] : [],
      recommendedFacilities: facilitiesList,
      days: dayList,
    },
    targetBudget,
    { travelers, includeStays, includeRestaurants, includeGuides, includeFacilities }
  );
}

function applyOwnVehicleToGeminiPlan(plan, payload = {}) {
  const cat = String(payload.transportCategory || '').toLowerCase();
  const sub = String(payload.transportSubMode || '').toLowerCase();
  if (cat === 'individual' && (sub === 'private_car' || sub === 'bike' || sub === 'rental_bike' || sub === 'rental_car')) {
    const ownFuel = calcOwnVehicleFuelCost(payload);
    const oldT = Number(plan.cost_breakdown?.transport ?? plan.recommendedTransportPlan?.estimatedTransportCostINR ?? 0);
    plan.recommendedTransportPlan = {
      ...(plan.recommendedTransportPlan || {}),
      estimatedTransportCostINR: ownFuel.totalTransportCost,
    };
    plan.cost_breakdown = {
      ...(plan.cost_breakdown || {}),
      transport: ownFuel.totalTransportCost,
    };
    if (Number(plan.totalEstimatedCostINR) > 0) {
      const updated = Math.max(
        ownFuel.totalTransportCost,
        Math.round(Number(plan.totalEstimatedCostINR) - oldT + ownFuel.totalTransportCost)
      );
      plan.totalEstimatedCostINR = updated;
      plan.total_estimated_cost = updated;
    }
  }
  return plan;
}

function getRequestGeminiKey(req) {
  return String(req.headers['x-gemini-api-key'] || req.body?.apiKey || '').trim();
}

app.get('/api/planner/status', (_req, res) => {
  const key = resolveGeminiApiKey();
  res.json({
    enabled: Boolean(key),
    models: GEMINI_PLANNER_MODELS.map((m) => (typeof m === 'string' ? m : m.model)),
  });
});

app.post(['/api/planner/generate', '/planner/generate'], async (req, res) => {
  const targetBudget = Number(req.body?.budget || req.body?.budgetINR || req.body?.targetBudgetINR || 15000);
  try {
    const geminiResult = await generatePlanWithGemini(buildRealisticPrompt(req.body), getRequestGeminiKey(req));
    if (geminiResult?.plan) {
      const plan = attachBudgetAssessment(applyOwnVehicleToGeminiPlan(geminiResult.plan, req.body), targetBudget, req.body);
      return res.json({ success: true, itinerary: plan, plan, source: `${geminiResult.model}-server` });
    }
  } catch (err) {
    console.warn('Gemini /api/planner/generate fallback:', err.message);
  }
  const fallback = buildItinerary(req.body);
  res.json({ success: true, itinerary: fallback, plan: fallback, source: 'realistic-fallback-server' });
});

app.post('/api/plan-trip', async (req, res) => {
  const targetBudget = Number(req.body?.budget || req.body?.budgetINR || req.body?.targetBudgetINR || 15000);
  try {
    const geminiResult = await generatePlanWithGemini(buildRealisticPrompt(req.body), getRequestGeminiKey(req));
    if (geminiResult?.plan) {
      const plan = attachBudgetAssessment(applyOwnVehicleToGeminiPlan(geminiResult.plan, req.body), targetBudget, req.body);
      return res.json({ success: true, plan, source: `${geminiResult.model}-server` });
    }
  } catch (err) {
    console.warn('Gemini /api/plan-trip fallback:', err.message);
  }
  const fallback = buildItinerary(req.body);
  res.json({ success: true, plan: fallback, source: 'realistic-fallback-server' });
});

function compactPlanForPrompt(plan = {}) {
  const days = Array.isArray(plan.days)
    ? plan.days.map((d, idx) => ({
        dayNumber: d.dayNumber || d.day || idx + 1,
        theme: d.theme || d.title || `Day ${idx + 1}`,
        activities: (d.activities || d.items || []).map((a) => ({
          timeSlot: a.timeSlot || a.time || '09:00 AM',
          placeName: a.placeName || a.title || 'Attraction',
          category: a.category || 'Sightseeing',
          description: a.description || '',
          estimatedCostINR: Number(a.estimatedCostINR ?? a.estimated_cost ?? 0),
        })),
      }))
    : [];
  return {
    tripTitle: plan.tripTitle || plan.title || '',
    destination: plan.destination || '',
    startLocation: plan.startLocation || plan.origin || 'Chennai',
    totalEstimatedCostINR: Number(plan.totalEstimatedCostINR || 0),
    summary: plan.summary || '',
    weatherAndTravelTip: plan.weatherAndTravelTip || '',
    recommendedTransportPlan: plan.recommendedTransportPlan || undefined,
    recommendedStays: Array.isArray(plan.recommendedStays) ? plan.recommendedStays : [],
    recommendedRestaurants: Array.isArray(plan.recommendedRestaurants) ? plan.recommendedRestaurants : [],
    recommendedGuides: Array.isArray(plan.recommendedGuides) ? plan.recommendedGuides : [],
    recommendedFacilities: Array.isArray(plan.recommendedFacilities) ? plan.recommendedFacilities : [],
    days,
  };
}

function buildRefinementPrompt(currentPlan = {}, instruction = '', targetBudget = 0) {
  const compact = compactPlanForPrompt(currentPlan);
  const budget = Math.max(100, Number(targetBudget || currentPlan.user_budget || currentPlan.targetBudgetINR || currentPlan.budgetINR || 15000));
  return `You are TripNest's AI Travel Planner. The user reviewed the existing itinerary below and requested a change/suggestion.
Inspect the existing itinerary carefully, check what conflicts or needs updating based on the user's suggestion, and return the COMPLETE updated itinerary JSON.

Target User Budget (user_budget): ₹${budget} INR.

Current itinerary JSON:
${JSON.stringify(compact)}

User suggestion to check & apply: "${instruction}"

Strict rules:
1. Check every day, timeSlot, activity, transport option, stay, restaurant, guide, and INR cost against "${instruction}".
2. Apply all changes requested in "${instruction}" accurately — including en-route stopovers or midway stays (e.g. "pora vazhi la stay", "stay on the way"), extra attractions, food/veg preferences, hidden gems, budget optimizations, or transport swaps — understanding both English and Tamil/Tanglish instructions.
3. Preserve unaffected days and places intact.
4. Use REAL-WORLD Indian prices (no fake low prices, no artificial inflation). Recalculate each day's "day_total", the 5-category "cost_breakdown", "total_estimated_cost", "totalEstimatedCostINR", "budget_status" ("OPTIMAL" | "INSUFFICIENT" | "SURPLUS"), "remaining_or_savings", "shortfall", and "budget_message".
5. In "summary", clearly state in 1 sentence what was updated for "${instruction}".`;
}

function applySmartRefinement(currentPlan = {}, instruction = '') {
  const plan = JSON.parse(JSON.stringify(currentPlan || {}));
  const q = String(instruction || '').toLowerCase();
  const dest = plan.destination || 'Destination';
  const travelers = Math.max(1, Number(plan.travelers || 2));
  const changes = [];

  if (!Array.isArray(plan.days) || plan.days.length === 0) {
    const base = buildItinerary({ ...plan, budget: plan.targetBudgetINR || plan.budgetINR || 15000 });
    return { ...base, lastRefinement: instruction, refinementSummary: `Generated updated itinerary for "${instruction}".` };
  }

  // Normalize days structure
  plan.days = plan.days.map((d, idx) => ({
    ...d,
    dayNumber: d.dayNumber || d.day || idx + 1,
    activities: Array.isArray(d.activities) ? [...d.activities] : [],
  }));

  // 1. Specific day or pace relaxation
  const dayMatch = q.match(/day\s*(\d+)/i);
  const targetDayNum = dayMatch ? Number(dayMatch[1]) : null;
  if (/relax|light|slow|chill|less\s*hectic|easy|rest/i.test(q)) {
    plan.days = plan.days.map((d) => {
      if (targetDayNum && d.dayNumber !== targetDayNum) return d;
      const trimmed = d.activities.slice(0, Math.max(2, d.activities.length - 1)).map((a) => ({
        ...a,
        estimatedCostINR: Math.round(Number(a.estimatedCostINR || 0) * 0.85),
      }));
      trimmed.push({
        timeSlot: '04:30 PM - 06:30 PM',
        placeName: `${dest} Leisure Cafe & Scenic Sunset Walk`,
        category: 'Leisure',
        description: `Unwind with filter coffee and unhurried scenic views in ${dest}.`,
        estimatedCostINR: 250 * travelers,
      });
      return { ...d, theme: `${d.theme || 'Exploring'} (Relaxed Pace)`, activities: trimmed };
    });
    changes.push(targetDayNum ? `Relaxed Day ${targetDayNum} schedule` : 'Adjusted itinerary to a relaxed pace');
  }

  // 2. Hidden gems / offbeat
  if (/hidden\s*gem|offbeat|secret|uncrowded|less\s*crowded/i.test(q)) {
    plan.days = plan.days.map((d) => {
      if (targetDayNum && d.dayNumber !== targetDayNum) return d;
      const hasGem = d.activities.some((a) => /hidden/i.test(String(a.category || '')) || /hidden|offbeat/i.test(String(a.placeName || '')));
      if (!hasGem) {
        d.activities.push({
          timeSlot: '04:30 PM - 06:00 PM',
          placeName: `${dest} Offbeat Hidden Viewpoint & Trail (Day ${d.dayNumber})`,
          category: 'Hidden Gem',
          description: `Quiet local spot away from tourist crowds in ${dest}.`,
          estimatedCostINR: 150 * travelers,
        });
      }
      return d;
    });
    changes.push('Added offbeat hidden gem stops');
  }

  // 3. Food / street food / vegetarian
  if (/veg|vegetarian|street\s*food|food|dining|restaurant|cafe/i.test(q)) {
    const isVeg = /veg|vegetarian/i.test(q);
    const isStreet = /street\s*food/i.test(q);
    const label = isVeg ? 'Pure Veg Regional Mess & Tiffin' : isStreet ? `${dest} Famous Street Food Walk` : `${dest} Local Culinary Stop`;
    plan.recommendedRestaurants = [
      {
        name: isVeg ? `${dest} Sri Krishna Pure Veg Bhavan` : `${dest} Heritage Street Food Hub`,
        cuisine: isVeg ? 'Pure Vegetarian South Indian' : 'Local Street Food & Regional',
        area: `${dest} Market Road`,
        estimatedCostForGroupINR: (isStreet ? 300 : 420) * travelers,
        mustTryDish: isVeg ? 'Ghee Roast, Mini Tiffin & Filter Coffee' : 'Local Evening Snacks, Parotta & Hot Chai',
        reason: `Updated per your suggestion: "${instruction}"`,
      },
      ...(Array.isArray(plan.recommendedRestaurants) ? plan.recommendedRestaurants.slice(0, 2) : []),
    ];
    plan.days = plan.days.map((d) => {
      if (targetDayNum && d.dayNumber !== targetDayNum) return d;
      const hasAdded = d.activities.some((a) => a.placeName === label);
      if (!hasAdded) {
        d.activities.push({
          timeSlot: '06:30 PM - 08:00 PM',
          placeName: label,
          category: 'Food',
          description: isVeg ? `Authentic pure vegetarian regional dining in ${dest}.` : `Popular local street food tasting in ${dest}.`,
          estimatedCostINR: (isStreet ? 280 : 380) * travelers,
        });
      }
      return d;
    });
    changes.push(isVeg ? 'Switched dining focus to Pure Veg' : isStreet ? 'Added famous street food spots' : 'Updated food & dining stops');
  }

  // 4. Transport change
  if (/bike|scooter|train|bus|flight|cab|car|suv/i.test(q)) {
    const mode = /bike|scooter/i.test(q) ? 'BIKE' : /train/i.test(q) ? 'TRAIN' : /flight/i.test(q) ? 'FLIGHT' : /bus/i.test(q) ? 'BUS' : /suv/i.test(q) ? 'SUV' : 'CAB';
    const newT = mode === 'BIKE' ? Math.max(800, plan.days.length * 600) : mode === 'BUS' ? 1400 * travelers : mode === 'TRAIN' ? 1800 * travelers : mode === 'FLIGHT' ? 6800 * travelers : 3800 + plan.days.length * 600;
    const isPubMode = mode === 'BUS' || mode === 'TRAIN' || mode === 'FLIGHT';
    plan.transportCategory = isPubMode ? 'public' : 'individual';
    plan.transportSubMode = mode === 'CAB' ? 'cab' : mode.toLowerCase();
    plan.recommendedTransportPlan = {
      ...(plan.recommendedTransportPlan || {}),
      modeCategory: isPubMode ? 'Public Transport' : 'Individual Transport',
      selectedMode: mode,
      outboundSummary: `Updated transport to ${mode} between ${plan.startLocation || 'Origin'} and ${dest} per your suggestion.`,
      estimatedTransportCostINR: newT,
    };
    changes.push(`Changed transport mode to ${mode}`);
  }

  // 5. Budget reduction or explicit budget target
  const explicitNum = q.match(/(?:₹|rs\.?|inr|budget|to|under)?\s*(\d[\d,]{3,})/i);
  const explicitBudget = explicitNum ? Number(explicitNum[1].replace(/,/g, '')) : null;
  const isReduceBudget = /reduce|cheap|budget|lower|affordable|save|within\s*budget|cost/i.test(q);
  if (isReduceBudget || explicitBudget) {
    plan.days = plan.days.map((d) => ({
      ...d,
      activities: d.activities.map((a) => ({
        ...a,
        estimatedCostINR: Math.max(0, Math.round(Number(a.estimatedCostINR || 0) * 0.72)),
      })),
    }));
    if (Array.isArray(plan.recommendedStays) && plan.recommendedStays.length > 0) {
      plan.recommendedStays = plan.recommendedStays.map((s) => ({
        ...s,
        pricePerNightINR: Math.min(Number(s.pricePerNightINR || 2400), 1500),
        highlights: 'Budget-friendly homestay / lodge option',
      }));
    }
    if (plan.recommendedTransportPlan?.estimatedTransportCostINR) {
      plan.recommendedTransportPlan.estimatedTransportCostINR = Math.round(Number(plan.recommendedTransportPlan.estimatedTransportCostINR) * 0.8);
    }
    changes.push('Optimized stays, transport & activities for a lower budget');
  }

  // 6. En-route / midway stayover ("pora vazhi la stay") & luxury / adventure
  if (/vazhi|en.?route|on\s*the\s*way|midway|stop.?over|along\s*the\s*way|extra\s*stay|night\s*halt/i.test(q)) {
    const rooms = Math.ceil(travelers / 2);
    const stayPrice = 1650;
    const stayStop = {
      name: `En-Route Highway Comfort Stay (${plan.startLocation || 'Origin'} → ${dest})`,
      stayType: 'Highway Stopover / Hotel',
      area: `Midway Route Corridor toward ${dest}`,
      pricePerNightINR: stayPrice,
      highlights: `Added midway stayover per request: "${instruction}"`,
    };
    plan.recommendedStays = [
      ...(Array.isArray(plan.recommendedStays) ? plan.recommendedStays : []),
      stayStop,
    ];
    if (plan.days[0]) {
      plan.days[0].activities.push({
        timeSlot: '08:00 PM - Overnight',
        placeName: stayStop.name,
        category: 'Accommodation',
        description: `Check-in at midway highway hotel on the way to ${dest} for restful overnight halt.`,
        estimatedCostINR: stayPrice * rooms,
      });
    }
    changes.push(`Added an en-route highway stayover (${stayStop.name})`);
  }

  // 7. Luxury / adventure / family
  if (/luxury|premium|upgrade/i.test(q)) {
    if (Array.isArray(plan.recommendedStays)) {
      plan.recommendedStays = plan.recommendedStays.map((s) => ({ ...s, pricePerNightINR: Math.max(Number(s.pricePerNightINR || 3500), 5500), highlights: 'Premium heritage/resort tier' }));
    }
    changes.push('Upgraded stay & experience tier');
  }
  if (/adventure|trek|hike/i.test(q)) {
    plan.days[0].activities.push({
      timeSlot: '06:30 AM - 09:00 AM',
      placeName: `${dest} Guided Morning Ridge Trek`,
      category: 'Sightseeing',
      description: `Early-morning scenic ridge and nature trail in ${dest}.`,
      estimatedCostINR: 500 * travelers,
    });
    changes.push('Added adventure trek activity');
  }

  // Recalculate cost_breakdown and totalEstimatedCostINR realistically
  const tCost = Number(plan.recommendedTransportPlan?.estimatedTransportCostINR || 0);
  const stayNights = Math.max(0, plan.days.length - 1);
  const stayRooms = Math.ceil(travelers / 2);
  const stayCost = stayNights > 0 && Array.isArray(plan.recommendedStays) && plan.recommendedStays[0]
    ? stayNights * stayRooms * Number(plan.recommendedStays[0].pricePerNightINR || 2200)
    : 0;
  const guideCost = Array.isArray(plan.recommendedGuides) && plan.recommendedGuides[0]
    ? Number(plan.recommendedGuides[0].estimatedFeeINR || 0)
    : 0;
  const facilityCost = Array.isArray(plan.recommendedFacilities)
    ? plan.recommendedFacilities.reduce((s, f) => s + Number(f.estimatedCostINR || 0), 0)
    : 0;
  const foodFromDays = plan.days.reduce((s, d) => s + d.activities.reduce((s2, a) => (/food|dining/i.test(String(a.category || '')) ? s2 + Number(a.estimatedCostINR || 0) : s2), 0), 0);
  const localFromDays = plan.days.reduce((s, d) => s + d.activities.reduce((s2, a) => (/transit|commute/i.test(String(a.category || '')) ? s2 + Number(a.estimatedCostINR || 0) : s2), 0), 0);
  const actFromDays = plan.days.reduce((s, d) => s + d.activities.reduce((s2, a) => (!/food|dining|transit|commute/i.test(String(a.category || '')) ? s2 + Number(a.estimatedCostINR || 0) : s2), 0), 0);
  plan.cost_breakdown = {
    transport: Math.round(tCost),
    accommodation: Math.round(stayCost),
    food: Math.round(foodFromDays),
    activities_and_entry: Math.round(actFromDays + guideCost + facilityCost),
    local_commute_and_misc: Math.round(localFromDays),
  };
  const recalculated = Math.max(500, Object.values(plan.cost_breakdown).reduce((s, v) => s + v, 0));
  plan.totalEstimatedCostINR = recalculated;
  plan.total_estimated_cost = recalculated;

  const summaryNote = changes.length > 0 ? changes.join('; ') : `Updated plan based on: "${instruction}"`;
  plan.lastRefinement = instruction;
  plan.refinementSummary = summaryNote;
  plan.summary = `${summaryNote}. ${String(plan.summary || '').replace(/\s*\(Refined:.*?\)\s*/g, '')}`.trim();

  const targetBudget = explicitBudget || Number(plan.user_budget || plan.targetBudgetINR || plan.budgetINR || recalculated);
  return attachBudgetAssessment(plan, targetBudget, { travelers });
}

app.post('/api/plan-trip/refine', async (req, res) => {
  const currentPlan = req.body?.currentPlan || req.body?.currentItinerary || req.body?.existingItinerary || {};
  const instruction = String(req.body?.instruction || '').trim();
  const explicitMatch = instruction.match(/(?:₹|rs\.?|inr|budget|to|under)?\s*(\d[\d,]{3,})/i);
  const explicitBudget = explicitMatch ? Number(explicitMatch[1].replace(/,/g, '')) : 0;
  const targetBudget = explicitBudget || Number(currentPlan.user_budget || currentPlan.targetBudgetINR || currentPlan.budgetINR || req.body?.budget || 15000);
  try {
    const refinePrompt = buildRefinementPrompt(currentPlan, instruction, targetBudget);
    const geminiResult = await generatePlanWithGemini(refinePrompt, getRequestGeminiKey(req));
    if (geminiResult?.plan) {
      const mMatch = instruction.match(/\b(bus|train|flight|bike|scooter|cab|suv|car)\b/i);
      const refinedModeOpts = mMatch
        ? {
            transportCategory: /bus|train|flight/i.test(mMatch[1]) ? 'public' : 'individual',
            transportSubMode: /scooter/i.test(mMatch[1]) ? 'bike' : /car/i.test(mMatch[1]) ? 'private_car' : mMatch[1].toLowerCase(),
          }
        : {};
      const plan = attachBudgetAssessment(
        {
          ...geminiResult.plan,
          ...refinedModeOpts,
          lastRefinement: instruction,
          refinementSummary: geminiResult.plan.summary || `Updated itinerary for: "${instruction}"`,
        },
        targetBudget,
        { ...currentPlan, ...refinedModeOpts }
      );
      return res.json({ success: true, plan, source: `${geminiResult.model}-server` });
    }
  } catch (err) {
    console.warn('Gemini /api/plan-trip/refine fallback:', err.message);
  }
  const fallback = applySmartRefinement({ ...currentPlan, targetBudgetINR: targetBudget, user_budget: targetBudget }, instruction);
  res.json({ success: true, plan: fallback, source: 'realistic-fallback-server' });
});

app.post('/api/ai/parse-requirements', (req, res) => {
  const prompt = String(req.body?.prompt || '');
  res.json({
    success: true,
    parsed: {
      origin: 'Chennai',
      destination: prompt.match(/ooty|madurai|kodaikanal|rameswaram|kanyakumari|coimbatore|thanjavur|trichy/i)?.[0] || 'Ooty',
      durationDays: Number(prompt.match(/(\d+)\s*day/i)?.[1] || 3),
      travelers: Number(prompt.match(/(\d+)\s*(people|person|traveler)/i)?.[1] || 2),
      budgetINR: Number(prompt.match(/(\d[\d,]{3,})/)?.[1]?.replace(/,/g, '') || 15000),
    },
  });
});

app.post('/api/ai/generate-itinerary', async (req, res) => {
  const targetBudget = Number(req.body?.budget || req.body?.budgetINR || 15000);
  try {
    const geminiResult = await generatePlanWithGemini(buildRealisticPrompt(req.body), getRequestGeminiKey(req));
    if (geminiResult?.plan) {
      const plan = attachBudgetAssessment(applyOwnVehicleToGeminiPlan(geminiResult.plan, req.body), targetBudget, req.body);
      return res.json({ success: true, itinerary: plan, plan, source: `${geminiResult.model}-server` });
    }
  } catch (err) {
    console.warn('Gemini /api/ai/generate-itinerary fallback:', err.message);
  }
  const fallback = buildItinerary(req.body);
  res.json({ success: true, itinerary: fallback, plan: fallback, source: 'realistic-fallback-server' });
});

app.post('/api/ai/refine-itinerary', async (req, res) => {
  const current = req.body?.itinerary || req.body?.currentPlan || req.body?.existingItinerary || req.body || {};
  const instruction = String(req.body?.instruction || req.body?.prompt || '').trim();
  const explicitMatch = instruction.match(/(?:₹|rs\.?|inr|budget|to|under)?\s*(\d[\d,]{3,})/i);
  const explicitBudget = explicitMatch ? Number(explicitMatch[1].replace(/,/g, '')) : 0;
  const targetBudget = explicitBudget || Number(current.user_budget || current.targetBudgetINR || current.budgetINR || current.budgetTotal || 15000);
  if (instruction) {
    try {
      const refinePrompt = buildRefinementPrompt(current, instruction, targetBudget);
      const geminiResult = await generatePlanWithGemini(refinePrompt, getRequestGeminiKey(req));
      if (geminiResult?.plan) {
        const plan = attachBudgetAssessment(
          {
            ...geminiResult.plan,
            lastRefinement: instruction,
            refinementSummary: geminiResult.plan.summary || `Updated itinerary for: "${instruction}"`,
          },
          targetBudget,
          current
        );
        return res.json({ success: true, itinerary: plan, plan, source: `${geminiResult.model}-server` });
      }
    } catch (err) {
      console.warn('Gemini /api/ai/refine-itinerary fallback:', err.message);
    }
  }
  const fallback = applySmartRefinement({ ...current, targetBudgetINR: targetBudget, user_budget: targetBudget }, instruction);
  res.json({ success: true, itinerary: fallback, plan: fallback, source: 'realistic-fallback-server' });
});

app.post(['/api/chat/send', '/chat/send'], async (req, res) => {
  const { message, session_id } = req.body || {};
  const sessionId = session_id || `chat-${Date.now()}`;
  const list = chatHistory.get(sessionId) || [];
  list.push({ role: 'user', content: message, createdAt: new Date().toISOString() });
  let reply = `Vanakkam! Here's a quick Tamil Nadu travel tip for "${String(message || '').slice(0, 60)}": You can book verified cabs, hotels, and guides across all 38 districts, and reach TTDC 24/7 support at 1800-425-31111 (Police: 100, Ambulance: 108).`;
  const apiKey = resolveGeminiApiKey(getRequestGeminiKey(req));
  if (apiKey && message) {
    try {
      const ai = new GoogleGenAI({ apiKey });
      for (const entry of GEMINI_PLANNER_MODELS.slice(0, 3)) {
        const model = typeof entry === 'string' ? entry : entry.model;
        const extraConfig = typeof entry === 'string' ? {} : (entry.extraConfig || {});
        try {
          const r = await ai.models.generateContent({
            model,
            contents: `You are TripNest's concise 24/7 Tamil Nadu & India Travel Companion (keep reply under 120 words, helpful, accurate; include TTDC Helpline 1800-425-31111 / Police 100 / Ambulance 108 only if emergency-related).\nUser question: ${String(message)}`,
            config: { httpOptions: { timeout: 15000 }, ...extraConfig },
          });
          if (r?.text?.trim()) {
            reply = r.text.trim();
            break;
          }
        } catch {}
      }
    } catch {}
  }
  list.push({ role: 'assistant', content: reply, createdAt: new Date().toISOString() });
  chatHistory.set(sessionId, list);
  res.json({ session_id: sessionId, reply, messages: list });
});

app.get('/api/chat/history/:sessionId', (req, res) => {
  res.json({ session_id: req.params.sessionId, messages: chatHistory.get(req.params.sessionId) || [] });
});

// --- Transport, Food, Support ---
function buildTransitTiming(origin = 'Chennai', destination = 'Tiruchendur', mode = 'bus', departureTime = '06:30', originCoords = null, destCoords = null) {
  const m = String(mode || 'bus').toLowerCase();
  const distanceKm = estimateOneWayKm(origin, destination, originCoords, destCoords);
  const check = validateTransportMode(origin, destination, m, distanceKm);
  if (!check.available) {
    return {
      available: false,
      reason: check.reason,
      recommendedModes: check.recommendedModes,
      origin,
      destination,
      mode: m,
      distanceKm,
      durationHours: 0,
      durationMinutes: 0,
      durationFormatted: 'Not Available',
      departureTime,
      arrivalTime: 'N/A',
      nextDay: false,
      arrivalDisplay: 'Not Available',
      corridorName: `${origin} – ${destination}`,
      milestones: [],
    };
  }
  const isLocal = distanceKm < 25;
  const speed = m === 'flight' ? 620 : m === 'train' ? (isLocal ? 45 : 66) : m === 'car' || m === 'cab' ? (isLocal ? 28 : 58) : m === 'bike' ? (isLocal ? 32 : 44) : isLocal ? 24 : 50;
  const bufferMins = m === 'flight' ? 75 : isLocal ? 5 : m === 'train' ? 15 : 20;
  const totalMins = Math.max(8, Math.round((distanceKm / speed) * 60) + bufferMins);
  const durationHours = Math.floor(totalMins / 60);
  const durationMinutes = totalMins % 60;
  const [hh, mm] = String(departureTime || '06:30').split(':').map((n) => parseInt(n, 10) || 0);
  const endTotal = hh * 60 + mm + totalMins;
  const nextDay = endTotal >= 1440;
  const endMod = endTotal % 1440;
  const pad = (n) => String(n).padStart(2, '0');
  const arrivalTime = `${pad(Math.floor(endMod / 60))}:${pad(endMod % 60)}`;
  const mid1Mod = (hh * 60 + mm + Math.round(totalMins * 0.45)) % 1440;
  const mid2Mod = (hh * 60 + mm + Math.round(totalMins * 0.78)) % 1440;

  let milestones;
  if (m === 'flight') {
    milestones = [
      { time: departureTime, location: `${check.originAirport?.name || origin}`, detail: 'Check-in, security & boarding gate' },
      { time: `${pad(Math.floor(mid1Mod / 60))}:${pad(mid1Mod % 60)}`, location: `Airborne (${check.originAirport?.code} → ${check.destAirport?.code})`, detail: `Direct regional flight (~${distanceKm} km aerial corridor)` },
      { time: arrivalTime, location: `Land at ${check.destAirport?.name || destination}`, detail: 'Baggage reclaim & local airport exit' },
    ];
  } else if (isLocal) {
    milestones = [
      { time: departureTime, location: `Pickup at ${origin}`, detail: `Direct ${m.toUpperCase()} trip starting` },
      { time: `${pad(Math.floor(mid1Mod / 60))}:${pad(mid1Mod % 60)}`, location: 'City Transit Corridor', detail: `Approx. ${Math.round(distanceKm / 2)} km via main city road` },
      { time: arrivalTime, location: `Drop-off at ${destination}`, detail: `Arrived (${distanceKm} km total)` },
    ];
  } else {
    milestones = [
      { time: departureTime, location: `Depart ${origin}`, detail: m === 'train' ? `Boarding at ${origin} Railway Station` : m === 'bus' ? `Boarding at ${origin} Bus Terminus` : `Pickup by ${m.toUpperCase()} in ${origin}` },
      { time: `${pad(Math.floor(mid1Mod / 60))}:${pad(mid1Mod % 60)}`, location: m === 'train' ? 'Major Junction Halt' : 'Highway Refreshment Stop', detail: m === 'train' ? 'Scheduled 5-min intermediate rail junction halt' : 'Scheduled highway refreshment break' },
      { time: `${pad(Math.floor(mid2Mod / 60))}:${pad(mid2Mod % 60)}`, location: `${destination} Approach`, detail: m === 'train' ? 'Outer rail signal approach' : 'Regional highway bypass' },
      { time: arrivalTime, location: `Arrive ${destination}`, detail: nextDay ? 'Safe arrival (+1 Day)' : `Arrival at ${destination}` },
    ];
  }

  return {
    available: true,
    origin,
    destination,
    mode: m,
    distanceKm,
    durationHours,
    durationMinutes,
    durationFormatted: durationHours > 0 ? `${durationHours}h ${durationMinutes}m` : `${durationMinutes} mins`,
    departureTime,
    arrivalTime,
    nextDay,
    arrivalDisplay: nextDay ? `${arrivalTime} (+1 Day)` : arrivalTime,
    corridorName: m === 'flight' ? `${check.originAirport?.code} → ${check.destAirport?.code} Air Corridor` : isLocal ? `${origin.split(',')[0]} City Route` : `${origin.split(',')[0]} – ${destination.split(',')[0]} State Corridor`,
    recommendedModes: check.recommendedModes,
    milestones,
  };
}

app.get('/api/transport/bus-availability', (req, res) => {
  const from = String(req.query.from || 'Chennai');
  const to = String(req.query.to || 'Tiruchendur');
  const oC = req.query.fromLat && req.query.fromLng ? { lat: Number(req.query.fromLat), lng: Number(req.query.fromLng) } : null;
  const dC = req.query.toLat && req.query.toLng ? { lat: Number(req.query.toLat), lng: Number(req.query.toLng) } : null;
  const dist = estimateOneWayKm(from, to, oC, dC);
  const check = validateTransportMode(from, to, 'bus', dist);
  if (!check.available) {
    return res.json({ success: true, available: false, notice: check.reason, recommendedModes: check.recommendedModes, origin: from, destination: to, distanceKm: dist, buses: [] });
  }
  const acTiming = buildTransitTiming(from, to, 'bus', '20:30', oC, dC);
  const udTiming = buildTransitTiming(from, to, 'bus', '06:30', oC, dC);
  const fareUd = Math.max(150, Math.round(acTiming.distanceKm * 1.05));
  const fareAc = Math.max(280, Math.round(acTiming.distanceKm * 1.65));
  res.json({
    success: true,
    available: true,
    origin: from,
    destination: to,
    distanceKm: acTiming.distanceKm,
    buses: [
      {
        id: `bus-setc-ac-${from.slice(0, 3).toLowerCase()}-${to.slice(0, 3).toLowerCase()}`,
        serviceNumber: '512AC',
        operator: 'SETC / State Express',
        busType: 'AC Sleeper (2+1 Berths)',
        origin: from,
        destination: to,
        boardingPoint: `${from.split(',')[0]} Central Bus Terminus`,
        droppingPoint: `${to.split(',')[0]} New Bus Stand`,
        departureTime: '20:30',
        arrivalTime: acTiming.arrivalTime,
        nextDay: acTiming.nextDay,
        durationHours: acTiming.durationHours,
        durationMinutes: acTiming.durationMinutes,
        distanceKm: acTiming.distanceKm,
        fare: fareAc,
        seatsAvailable: 12,
        totalSeats: 30,
        viaRoute: acTiming.corridorName,
        rating: 4.6,
      },
      {
        id: `bus-tnstc-ud-${from.slice(0, 3).toLowerCase()}-${to.slice(0, 3).toLowerCase()}`,
        serviceNumber: '308UD',
        operator: 'TNSTC Ultra Deluxe',
        busType: 'Ultra Deluxe (2+2 Pushback)',
        origin: from,
        destination: to,
        boardingPoint: `${from.split(',')[0]} Central Bus Terminus`,
        droppingPoint: `${to.split(',')[0]} New Bus Stand`,
        departureTime: '06:30',
        arrivalTime: udTiming.arrivalTime,
        nextDay: udTiming.nextDay,
        durationHours: udTiming.durationHours,
        durationMinutes: udTiming.durationMinutes,
        distanceKm: udTiming.distanceKm,
        fare: fareUd,
        seatsAvailable: 19,
        totalSeats: 43,
        viaRoute: udTiming.corridorName,
        rating: 4.4,
      },
    ],
  });
});

app.get('/api/transport/train-availability', (req, res) => {
  const from = String(req.query.from || 'Chennai');
  const to = String(req.query.to || 'Tiruchendur');
  const oC = req.query.fromLat && req.query.fromLng ? { lat: Number(req.query.fromLat), lng: Number(req.query.fromLng) } : null;
  const dC = req.query.toLat && req.query.toLng ? { lat: Number(req.query.toLat), lng: Number(req.query.toLng) } : null;
  const d = estimateOneWayKm(from, to, oC, dC);
  const check = validateTransportMode(from, to, 'train', d);
  if (!check.available) {
    return res.json({ success: true, available: false, notice: check.reason, recommendedModes: check.recommendedModes, origin: from, destination: to, distanceKm: d, trains: [] });
  }
  const sfTiming = buildTransitTiming(from, to, 'train', '15:30', oC, dC);
  const vbTiming = buildTransitTiming(from, to, 'train', '06:00', oC, dC);
  res.json({
    success: true,
    available: true,
    origin: from,
    destination: to,
    distanceKm: d,
    trains: [
      {
        id: `trn-sf-${from.slice(0, 3).toLowerCase()}-${to.slice(0, 3).toLowerCase()}`,
        trainNumber: '12635',
        trainName: `${from.split(',')[0]} - ${to.split(',')[0]} Superfast Express`,
        origin: from,
        destination: to,
        originStation: `${from.split(',')[0]} Junction`,
        destinationStation: `${to.split(',')[0]} Railway Station`,
        departureTime: '15:30',
        arrivalTime: sfTiming.arrivalTime,
        nextDay: sfTiming.nextDay,
        durationHours: sfTiming.durationHours,
        durationMinutes: sfTiming.durationMinutes,
        distanceKm: d,
        runsOn: ['Daily'],
        punctualityIndex: '95% On-Time',
        classes: [
          { code: '2S', name: 'Second Sitting', fare: Math.max(95, Math.round(d * 0.35)), status: 'AVAILABLE', seatsAvailable: 42 },
          { code: 'SL', name: 'Sleeper Class', fare: Math.max(180, Math.round(d * 0.6)), status: 'AVAILABLE', seatsAvailable: 26 },
          { code: '3A', name: '3-Tier AC', fare: Math.max(480, Math.round(d * 1.55)), status: 'AVAILABLE', seatsAvailable: 14 },
          { code: '2A', name: '2-Tier AC', fare: Math.max(780, Math.round(d * 2.1)), status: 'RAC', racCount: 4 },
        ],
      },
      {
        id: `trn-vb-${from.slice(0, 3).toLowerCase()}-${to.slice(0, 3).toLowerCase()}`,
        trainNumber: '20605',
        trainName: `${from.split(',')[0]} - ${to.split(',')[0]} Vande Bharat Express`,
        origin: from,
        destination: to,
        originStation: `${from.split(',')[0]} Central`,
        destinationStation: `${to.split(',')[0]} Junction`,
        departureTime: '06:00',
        arrivalTime: vbTiming.arrivalTime,
        nextDay: false,
        durationHours: Math.max(1, Math.round(vbTiming.durationHours * 0.75)),
        durationMinutes: vbTiming.durationMinutes,
        distanceKm: d,
        runsOn: ['Mon', 'Tue', 'Thu', 'Fri', 'Sat', 'Sun'],
        punctualityIndex: '98% On-Time',
        classes: [
          { code: 'CC', name: 'AC Chair Car', fare: Math.max(650, Math.round(d * 2.25)), status: 'AVAILABLE', seatsAvailable: 34 },
          { code: 'EC', name: 'Exec Chair Car', fare: Math.max(1250, Math.round(d * 4.1)), status: 'AVAILABLE', seatsAvailable: 9 },
        ],
      },
    ],
  });
});

app.get('/api/transport/flight-availability', (req, res) => {
  const from = String(req.query.from || 'Chennai');
  const to = String(req.query.to || 'Madurai');
  const oC = req.query.fromLat && req.query.fromLng ? { lat: Number(req.query.fromLat), lng: Number(req.query.fromLng) } : null;
  const dC = req.query.toLat && req.query.toLng ? { lat: Number(req.query.toLat), lng: Number(req.query.toLng) } : null;
  const d = estimateOneWayKm(from, to, oC, dC);
  const check = validateTransportMode(from, to, 'flight', d);
  if (!check.available) {
    return res.json({
      success: true,
      available: false,
      notice: check.reason,
      recommendedModes: check.recommendedModes,
      origin: from,
      destination: to,
      distanceKm: d,
      flights: [],
    });
  }
  const fTiming = buildTransitTiming(from, to, 'flight', '09:15', oC, dC);
  const oCode = check.originAirport.code;
  const dCode = check.destAirport.code;
  res.json({
    success: true,
    available: true,
    origin: from,
    destination: to,
    originAirport: check.originAirport,
    destinationAirport: check.destAirport,
    distanceKm: d,
    flights: [
      {
        id: `flt-6e-${oCode}-${dCode}`,
        flightNumber: '6E-512',
        airline: 'IndiGo',
        origin: from,
        destination: to,
        originCode: oCode,
        destinationCode: dCode,
        departureTime: '09:15',
        arrivalTime: fTiming.arrivalTime,
        durationHours: fTiming.durationHours,
        durationMinutes: fTiming.durationMinutes,
        stops: `Non-stop (${oCode} → ${dCode})`,
        fare: Math.max(3200, Math.round(d * 6.5 + 1400)),
        seatsAvailable: 11,
      },
      {
        id: `flt-ai-${oCode}-${dCode}`,
        flightNumber: 'AI-539',
        airline: 'Air India',
        origin: from,
        destination: to,
        originCode: oCode,
        destinationCode: dCode,
        departureTime: '17:40',
        arrivalTime: buildTransitTiming(from, to, 'flight', '17:40', oC, dC).arrivalTime,
        durationHours: fTiming.durationHours,
        durationMinutes: fTiming.durationMinutes,
        stops: `Non-stop (${oCode} → ${dCode})`,
        fare: Math.max(3650, Math.round(d * 7.2 + 1650)),
        seatsAvailable: 8,
      },
    ],
  });
});

const RENTAL_FLEET = [
  {
    id: 'rent-scooter-activa',
    name: 'Honda Activa 6G / TVS Jupiter',
    category: 'Two-Wheeler',
    subType: 'Gearless Scooter',
    seats: 2,
    transmission: 'Automatic (Gearless)',
    fuelType: 'Petrol',
    mileageKmPerL: 48,
    fuelPricePerL: 102.5,
    ac: false,
    image: '/images/vehicles/scooter.jpg',
    rating: 4.8,
    reviewsCount: 412,
    hubCities: ['Chennai', 'Pondicherry', 'Goa', 'Madurai', 'Kochi'],
    idealFor: 'Beach proms, local temple circuits & solo/couple city hopping',
    withoutDriver: {
      available: true,
      pricePerDay: 450,
      securityDeposit: 1000,
      freeKmPerDay: 120,
      extraKmRate: 5,
      licenseRequired: 'MCWOG / Two-Wheeler DL',
      note: '2 complimentary ISI helmets included',
    },
    withDriver: {
      available: true,
      pricePerDay: 950,
      driverAllowancePerDay: 500,
      freeKmPerDay: 120,
      extraKmRate: 7,
      driverName: 'Arun Prakash',
      driverRating: 4.8,
      driverLanguages: ['Tamil', 'English'],
      driverBadge: 'Verified City Pillion Guide',
      note: 'Zero deposit; local scout rides with you to hidden spots',
    },
  },
  {
    id: 'rent-ev-scooter',
    name: 'Ather 450X / Ola S1 Pro (EV Scooter)',
    category: 'Two-Wheeler',
    subType: 'Electric Scooter',
    seats: 2,
    transmission: 'Automatic EV',
    fuelType: 'Electric',
    mileageKmPerL: 110,
    fuelPricePerL: 18,
    ac: false,
    image: '/images/vehicles/scooter.jpg',
    rating: 4.85,
    reviewsCount: 196,
    hubCities: ['Chennai', 'Bengaluru', 'Pondicherry', 'Coimbatore'],
    idealFor: 'Silent eco-friendly city sightseeing & Auroville lanes',
    withoutDriver: {
      available: true,
      pricePerDay: 550,
      securityDeposit: 1500,
      freeKmPerDay: 100,
      extraKmRate: 4,
      licenseRequired: 'Two-Wheeler DL',
      note: 'Fast charger & 2 helmets included; ~110 km true range per charge',
    },
    withDriver: {
      available: true,
      pricePerDay: 1050,
      driverAllowancePerDay: 500,
      freeKmPerDay: 100,
      extraKmRate: 6,
      driverName: 'Praveen R.',
      driverRating: 4.9,
      driverLanguages: ['Tamil', 'English'],
      driverBadge: 'Eco Tour Rider',
      note: 'Zero fuel hassle; rider handles charging stops & local routing',
    },
  },
  {
    id: 'rent-bike-pulsar',
    name: 'Bajaj Pulsar 150 / Yamaha FZ-S',
    category: 'Two-Wheeler',
    subType: 'Street Motorcycle',
    seats: 2,
    transmission: '5-Speed Manual',
    fuelType: 'Petrol',
    mileageKmPerL: 42,
    fuelPricePerL: 102.5,
    ac: false,
    image: '/images/vehicles/bike.jpg',
    rating: 4.75,
    reviewsCount: 328,
    hubCities: ['Chennai', 'Coimbatore', 'Madurai', 'Trichy', 'Bengaluru'],
    idealFor: 'Weekend ECR rides, college getaways & nimble highway cruising',
    withoutDriver: {
      available: true,
      pricePerDay: 650,
      securityDeposit: 1500,
      freeKmPerDay: 150,
      extraKmRate: 6,
      licenseRequired: 'MCWG (Geared Bike DL)',
      note: 'Disc brakes, phone mount & 2 ISI helmets included',
    },
    withDriver: {
      available: true,
      pricePerDay: 1200,
      driverAllowancePerDay: 550,
      freeKmPerDay: 150,
      extraKmRate: 8,
      driverName: 'Dinesh V.',
      driverRating: 4.8,
      driverLanguages: ['Tamil', 'English', 'Hindi'],
      driverBadge: 'Verified City & ECR Rider',
      note: 'Great for pillion food trails & temple photography circuits',
    },
  },
  {
    id: 'rent-cruiser-enfield',
    name: 'Royal Enfield Classic 350 / Himalayan',
    category: 'Two-Wheeler',
    subType: 'Cruiser & Hill Touring Bike',
    seats: 2,
    transmission: '5-Speed Manual',
    fuelType: 'Petrol',
    mileageKmPerL: 32,
    fuelPricePerL: 102.5,
    ac: false,
    image: '/images/vehicles/cruiser.jpg',
    rating: 4.92,
    reviewsCount: 540,
    hubCities: ['Coimbatore', 'Ooty', 'Kodaikanal', 'Munnar', 'Bengaluru', 'Goa'],
    idealFor: 'Nilgiri hairpins, Coorg estates, coastal highways & solo expeditions',
    withoutDriver: {
      available: true,
      pricePerDay: 1250,
      securityDeposit: 3000,
      freeKmPerDay: 200,
      extraKmRate: 9,
      licenseRequired: 'MCWG (Min 1 yr DL)',
      note: 'Saddle stay, bungee cords & Dual-Channel ABS included',
    },
    withDriver: {
      available: true,
      pricePerDay: 1950,
      driverAllowancePerDay: 700,
      freeKmPerDay: 200,
      extraKmRate: 11,
      driverName: 'Vikram S.',
      driverRating: 4.9,
      driverLanguages: ['Tamil', 'English'],
      driverBadge: 'Nilgiri Ghat Touring Marshal',
      note: 'Experienced mountain rider for scenic pillion ghat photography',
    },
  },
  {
    id: 'rent-auto-tuktuk',
    name: 'Bajaj RE / Piaggio Passenger Auto',
    category: 'Auto / Tuk-Tuk',
    subType: 'Three-Wheeler Tuk-Tuk',
    seats: 3,
    transmission: '4-Speed Handlebar',
    fuelType: 'CNG / Petrol',
    mileageKmPerL: 32,
    fuelPricePerL: 92,
    ac: false,
    image: '/images/vehicles/auto.jpg',
    rating: 4.7,
    reviewsCount: 285,
    hubCities: ['Madurai', 'Chennai', 'Kanchipuram', 'Thanjavur', 'Pondicherry'],
    idealFor: 'Heritage old-town alleys, shopping bazaars & temple circuits',
    withoutDriver: {
      available: true,
      pricePerDay: 750,
      securityDeposit: 2000,
      freeKmPerDay: 120,
      extraKmRate: 8,
      licenseRequired: 'Valid 3W-NT / LMV DL',
      note: 'Tourist tuk-tuk briefing & weather curtains included',
    },
    withDriver: {
      available: true,
      pricePerDay: 1250,
      driverAllowancePerDay: 500,
      freeKmPerDay: 120,
      extraKmRate: 10,
      driverName: 'Murugan K.',
      driverRating: 4.9,
      driverLanguages: ['Tamil', 'English'],
      driverBadge: 'Heritage Bazaar Specialist',
      note: 'Wait-and-explore all day at temples, ghats & street markets',
    },
  },
  {
    id: 'rent-hatchback-swift',
    name: 'Maruti Swift / Hyundai i20 (AC Hatchback)',
    category: 'Cars & Sedans',
    subType: 'Compact AC Hatchback',
    seats: 4,
    transmission: 'Manual / AMT',
    fuelType: 'Petrol',
    mileageKmPerL: 18,
    fuelPricePerL: 102.5,
    ac: true,
    image: '/images/vehicles/mini.jpg',
    rating: 4.82,
    reviewsCount: 620,
    hubCities: ['Chennai', 'Bengaluru', 'Madurai', 'Coimbatore', 'Kochi'],
    idealFor: 'Small families, couples & easy parking in hill-town markets',
    withoutDriver: {
      available: true,
      pricePerDay: 1450,
      securityDeposit: 3500,
      freeKmPerDay: 220,
      extraKmRate: 11,
      licenseRequired: 'LMV Driving License',
      note: 'FASTag enabled, chilled AC & CarPlay/Android Auto',
    },
    withDriver: {
      available: true,
      pricePerDay: 2250,
      driverAllowancePerDay: 600,
      freeKmPerDay: 220,
      extraKmRate: 13,
      driverName: 'Senthil Nathan',
      driverRating: 4.85,
      driverLanguages: ['Tamil', 'English'],
      driverBadge: 'Verified City & Intercity Driver',
      note: 'Zero security deposit; driver manages traffic & parking',
    },
  },
  {
    id: 'rent-sedan-city',
    name: 'Honda City / Maruti Dzire (Executive Sedan)',
    category: 'Cars & Sedans',
    subType: 'AC Highway Sedan',
    seats: 4,
    transmission: 'Automatic CVT / Manual',
    fuelType: 'Petrol',
    mileageKmPerL: 16,
    fuelPricePerL: 102.5,
    ac: true,
    image: '/images/vehicles/sedan.jpg',
    rating: 4.88,
    reviewsCount: 490,
    hubCities: ['Chennai', 'Bengaluru', 'Coimbatore', 'Trichy', 'Madurai', 'Goa'],
    idealFor: 'Long highway runs, airport transfers & plush rear-seat legroom',
    withoutDriver: {
      available: true,
      pricePerDay: 1950,
      securityDeposit: 4500,
      freeKmPerDay: 250,
      extraKmRate: 13,
      licenseRequired: 'LMV Driving License',
      note: 'Spacious 506L boot, cruise control & 24/7 roadside assistance',
    },
    withDriver: {
      available: true,
      pricePerDay: 2850,
      driverAllowancePerDay: 650,
      freeKmPerDay: 250,
      extraKmRate: 15,
      driverName: 'Karthik M.',
      driverRating: 4.92,
      driverLanguages: ['Tamil', 'English', 'Hindi'],
      driverBadge: 'Verified Highway Chauffeur',
      note: 'Zero deposit; smooth NH44/NH48 intercity chauffeur service',
    },
  },
  {
    id: 'rent-ev-nexon',
    name: 'Tata Nexon EV Max / MG ZS EV',
    category: 'EV & Luxury',
    subType: 'Electric Compact SUV',
    seats: 5,
    transmission: 'Single-Speed Automatic',
    fuelType: 'Electric',
    mileageKmPerL: 320,
    fuelPricePerL: 95,
    ac: true,
    image: '/images/vehicles/ev.jpg',
    rating: 4.9,
    reviewsCount: 184,
    hubCities: ['Chennai', 'Bengaluru', 'Coimbatore', 'Kochi', 'Mysuru'],
    idealFor: 'Zero-tailpipe eco trips with CCS2 fast-charging highway access',
    withoutDriver: {
      available: true,
      pricePerDay: 2400,
      securityDeposit: 5000,
      freeKmPerDay: 250,
      extraKmRate: 12,
      licenseRequired: 'LMV Driving License',
      note: 'RFID Zeon/Tata Power charger card pre-loaded',
    },
    withDriver: {
      available: true,
      pricePerDay: 3300,
      driverAllowancePerDay: 650,
      freeKmPerDay: 250,
      extraKmRate: 14,
      driverName: 'Ramesh Babu',
      driverRating: 4.9,
      driverLanguages: ['Tamil', 'English'],
      driverBadge: 'EV Route Planner Chauffeur',
      note: 'Whisper-quiet cabin; driver schedules fast charging at coffee stops',
    },
  },
  {
    id: 'rent-suv-innova',
    name: 'Toyota Innova Crysta / Hycross (7-Seater)',
    category: 'SUV & 4x4',
    subType: '7-Seater Family MUV',
    seats: 7,
    transmission: 'Automatic / 6-Speed Manual',
    fuelType: 'Diesel',
    mileageKmPerL: 13,
    fuelPricePerL: 94.2,
    ac: true,
    image: '/images/vehicles/suv.jpg',
    rating: 4.95,
    reviewsCount: 745,
    hubCities: ['Chennai', 'Ooty', 'Kodaikanal', 'Munnar', 'Madurai', 'Rameswaram', 'Bengaluru'],
    idealFor: 'Joint family vacations, roof-carrier luggage & 36-hairpin Ooty ghats',
    withoutDriver: {
      available: true,
      pricePerDay: 2950,
      securityDeposit: 6000,
      freeKmPerDay: 250,
      extraKmRate: 16,
      licenseRequired: 'LMV Driving License',
      note: 'Captain seats, dual-zone rear AC & luggage carrier option',
    },
    withDriver: {
      available: true,
      pricePerDay: 3950,
      driverAllowancePerDay: 750,
      freeKmPerDay: 250,
      extraKmRate: 18,
      driverName: 'Selvamani R.',
      driverRating: 4.95,
      driverLanguages: ['Tamil', 'English', 'Malayalam'],
      driverBadge: 'Nilgiri & Kodaikanal Ghat Veteran',
      note: 'Zero deposit; top-rated mountain family driver (11+ yrs exp)',
    },
  },
  {
    id: 'rent-jeep-thar',
    name: 'Mahindra Thar 4x4 Hard-Top (Off-Road Jeep)',
    category: 'SUV & 4x4',
    subType: '4x4 Adventure SUV',
    seats: 4,
    transmission: '4x4 Automatic / Manual',
    fuelType: 'Diesel',
    mileageKmPerL: 12,
    fuelPricePerL: 94.2,
    ac: true,
    image: '/images/vehicles/jeep.jpg',
    rating: 4.93,
    reviewsCount: 310,
    hubCities: ['Ooty', 'Munnar', 'Coorg', 'Wayanad', 'Coimbatore', 'Goa'],
    idealFor: 'Tea plantation estates, Kolli Hills, Dhanushkodi dunes & misty trails',
    withoutDriver: {
      available: true,
      pricePerDay: 3400,
      securityDeposit: 7500,
      freeKmPerDay: 220,
      extraKmRate: 18,
      licenseRequired: 'LMV DL (Age 21+)',
      note: '4H/4L transfer case, all-terrain tyres & dashcam equipped',
    },
    withDriver: {
      available: true,
      pricePerDay: 4400,
      driverAllowancePerDay: 800,
      freeKmPerDay: 220,
      extraKmRate: 20,
      driverName: 'Bala Krishnan',
      driverRating: 4.9,
      driverLanguages: ['Tamil', 'English'],
      driverBadge: 'Estate & 4x4 Trail Expert',
      note: 'Local off-road marshal knows private viewpoints & safe estate tracks',
    },
  },
  {
    id: 'rent-luxury-sedan',
    name: 'Mercedes-Benz E-Class / Toyota Camry',
    category: 'EV & Luxury',
    subType: 'VIP Luxury Sedan',
    seats: 4,
    transmission: '9G-Tronic Automatic',
    fuelType: 'Petrol / Hybrid',
    mileageKmPerL: 11,
    fuelPricePerL: 102.5,
    ac: true,
    image: '/images/vehicles/luxury.jpg',
    rating: 4.98,
    reviewsCount: 118,
    hubCities: ['Chennai', 'Bengaluru', 'Kochi', 'Coimbatore'],
    idealFor: 'Honeymoons, VIP airport pickups, heritage palace stays & weddings',
    withoutDriver: {
      available: true,
      pricePerDay: 7500,
      securityDeposit: 15000,
      freeKmPerDay: 200,
      extraKmRate: 38,
      licenseRequired: 'LMV DL + Passport/Govt ID',
      note: 'Comprehensive zero-dep cover & chilled minibar water',
    },
    withDriver: {
      available: true,
      pricePerDay: 8900,
      driverAllowancePerDay: 1200,
      freeKmPerDay: 200,
      extraKmRate: 42,
      driverName: 'Anand Raj',
      driverRating: 5.0,
      driverLanguages: ['English', 'Tamil', 'Hindi'],
      driverBadge: 'Uniformed VIP Chauffeur',
      note: 'White-glove hospitality, flight tracking & door-to-door concierge',
    },
  },
  {
    id: 'rent-tempo-traveller',
    name: 'Force Tempo Traveller (12-Seater AC)',
    category: 'Tempo & Buses',
    subType: 'Group Tourist Van',
    seats: 12,
    transmission: 'Manual Van',
    fuelType: 'Diesel',
    mileageKmPerL: 9,
    fuelPricePerL: 94.2,
    ac: true,
    image: '/images/vehicles/tempo.jpg',
    rating: 4.89,
    reviewsCount: 390,
    hubCities: ['Chennai', 'Madurai', 'Trichy', 'Coimbatore', 'Rameswaram', 'Bengaluru'],
    idealFor: 'Navagraha temple circuits, friend reunions & corporate offsites',
    withoutDriver: {
      available: true,
      pricePerDay: 3800,
      securityDeposit: 8000,
      freeKmPerDay: 250,
      extraKmRate: 20,
      licenseRequired: 'LMV / Light Commercial Van DL',
      note: 'Pushback Maharaja seats, LED TV & large overhead luggage rack',
    },
    withDriver: {
      available: true,
      pricePerDay: 4800,
      driverAllowancePerDay: 850,
      freeKmPerDay: 250,
      extraKmRate: 22,
      driverName: 'Manikandan T.',
      driverRating: 4.9,
      driverLanguages: ['Tamil', 'English', 'Hindi'],
      driverBadge: 'Pilgrimage & Group Tour Specialist',
      note: 'Zero deposit; experienced temple-timing & outstation coordinator',
    },
  },
  {
    id: 'rent-minibus-26',
    name: '26-Seater AC Luxury Tourist Mini Bus',
    category: 'Tempo & Buses',
    subType: 'Tourist Mini Coach',
    seats: 26,
    transmission: 'Air-Suspension Coach',
    fuelType: 'Diesel',
    mileageKmPerL: 6.5,
    fuelPricePerL: 94.2,
    ac: true,
    image: '/images/vehicles/minibus.jpg',
    rating: 4.87,
    reviewsCount: 165,
    hubCities: ['Chennai', 'Madurai', 'Coimbatore', 'Trichy', 'Salem'],
    idealFor: 'Extended family weddings, college tours & multi-city pilgrimages',
    withoutDriver: {
      available: false,
      pricePerDay: 0,
      securityDeposit: 0,
      freeKmPerDay: 250,
      extraKmRate: 0,
      licenseRequired: 'Heavy PSV Badge Required',
      note: 'Available With Driver Only per commercial passenger vehicle safety rules',
    },
    withDriver: {
      available: true,
      pricePerDay: 7800,
      driverAllowancePerDay: 1100,
      freeKmPerDay: 250,
      extraKmRate: 34,
      driverName: 'Pandi Durai',
      driverRating: 4.9,
      driverLanguages: ['Tamil', 'English', 'Hindi'],
      driverBadge: 'Licensed PSV Heavy Coach Driver',
      note: 'Includes driver + cleaner bata; recliner seats, PA mic & huge luggage hold',
    },
  },
];

app.get('/api/rentals', (req, res) => {
  const driverMode = String(req.query.driverMode || 'all').toLowerCase();
  const category = String(req.query.category || 'all').toLowerCase();
  const q = String(req.query.q || '').trim().toLowerCase();

  const filtered = RENTAL_FLEET.filter((v) => {
    if (driverMode === 'without_driver' && !v.withoutDriver?.available) return false;
    if (driverMode === 'with_driver' && !v.withDriver?.available) return false;
    if (category && category !== 'all' && v.category.toLowerCase() !== category) return false;
    if (q) {
      const hay = `${v.name} ${v.category} ${v.subType} ${v.fuelType} ${v.idealFor} ${(v.hubCities || []).join(' ')}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });

  res.json({
    total: filtered.length,
    driverModes: ['without_driver', 'with_driver'],
    categories: ['All', 'Two-Wheeler', 'Auto / Tuk-Tuk', 'Cars & Sedans', 'SUV & 4x4', 'EV & Luxury', 'Tempo & Buses'],
    rentals: filtered,
  });
});

app.get('/api/transport/local-availability', (_req, res) => {
  const localTransports = partners.filter((p) => ['BIKE_TAXI', 'CAB_OPERATOR'].includes(p.partnerCategory));
  res.json({ localTransports, vehicles: localTransports });
});

app.post('/api/transport/calculate-time', (req, res) => {
  const { origin = 'Chennai', destination = 'Tiruchendur', mode = 'bus', departureTime = '06:30', originCoords = null, destCoords = null } = req.body || {};
  const timing = buildTransitTiming(origin, destination, mode, departureTime, originCoords, destCoords);
  res.json({ success: true, timing, ...timing });
});

app.post('/api/transport/book-ticket', (req, res) => {
  const mode = String(req.body?.mode || 'bus').toLowerCase();
  const pnr = mode === 'train'
    ? `SR-${req.body?.serviceNumber || '12635'}-${Math.floor(10000 + Math.random() * 90000)}`
    : `TN-SETC-${Math.floor(100000 + Math.random() * 900000)}`;
  res.status(201).json({
    success: true,
    pnr,
    ticketNumber: pnr,
    booking: {
      id: `tkt-${Date.now()}`,
      bookingReference: `TRN-${Date.now().toString().slice(-6)}`,
      pnr,
      ticketNumber: pnr,
      ...req.body,
      status: 'CONFIRMED',
      bookedAt: new Date().toISOString(),
    },
  });
});

app.get('/api/food/restaurants/:id', (req, res) => {
  res.json({ restaurant: partners.find((p) => p.id === req.params.id) || partners[3], menu: [] });
});

app.post('/api/food/order', (req, res) => {
  res.status(201).json({ success: true, orderReference: `TN-FOOD-${Math.floor(1000 + Math.random() * 9000)}`, order: req.body });
});

app.get('/api/support/faqs', (_req, res) => {
  res.json({
    faqs: [
      { id: 'faq-1', category: 'Bookings & Rides', question: 'How do I track my assigned cab or bike taxi driver?', answer: 'Open My Bookings to view live driver status and updates.' },
      { id: 'faq-2', category: 'Wallet & Refunds', question: 'How does the TripNest Travel Wallet work?', answer: 'Top up demo credits in Profile & Wallet for 1-click booking checkout.' },
    ],
  });
});

app.get('/api/support/emergency-contacts', (_req, res) => {
  res.json({
    contacts: [
      { name: 'TTDC 24/7 Tourist Support', phone: '1800-425-31111', type: 'Toll-Free Helpline', icon: 'Headphones' },
      { name: 'TripNest Priority Support WhatsApp', phone: '+91 93457 25198', type: 'Instant Chat Help', icon: 'MessageSquare' },
      { name: 'Tamil Nadu Police', phone: '100', type: 'Emergency', icon: 'Shield' },
      { name: 'Medical Ambulance', phone: '108', type: 'Emergency', icon: 'HeartPulse' },
    ],
  });
});

app.get('/api/support/tickets', (_req, res) => res.json({ tickets: supportTickets }));
app.post('/api/support/tickets', (req, res) => {
  const body = req.body || {};
  const now = new Date().toISOString();
  const ticketReference = `TN-SUP-${Math.floor(100000 + Math.random() * 900000)}`;
  const userName = body.contactName || body.userName || 'Traveler';
  const ticket = {
    id: `tkt-${Date.now()}`,
    ticketReference,
    userId: body.userId || 'usr-customer',
    userName,
    userEmail: body.contactEmail || body.userEmail || '',
    userPhone: body.contactPhone || body.userPhone || '',
    category: body.category || 'GENERAL',
    categoryLabel: body.categoryLabel || body.category || 'General Inquiry',
    subject: body.subject || 'Traveler Support Request',
    description: body.description || '',
    bookingReference: body.bookingReference || null,
    priority: String(body.priority || 'MEDIUM').toUpperCase(),
    status: 'OPEN',
    assignedAgent: 'TripNest 24/7 Support Team',
    messages: [
      {
        id: `msg-${Date.now()}-1`,
        sender: 'CUSTOMER',
        senderName: userName,
        text: body.description || body.subject || 'Support request submitted',
        timestamp: now,
        createdAt: now,
      },
    ],
    createdAt: now,
    updatedAt: now,
  };
  supportTickets.unshift(ticket);
  addAudit('TICKET_CREATED', body.contactEmail || userName, `Raised ${ticketReference}: ${ticket.subject}`);
  io.emit('new_ticket_received', ticket);
  res.status(201).json({ ticket });
});

const customerNotifications = [];

function pushCustomerNotification({ userId = null, userEmail = '', title, message, type = 'info', ticketId = null, ticketReference = null, messageId = null }) {
  const notif = {
    id: messageId ? `srv-notif-${messageId}` : `srv-notif-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    userId: userId || null,
    userEmail: String(userEmail || '').toLowerCase(),
    title,
    message,
    type,
    ticketId,
    ticketReference,
    messageId,
    time: 'Just now',
    read: false,
    createdAt: new Date().toISOString(),
  };
  if (!customerNotifications.some((n) => n.id === notif.id)) {
    customerNotifications.unshift(notif);
  }
  io.emit('customer_notification', notif);
  return notif;
}

function findOrUpsertTicket(id, ticketData = null) {
  let ticket = supportTickets.find((t) => t.id === id || t.ticketReference === id);
  if (!ticket && ticketData && (ticketData.id || ticketData.ticketReference)) {
    const now = new Date().toISOString();
    ticket = {
      id: ticketData.id || id,
      ticketReference: ticketData.ticketReference || id,
      userId: ticketData.userId || 'usr-customer',
      userName: ticketData.userName || ticketData.contactName || 'Traveler',
      userEmail: ticketData.userEmail || ticketData.contactEmail || '',
      userPhone: ticketData.userPhone || ticketData.contactPhone || '',
      category: ticketData.category || 'GENERAL',
      categoryLabel: ticketData.categoryLabel || ticketData.category || 'General Inquiry',
      subject: ticketData.subject || 'Support Ticket',
      description: ticketData.description || '',
      bookingReference: ticketData.bookingReference || null,
      priority: ticketData.priority || 'MEDIUM',
      status: ticketData.status || 'OPEN',
      assignedAgent: ticketData.assignedAgent || 'TripNest 24/7 Support Team',
      messages: Array.isArray(ticketData.messages) ? [...ticketData.messages] : [],
      createdAt: ticketData.createdAt || now,
      updatedAt: now,
    };
    supportTickets.unshift(ticket);
  }
  return ticket;
}

app.get('/api/notifications', (req, res) => {
  const user = getAuthUser(req);
  const qEmail = String(req.query.email || user?.email || '').toLowerCase();
  const qUserId = String(req.query.userId || user?.id || '');
  const qRole = String(req.query.role || user?.role || 'GUEST').toUpperCase();
  const qTicketIds = String(req.query.ticketIds || '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  const isCustOrGuest = !qUserId || qRole === 'CUSTOMER' || qRole === 'GUEST';
  const list = customerNotifications.filter((n) => {
    if (qTicketIds.length > 0 && ((n.ticketId && qTicketIds.includes(n.ticketId)) || (n.ticketReference && qTicketIds.includes(n.ticketReference)))) return true;
    if (!qUserId && !qEmail) return true;
    if (!n.userId && !n.userEmail) return true;
    if (qUserId && n.userId === qUserId) return true;
    if (qEmail && n.userEmail === qEmail) return true;
    const isGenericCustomerNotif = !n.userId || n.userId === 'usr-customer' || n.userId === 'usr-local-cust' || String(n.userId).startsWith('usr-guest-');
    if (isCustOrGuest && isGenericCustomerNotif) return true;
    return false;
  });
  res.json({ notifications: list });
});

app.post('/api/notifications/read', (req, res) => {
  const { id } = req.body || {};
  customerNotifications.forEach((n) => {
    if (!id || n.id === id) n.read = true;
  });
  res.json({ success: true });
});

app.post('/api/support/tickets/:id/messages', (req, res) => {
  const ticket = findOrUpsertTicket(req.params.id, req.body?.ticketData);
  if (!ticket) return res.status(404).json({ error: 'Ticket not found' });
  const now = new Date().toISOString();
  ticket.messages.push({
    id: `msg-${Date.now()}`,
    sender: req.body?.sender || 'CUSTOMER',
    senderName: req.body?.senderName || 'Traveler',
    text: req.body?.text || '',
    timestamp: now,
    createdAt: now,
  });
  ticket.updatedAt = now;
  io.emit('ticket_updated', ticket);
  res.json({ ticket });
});

app.get('/api/admin/tickets', (req, res) => {
  const user = getAuthUser(req);
  if (!user || user.role !== 'ADMIN') return res.status(403).json({ error: 'Admin access required' });
  const status = req.query.status;
  const list = status && status !== 'ALL' ? supportTickets.filter((t) => t.status === status) : supportTickets;
  res.json({ tickets: list });
});

app.post('/api/admin/tickets/:id/status', (req, res) => {
  const user = getAuthUser(req);
  if (!user || user.role !== 'ADMIN') return res.status(403).json({ error: 'Admin access required' });
  const ticket = findOrUpsertTicket(req.params.id, req.body?.ticketData);
  if (!ticket) return res.status(404).json({ error: 'Ticket not found' });
  ticket.status = String(req.body?.status || 'IN_PROGRESS').toUpperCase();
  ticket.updatedAt = new Date().toISOString();
  addAudit('TICKET_STATUS_UPDATED', user.email, `${ticket.ticketReference} -> ${ticket.status}`);
  const notification = pushCustomerNotification({
    userId: ticket.userId,
    userEmail: ticket.userEmail,
    title: `Support Ticket ${ticket.ticketReference} ${ticket.status}`,
    message: `Your support request "${ticket.subject}" is now ${ticket.status}.`,
    type: ticket.status === 'RESOLVED' ? 'success' : 'info',
    ticketId: ticket.id,
    ticketReference: ticket.ticketReference,
  });
  io.emit('ticket_updated', ticket);
  res.json({ ticket, notification });
});

app.post('/api/admin/tickets/:id/reply', (req, res) => {
  const user = getAuthUser(req);
  if (!user || user.role !== 'ADMIN') return res.status(403).json({ error: 'Admin access required' });
  const ticket = findOrUpsertTicket(req.params.id, req.body?.ticketData);
  if (!ticket) return res.status(404).json({ error: 'Ticket not found' });
  const now = new Date().toISOString();
  const text = String(req.body?.text || '').trim();
  if (!text) return res.status(400).json({ error: 'Reply text is required' });
  const msgId = `msg-${Date.now()}`;
  ticket.messages.push({
    id: msgId,
    sender: 'ADMIN',
    senderName: user.name || 'TripNest Master Admin',
    text,
    timestamp: now,
    createdAt: now,
  });
  if (ticket.status === 'OPEN') ticket.status = 'IN_PROGRESS';
  ticket.updatedAt = now;
  addAudit('TICKET_ADMIN_REPLY', user.email, `Replied to ${ticket.ticketReference}`);
  const notification = pushCustomerNotification({
    userId: ticket.userId,
    userEmail: ticket.userEmail,
    title: `Support Reply (${ticket.ticketReference})`,
    message: `${user.name || 'Support Team'}: "${text.slice(0, 120)}"`,
    type: 'info',
    ticketId: ticket.id,
    ticketReference: ticket.ticketReference,
    messageId: msgId,
  });
  io.emit('ticket_updated', ticket);
  res.json({ ticket, notification });
});

// --- Partner Portal ---
app.get('/api/partner/dashboard', (req, res) => {
  const user = getAuthUser(req);
  if (!user || user.role !== 'PARTNER') return res.status(403).json({ error: 'Partner access required' });
  const partner = partners.find((p) => p.id === user.partnerId) || partners[0];
  const orders = bookings.filter((b) => b.partnerId === partner.id);
  const activeOrders = orders.filter((o) => o.status !== 'CANCELLED' && o.status !== 'REJECTED');
  const grossOrderVolume = activeOrders.reduce((s, o) => s + Number(o.totalAmount || o.amount || 0), 0);
  const totalCommissionDeducted = activeOrders.reduce((s, o) => s + Number(o.commissionAmount || 0), 0);
  const netRealizedFromOrders = orders
    .filter((o) => o.payoutCredited)
    .reduce((s, o) => s + Number(o.partnerPayoutAmount ?? o.partnerNetPayout ?? 0), 0);
  const pendingPayoutAmount = orders
    .filter((o) => !o.payoutCredited && o.status !== 'CANCELLED' && o.status !== 'REJECTED')
    .reduce((s, o) => s + Number(o.partnerPayoutAmount ?? o.partnerNetPayout ?? 0), 0);
  const defaultCommissionRate = getCommissionPercent(partner.partnerCategory);

  res.json({
    partner: {
      ...partner,
      email: user.email,
      commissionRate: defaultCommissionRate,
      earningsSummary: {
        grossOrderVolume,
        totalCommissionDeducted,
        netRealizedFromOrders,
        pendingPayoutAmount,
      },
    },
    orders,
    counts: {
      total: orders.length,
      newRequests: orders.filter((o) => ['PENDING_ACCEPTANCE', 'PENDING', 'NEW'].includes(o.status)).length,
      accepted: orders.filter((o) => ['ACCEPTED', 'CONFIRMED'].includes(o.status)).length,
      inProgress: orders.filter((o) => o.status === 'IN_PROGRESS').length,
      completed: orders.filter((o) => o.status === 'COMPLETED').length,
      cancelled: orders.filter((o) => ['CANCELLED', 'REJECTED'].includes(o.status)).length,
    },
  });
});

app.post('/api/partner/availability', (req, res) => {
  const user = getAuthUser(req);
  if (!user || user.role !== 'PARTNER') return res.status(403).json({ error: 'Partner access required' });
  const partner = partners.find((p) => p.id === user.partnerId);
  if (partner) partner.isAvailable = Boolean(req.body?.isAvailable);
  const isAvailable = Boolean(partner?.isAvailable);
  res.json({
    partner,
    isAvailable,
    message: isAvailable ? 'You are now Online and accepting new requests.' : 'You are now Offline (paused).',
  });
});

function updatePartnerOrderStatus(req, res, status) {
  const user = getAuthUser(req);
  if (!user || user.role !== 'PARTNER') return res.status(403).json({ error: 'Partner access required' });
  const order = bookings.find((b) => b.id === req.params.id && b.partnerId === user.partnerId);
  if (!order) return res.status(404).json({ error: 'Order not found in partner scope' });
  order.status = status;
  if (req.body?.quotationNotes) order.quotationNotes = req.body.quotationNotes;
  if (req.body?.reason) order.rejectionReason = req.body.reason;

  let netEarningsAdded = 0;
  if ((status === 'ACCEPTED' || status === 'CONFIRMED' || status === 'COMPLETED') && !order.payoutCredited) {
    const partner = partners.find((p) => p.id === order.partnerId);
    const amount = Number(order.totalAmount || order.amount || 0);
    const commRate = order.commissionRate ?? getCommissionPercent(order.orderType);
    const commAmt = order.commissionAmount ?? Math.round((amount * commRate) / 100);
    const net = order.partnerPayoutAmount ?? order.partnerNetPayout ?? Math.max(0, amount - commAmt);
    order.commissionRate = commRate;
    order.commissionAmount = commAmt;
    order.partnerNetPayout = net;
    order.partnerPayoutAmount = net;
    order.payoutCredited = true;
    netEarningsAdded = net;
    if (partner) {
      partner.todayEarnings = Number(partner.todayEarnings || 0) + net;
      partner.totalEarnings = Number(partner.totalEarnings || 0) + net;
    }
    addAudit(`ORDER_${status}`, user.email, `${order.bookingReference}: Gross ₹${amount}, Commission (${commRate}%) ₹${commAmt}, Partner Net ₹${net}`);
  } else {
    addAudit(`ORDER_${status}`, user.email, `${order.bookingReference} -> ${status}`);
  }

  const customerUser = users.find((u) => u.id === order.userId);
  pushCustomerNotification({
    userId: order.userId,
    userEmail: customerUser?.email || '',
    title: `Booking ${order.bookingReference} ${status}`,
    message: `${order.providerName || 'TripNest Partner'} updated "${order.title}" to ${status}.`,
    type: status === 'CANCELLED' ? 'warning' : 'success',
  });
  io.emit('booking_status_changed', order);
  res.json({ order, netEarningsAdded });
}

app.post('/api/partner/orders/:id/accept', (req, res) => updatePartnerOrderStatus(req, res, 'ACCEPTED'));
app.post('/api/partner/orders/:id/reject', (req, res) => updatePartnerOrderStatus(req, res, 'CANCELLED'));
app.post('/api/partner/orders/:id/start', (req, res) => updatePartnerOrderStatus(req, res, 'IN_PROGRESS'));
app.post('/api/partner/orders/:id/complete', (req, res) => updatePartnerOrderStatus(req, res, 'COMPLETED'));

// --- Admin Portal ---
app.get('/api/admin/metrics', (req, res) => {
  const user = getAuthUser(req);
  if (!user || user.role !== 'ADMIN') return res.status(403).json({ error: 'Admin access required' });
  const activeOrders = bookings.filter((b) => b.status !== 'CANCELLED');
  const grossBookingValue = activeOrders.reduce((s, b) => s + Number(b.totalAmount || b.amount || 0), 0);
  const platformCommission = activeOrders.reduce((s, b) => {
    const amt = Number(b.totalAmount || b.amount || 0);
    const comm = b.commissionAmount ?? Math.round((amt * getCommissionPercent(b.orderType)) / 100);
    return s + comm;
  }, 0);
  const categoryVolume = bookings.reduce((acc, b) => {
    acc[b.orderType] = (acc[b.orderType] || 0) + 1;
    return acc;
  }, {});
  res.json({
    financials: { grossBookingValue, platformCommission, partnerPayouts: grossBookingValue - platformCommission },
    partners: {
      total: partners.length,
      active: partners.filter((p) => p.verificationStatus === 'VERIFIED').length,
      pending: partners.filter((p) => p.verificationStatus === 'PENDING').length,
    },
    orders: {
      total: bookings.length,
      pending: bookings.filter((b) => b.status === 'PENDING').length,
      completed: bookings.filter((b) => b.status === 'COMPLETED').length,
    },
    categoryVolume,
    commissionRates,
  });
});

app.get('/api/admin/partners', (req, res) => {
  const user = getAuthUser(req);
  if (!user || user.role !== 'ADMIN') return res.status(403).json({ error: 'Admin access required' });
  const status = req.query.status;
  const list = status ? partners.filter((p) => p.verificationStatus === status) : partners;
  res.json({ partners: list });
});

app.post('/api/admin/partners/:id/verify', (req, res) => {
  const user = getAuthUser(req);
  if (!user || user.role !== 'ADMIN') return res.status(403).json({ error: 'Admin access required' });
  const partner = partners.find((p) => p.id === req.params.id);
  if (!partner) return res.status(404).json({ error: 'Partner not found' });
  partner.verificationStatus = req.body?.status || 'VERIFIED';
  partner.rejectionReason = req.body?.rejectionReason || '';
  addAudit('PARTNER_VERIFIED', user.email, `${partner.businessName} -> ${partner.verificationStatus}`);
  io.emit('partner_verification_result', partner);
  res.json({ partner });
});

app.get('/api/admin/orders', (req, res) => {
  const user = getAuthUser(req);
  if (!user || user.role !== 'ADMIN') return res.status(403).json({ error: 'Admin access required' });
  let list = bookings;
  if (req.query.orderType) list = list.filter((b) => b.orderType === req.query.orderType);
  if (req.query.district) list = list.filter((b) => b.district === String(req.query.district).toLowerCase());
  if (req.query.status) list = list.filter((b) => b.status === req.query.status);
  res.json({ orders: list });
});

app.post('/api/admin/orders/:id/assign', (req, res) => {
  const user = getAuthUser(req);
  if (!user || user.role !== 'ADMIN') return res.status(403).json({ error: 'Admin access required' });
  const order = bookings.find((b) => b.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  order.partnerId = req.body?.partnerId;
  addAudit('ORDER_ASSIGNED', user.email, `Assigned ${order.bookingReference} to ${order.partnerId}`);
  io.emit('new_incoming_request', order);
  res.json({ order });
});

app.post('/api/admin/orders/:id/approve', (req, res) => {
  const user = getAuthUser(req);
  if (!user || user.role !== 'ADMIN') return res.status(403).json({ error: 'Admin access required' });
  const order = bookings.find((b) => b.id === req.params.id);
  if (!order) return res.status(404).json({ error: 'Order not found' });
  order.status = 'CONFIRMED';
  addAudit('ORDER_APPROVED', user.email, `Approved ${order.bookingReference}`);
  io.emit('booking_status_changed', order);
  res.json({ order });
});

app.put('/api/admin/commissions', (req, res) => {
  const user = getAuthUser(req);
  if (!user || user.role !== 'ADMIN') return res.status(403).json({ error: 'Admin access required' });
  commissionRates = { ...commissionRates, ...(req.body || {}) };
  addAudit('COMMISSIONS_UPDATED', user.email, 'Updated platform commission rates');
  res.json({ commissionRates });
});

app.get('/api/admin/audit-logs', (req, res) => {
  const user = getAuthUser(req);
  if (!user || user.role !== 'ADMIN') return res.status(403).json({ error: 'Admin access required' });
  res.json({ logs: auditLogs });
});

const geocodeCache = new Map();

function haversineDistKm(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) * Math.cos((lat2 * Math.PI) / 180) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

app.get('/api/geocode', async (req, res) => {
  const q = String(req.query.q || '').trim();
  const district = String(req.query.district || '').trim();
  const biasLat = req.query.biasLat ? Number(req.query.biasLat) : null;
  const biasLng = req.query.biasLng ? Number(req.query.biasLng) : null;
  const limit = Math.min(15, Math.max(1, Number(req.query.limit || 12)));
  if (!q) return res.json({ results: [] });

  const cacheKey = `${q.toLowerCase()}|${district.toLowerCase()}|${biasLat?.toFixed(2) || ''}|${biasLng?.toFixed(2) || ''}`;
  const cached = geocodeCache.get(cacheKey);
  if (cached && Date.now() - cached.ts < 600_000) {
    return res.json({ results: cached.results.slice(0, limit) });
  }

  const results = [];
  const hasBias = Number.isFinite(biasLat) && Number.isFinite(biasLng);
  const fullQ = district && !q.toLowerCase().includes(district.toLowerCase()) ? `${q}, ${district}, Tamil Nadu, India` : `${q}, Tamil Nadu, India`;

  // Optional Google Maps Geocoding API if configured
  const gKey = process.env.GOOGLE_MAPS_API_KEY;
  if (gKey) {
    try {
      const bounds = hasBias
        ? `&bounds=${biasLat - 0.35},${biasLng - 0.35}|${biasLat + 0.35},${biasLng + 0.35}`
        : '';
      const gUrl = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(fullQ)}&region=in${bounds}&key=${gKey}`;
      const gRes = await fetch(gUrl).then((r) => r.json());
      if (gRes?.status === 'OK' && Array.isArray(gRes.results)) {
        for (const item of gRes.results.slice(0, limit)) {
          const lat = item.geometry?.location?.lat;
          const lng = item.geometry?.location?.lng;
          if (Number.isFinite(lat) && Number.isFinite(lng)) {
            const types = item.types || [];
            const cat = types.includes('route') || types.includes('street_address') ? 'street' : types.includes('sublocality') || types.includes('neighborhood') ? 'locality' : 'place';
            results.push({
              id: `gmaps-${item.place_id || results.length}`,
              name: item.formatted_address.split(',')[0].trim(),
              subtitle: item.formatted_address.split(',').slice(1, 4).join(',').trim(),
              category: cat,
              district: district || 'tamil-nadu',
              lat,
              lng,
              source: 'google_maps',
              score: 95,
            });
          }
        }
      }
    } catch {}
  }

  // Parallel ArcGIS Suggest + ArcGIS Candidates + Nominatim (tight local town + general TN)
  const vbLoose = hasBias ? `&viewbox=${biasLng - 0.35},${biasLat + 0.35},${biasLng + 0.35},${biasLat - 0.35}&bounded=0` : '';
  const vbStrict = hasBias ? `&viewbox=${biasLng - 0.14},${biasLat + 0.14},${biasLng + 0.14},${biasLat - 0.14}&bounded=1` : '';
  const arcExt = hasBias ? `&searchExtent=${biasLng - 0.18},${biasLat - 0.18},${biasLng + 0.18},${biasLat + 0.18}` : '';
  const arcLoc = hasBias ? `&location=${biasLng},${biasLat}` : '';

  const nomUrl = `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(fullQ)}&addressdetails=1&dedupe=0&limit=10&countrycodes=in${vbLoose}`;
  const nomLocalUrl = hasBias ? `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(q)}&addressdetails=1&dedupe=0&limit=12&countrycodes=in${vbStrict}` : null;
  const arcSuggestUrl = `https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/suggest?text=${encodeURIComponent(q)}${arcLoc}${arcExt}&countryCode=IND&maxSuggestions=8&f=json`;
  const arcCandUrl = `https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates?SingleLine=${encodeURIComponent(hasBias ? q : fullQ)}${arcLoc}&countryCode=IND&maxLocations=8&outFields=PlaceName,Place_addr,Type,Addr_type&f=json`;

  const fetches = [
    fetch(nomUrl, { headers: { Accept: 'application/json', 'User-Agent': 'TripNest-TravelApp/2.0' }, signal: AbortSignal.timeout(3800) }).then((r) => r.json()),
    fetch(arcSuggestUrl, { signal: AbortSignal.timeout(3200) }).then((r) => r.json()),
    fetch(arcCandUrl, { signal: AbortSignal.timeout(3200) }).then((r) => r.json()),
  ];
  if (nomLocalUrl) {
    fetches.push(fetch(nomLocalUrl, { headers: { Accept: 'application/json', 'User-Agent': 'TripNest-TravelApp/2.0' }, signal: AbortSignal.timeout(3800) }).then((r) => r.json()));
  }

  const settled = await Promise.allSettled(fetches);
  const nomOut = settled[0];
  const arcSugOut = settled[1];
  const arcCandOut = settled[2];
  const nomLocalOut = settled[3];

  const ql = q.toLowerCase();
  const wantsRail = /rail|station|junction|train|\btnm\b|\bmas\b|\bmdu\b|\bcbe\b|\btpj\b/i.test(ql);
  const wantsTemple = /temple|kovil|koil|arunachal|annamalai|meenakshi|murugan|shrine|sannathi/i.test(ql);
  const wantsBus = /bus\s*stand|bus\s*terminus|cmbt/i.test(ql);

  const classifyOsm = (cls, type, name) => {
    if (cls === 'railway' || type === 'station' || /train\s*station|railway\s*station/i.test(`${type} ${name}`)) return 'railway';
    if (type === 'place_of_worship' || /temple|kovil|koil|masjid|church/i.test(name)) return 'temple';
    if (type === 'bus_station' || type === 'bus_stop' || /bus\s*station/i.test(String(type))) return 'bus';
    if (cls === 'highway' || cls === 'StreetName' || cls === 'StreetAddress' || ['residential', 'tertiary', 'secondary', 'primary', 'trunk', 'unclassified', 'service', 'pedestrian', 'footway', 'road', 'street'].includes(type)) return 'street';
    if (['suburb', 'neighbourhood', 'quarter', 'village', 'town', 'hamlet', 'city_district', 'Locality'].includes(type) || cls === 'place' || cls === 'Locality') return 'locality';
    return 'place';
  };

  const pushOsm = (id, name, subtitle, lat, lng, cls, type, source, bonus = 0) => {
    if (!Number.isFinite(lat) || !Number.isFinite(lng) || !name) return;
    if (lat < 7.5 || lat > 14.2 || lng < 76.0 || lng > 81.0) return; // keep within Tamil Nadu / Puducherry bounds
    const cat = classifyOsm(cls, type, name);
    let score = 45 + bonus;
    const nl = name.toLowerCase();
    if (nl === ql) score += 60;
    else if (nl.startsWith(ql)) score += 35;
    else if (nl.includes(ql.split(' ')[0])) score += 20;
    if (wantsRail && cat === 'railway') score += 65;
    if (wantsRail && cls === 'amenity' && type === 'police') score -= 45;
    if (wantsTemple && cat === 'temple') score += 55;
    if (wantsBus && cat === 'bus') score += 55;
    if (hasBias) {
      const dist = haversineDistKm(biasLat, biasLng, lat, lng);
      if (dist <= 10) score += 115;
      else if (dist <= 22) score += 65;
      else if (dist <= 40) score += 15;
      else if (dist > 45) score -= 45;
    }
    results.push({ id, name, subtitle: subtitle || (district ? `${district}, Tamil Nadu` : 'Tamil Nadu, India'), category: cat, district: district || 'tamil-nadu', lat, lng, source, score });
  };

  const ingestNominatim = (arr, bonus) => {
    if (!Array.isArray(arr)) return;
    arr.forEach((e, idx) => {
      const parts = String(e.display_name || '').split(',').map((s) => s.trim()).filter(Boolean);
      const name = e.name || parts[0] || q;
      const addrSub = parts.slice(1, 5).join(', ');
      pushOsm(`nom-${e.place_id || idx}`, name, addrSub, parseFloat(e.lat), parseFloat(e.lon), e.class, e.type, 'nominatim', bonus);
    });
  };

  const ingestArcCand = (candList, bonus) => {
    if (!Array.isArray(candList)) return;
    candList.forEach((c, idx) => {
      const lat = Number(c.location?.y);
      const lng = Number(c.location?.x);
      const fullAddr = String(c.address || '').replace(/,\s*IND$/i, '');
      const parts = fullAddr.split(',').map((x) => x.trim()).filter(Boolean);
      const name = c.attributes?.PlaceName || parts[0] || q;
      const sub = parts.slice(1, 5).join(', ') || String(c.attributes?.Place_addr || '');
      const addrType = c.attributes?.Addr_type || 'PointAddress';
      const subType = c.attributes?.Type || '';
      pushOsm(`arc-${idx}-${lat.toFixed(4)}`, name, sub, lat, lng, addrType, subType, 'arcgis', bonus);
    });
  };

  if (nomLocalOut?.status === 'fulfilled') ingestNominatim(nomLocalOut.value, 24);
  if (nomOut?.status === 'fulfilled') ingestNominatim(nomOut.value, 0);
  if (arcCandOut?.status === 'fulfilled') ingestArcCand(arcCandOut.value?.candidates, 22);

  // Resolve ArcGIS partial-prefix street & POI suggestions via magicKey (fast parallel batch)
  const sugItems = arcSugOut?.status === 'fulfilled' && Array.isArray(arcSugOut.value?.suggestions)
    ? arcSugOut.value.suggestions.filter((sg) => sg.magicKey && !sg.isCollection).slice(0, 6)
    : [];
  if (sugItems.length > 0) {
    const resolvedSugs = await Promise.allSettled(
      sugItems.map((sg) =>
        fetch(
          `https://geocode.arcgis.com/arcgis/rest/services/World/GeocodeServer/findAddressCandidates?SingleLine=${encodeURIComponent(sg.text)}&magicKey=${encodeURIComponent(sg.magicKey)}&maxLocations=1&outFields=PlaceName,Place_addr,Type,Addr_type&f=json`,
          { signal: AbortSignal.timeout(2200) }
        ).then((r) => r.json())
      )
    );
    resolvedSugs.forEach((rs) => {
      if (rs.status === 'fulfilled') ingestArcCand(rs.value?.candidates, 28);
    });
  }

  results.sort((a, b) => b.score - a.score);
  const deduped = [];
  for (const r of results) {
    if (!deduped.some((d) => haversineDistKm(d.lat, d.lng, r.lat, r.lng) < 0.04 && d.name.toLowerCase() === r.name.toLowerCase())) {
      deduped.push(r);
    }
  }
  geocodeCache.set(cacheKey, { ts: Date.now(), results: deduped });
  res.json({ results: deduped.slice(0, limit) });
});

app.get('/api/config/maps', (_req, res) => {
  res.json({
    provider: 'google_maps',
    apiKey: String(process.env.GOOGLE_MAPS_API_KEY || '').trim(),
  });
});

app.get('/api/geocode/reverse', async (req, res) => {
  const lat = Number(req.query.lat);
  const lng = Number(req.query.lng);
  if (!Number.isFinite(lat) || !Number.isFinite(lng)) return res.status(400).json({ error: 'Valid lat/lng required' });
  const gKey = String(process.env.GOOGLE_MAPS_API_KEY || '').trim();
  if (gKey) {
    try {
      const gUrl = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${lat},${lng}&key=${encodeURIComponent(gKey)}`;
      const gData = await fetch(gUrl, { signal: AbortSignal.timeout(3500) }).then((r) => r.json());
      if (gData?.status === 'OK' && Array.isArray(gData.results) && gData.results.length > 0) {
        const first = gData.results[0];
        const parts = String(first.formatted_address || '').split(',').map((s) => s.trim()).filter(Boolean);
        return res.json({
          name: parts[0] || `Pinned (${lat.toFixed(4)}, ${lng.toFixed(4)})`,
          address: first.formatted_address,
          lat,
          lng,
          source: 'google_maps',
        });
      }
    } catch {}
  }
  try {
    const u = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=17&addressdetails=1`;
    const r = await fetch(u, { headers: { Accept: 'application/json', 'User-Agent': 'TripNest-TravelApp/2.0' }, signal: AbortSignal.timeout(3000) });
    if (r.ok) {
      const d = await r.json();
      const parts = String(d.display_name || '').split(',').map((s) => s.trim()).filter(Boolean);
      const label = d.name || parts.slice(0, 2).join(', ') || `Pinned (${lat.toFixed(4)}, ${lng.toFixed(4)})`;
      return res.json({ name: label, address: parts.slice(0, 4).join(', '), lat, lng });
    }
  } catch {}
  res.json({ name: `Pinned (${lat.toFixed(4)}, ${lng.toFixed(4)})`, address: `${lat.toFixed(5)}, ${lng.toFixed(5)}`, lat, lng });
});

// Serve built frontend static files in production or when dist exists (outside Vercel serverless)
const distDir = path.join(ROOT_DIR, 'dist');
if (!process.env.VERCEL && fs.existsSync(path.join(distDir, 'index.html'))) {
  app.use(express.static(distDir));
  app.get(/^(?!\/api(?:\/|$)|\/socket\.io(?:\/|$)).*/, (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

if (!process.env.VERCEL) {
  server.listen(PORT, () => {
    console.log(`TripNest backend running on http://localhost:${PORT}`);
  });
}

export { app };
export default app;
