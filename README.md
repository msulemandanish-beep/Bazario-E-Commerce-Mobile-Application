# ⚡ BAZARIO — Next-Gen Marketplace

> A full-stack Android marketplace application with a cinematic dark UI, switchable database backend, JWT authentication, and a complete commerce flow — from browsing to checkout to order tracking.

<p align="center">
  <img src="https://img.shields.io/badge/Platform-Android-green?style=for-the-badge&logo=android" />
  <img src="https://img.shields.io/badge/Framework-Expo-black?style=for-the-badge&logo=expo" />
  <img src="https://img.shields.io/badge/Backend-Node.js-339933?style=for-the-badge&logo=node.js" />
  <img src="https://img.shields.io/badge/Database-MongoDB-47A248?style=for-the-badge&logo=mongodb" />
  <img src="https://img.shields.io/badge/Auth-JWT-orange?style=for-the-badge&logo=jsonwebtokens" />
  <img src="https://img.shields.io/badge/License-MIT-blue?style=for-the-badge" />
</p>

---

## 📋 Table of Contents

1. [What is Bazario?](#-what-is-bazario)
2. [Features at a Glance](#-features-at-a-glance)
3. [How It Works — For Non-Technical Users](#-how-it-works--for-non-technical-users)
4. [Architecture Overview](#-architecture-overview)
5. [Full Project Structure](#-full-project-structure)
6. [Tech Stack](#-tech-stack)
7. [Getting Started](#-getting-started)
   - [Prerequisites](#prerequisites)
   - [Backend Setup](#backend-setup)
   - [Frontend Setup — Expo Go](#frontend-setup--expo-go)
   - [Android Studio Setup](#android-studio-setup)
8. [Environment Configuration](#-environment-configuration)
9. [Database Switching System](#-database-switching-system)
10. [API Reference](#-api-reference)
11. [Seed / Demo Data](#-seed--demo-data)
12. [Deployment Guide](#-deployment-guide)
13. [Performance Notes](#-performance-notes)
14. [Troubleshooting](#-troubleshooting)
15. [OOP & Design Principles](#-oop--design-principles)
16. [Contributing](#-contributing)
17. [Team](#-team)
18. [License](#-license)

---

## 🏪 What is Bazario?

**Bazario** is a production-ready Android marketplace app — think a stripped-down, beautifully designed e-commerce platform built from the ground up with modern technologies.

It was built as a full-stack project demonstrating real-world software engineering: a mobile app that talks to an API, which talks to a database — with clean separation between every layer, secure user authentication, and an admin panel for managing the platform.

The visual identity is deliberately bold: matte black backgrounds, burnt gold highlights, and toxic green accents — designed to look and feel like a premium commercial product, not a university project.

### Who is this for?

- **Buyers** — browse products, save to wishlist, add to cart, checkout, and track orders.
- **Sellers / Admins** — manage product listings, update order statuses, view analytics, and manage users through a dedicated admin panel.
- **Developers** — a clean, modular codebase to study, extend, or deploy.

---

## ✨ Features at a Glance

### 🛒 Commerce Features
- Browse a product catalog with filtering, sorting, and full-text search
- Product detail pages with images, ratings, and descriptions
- Shopping cart with quantity management
- Multi-step checkout with shipping address entry
- Order placement and confirmation
- Order history and individual order tracking
- Wishlist — save products for later

### 🔐 Authentication & Accounts
- User registration and login with JWT tokens
- Secure password hashing (bcrypt)
- Role-based access control — `user` vs `admin`
- Profile management (update name, change password)
- Persistent login sessions via encrypted local storage

### 👑 Admin Panel
- Product management: create, update, soft-delete listings
- Order management: view all orders, update statuses
- User management: view accounts, change roles, deactivate users
- Analytics dashboard: sales overview and key metrics

### 🎨 UI / UX
- Dark cinematic theme — matte black, gold, green
- Smooth 60fps animations on all interactions (magnetic buttons, floating cards, elastic transitions)
- Optimized image loading with progressive placeholders
- Performant scrolling lists — no lag even on low-end Android devices
- Works in both Expo Go (instant preview) and Android Studio (full emulator)

### 🗄️ Developer Features
- **Switchable database** — swap between MongoDB Local, MongoDB Atlas, or Firestore by changing a single environment variable. No frontend code changes required.
- **Adapter pattern** backend — database implementation is fully decoupled from business logic
- **Paginated APIs** — all list endpoints are paginated for real-world scale
- **Rate limiting & security headers** — production-ready from day one

---

## 🧭 How It Works — For Non-Technical Users

Think of Bazario as three separate parts working together:

```
[ Your Phone / Android App ]
        ↕ (sends requests over the internet)
[ The Backend Server ]
        ↕ (reads and writes data)
[ The Database ]
```

**The Android App** is what you see and touch. It displays products, lets you add things to your cart, and shows your orders.

**The Backend Server** is the brain. When you tap "Buy Now," the app doesn't write to the database directly — it sends a request to the server, which checks if you're logged in, validates your order, and then saves it to the database.

**The Database** is the permanent storage. It holds all users, products, and orders.

The benefit of this three-layer design is that you can change any one part without breaking the others. For example, you can swap MongoDB for Firestore, and the Android app never knows the difference — because it only ever talks to the server.

---

## 🏛 Architecture Overview

```
┌──────────────────────────────────────────────────────────┐
│                  MOBILE APP (Expo React Native)          │
│                                                          │
│   Expo Router (navigation)                               │
│        ↓                                                 │
│   Screens → Components → UI Library                      │
│        ↓                                                 │
│   State Management:                                      │
│     Zustand (UI/cart/auth) + React Query (server data)   │
│     MMKV (fast persistent local storage)                 │
│        ↓                                                 │
│   Services (axios HTTP client)                           │
└──────────────┬───────────────────────────────────────────┘
               │  REST API calls (JSON over HTTPS)
               ▼
┌──────────────────────────────────────────────────────────┐
│              BACKEND (Node.js + Express)                 │
│                                                          │
│   Routes → Middleware (auth, validate, rate-limit)       │
│        ↓                                                 │
│   Controllers (business logic)                           │
│        ↓                                                 │
│   Services → Database Adapter                            │
└──────────────┬───────────────────────────────────────────┘
               │  DB_PROVIDER env var selects the adapter
       ┌───────┼────────┐
       ▼       ▼        ▼
  MongoDB   MongoDB  Firestore
   Local     Atlas   (adapter)
```

### Key Design Decisions

| Principle | Implementation |
|---|---|
| **API-first** | The frontend never accesses the database directly. All data flows through the REST API. |
| **DB-agnostic backend** | An adapter pattern decouples the database from the controllers. Swap databases with one env variable. |
| **State separation** | Zustand manages UI and cart state. React Query manages and caches server responses. MMKV handles fast persistent storage (auth tokens, cart). |
| **Secure auth** | JWT tokens are issued on login, stored in MMKV, and automatically attached to every API request via an axios interceptor. |
| **Performance-first lists** | FlashList (not FlatList) is used for all scrollable lists — significantly better performance on mid and low-end Android devices. |
| **Security layers** | Helmet sets secure HTTP headers. express-rate-limit prevents abuse. bcryptjs hashes all passwords before storage. |

---

## 📁 Full Project Structure

```
bazario/
│
├── README.md                          ← You are here
│
├── frontend/                          ← Expo React Native App
│   │
│   ├── app/                           ← Expo Router file-based pages
│   │   ├── _layout.tsx                ← Root layout — providers (React Query, Zustand)
│   │   ├── index.tsx                  ← Entry: redirects to login or home based on auth state
│   │   │
│   │   ├── auth/
│   │   │   ├── _layout.tsx            ← Auth stack layout
│   │   │   ├── login.tsx              ← Login screen
│   │   │   └── register.tsx           ← Registration screen
│   │   │
│   │   ├── user/
│   │   │   ├── _layout.tsx            ← Bottom tab navigation
│   │   │   ├── home.tsx               ← Product feed / home screen
│   │   │   ├── search.tsx             ← Search with filters
│   │   │   ├── cart.tsx               ← Cart screen
│   │   │   ├── orders.tsx             ← Order history list
│   │   │   ├── profile.tsx            ← User profile & settings
│   │   │   ├── wishlist.tsx           ← Saved / wishlisted items
│   │   │   ├── checkout.tsx           ← Multi-step checkout flow
│   │   │   ├── product/[id].tsx       ← Dynamic product detail page
│   │   │   └── order/[id].tsx         ← Dynamic order tracking page
│   │   │
│   │   └── admin/
│   │       ├── _layout.tsx            ← Admin route guard (redirects non-admins)
│   │       ├── dashboard.tsx          ← Analytics overview screen
│   │       ├── products.tsx           ← Product management (CRUD)
│   │       ├── orders.tsx             ← Order management & status updates
│   │       └── users.tsx              ← User management & role changes
│   │
│   ├── src/
│   │   ├── components/
│   │   │   ├── ui/
│   │   │   │   ├── BazButton.tsx      ← Magnetic animated button component
│   │   │   │   └── BazInput.tsx       ← Animated focus input field
│   │   │   ├── cards/
│   │   │   │   └── ProductCard.tsx    ← Floating animated product card
│   │   │   └── layout/
│   │   │       └── BazHeader.tsx      ← App header with cart item badge
│   │   │
│   │   ├── services/
│   │   │   ├── api.ts                 ← Axios instance + JWT interceptor
│   │   │   ├── authService.ts         ← Login, register, profile API calls
│   │   │   ├── productService.ts      ← Product fetch, search, featured
│   │   │   └── orderService.ts        ← Create, list, cancel orders
│   │   │
│   │   ├── store/
│   │   │   ├── authStore.ts           ← Zustand: user, token, login/logout
│   │   │   ├── cartStore.ts           ← Zustand: cart items, totals, persistence
│   │   │   └── wishlistStore.ts       ← Zustand: wishlisted product IDs
│   │   │
│   │   ├── hooks/
│   │   │   ├── useProducts.ts         ← React Query hooks for products
│   │   │   └── useOrders.ts           ← React Query hooks for orders
│   │   │
│   │   ├── utils/
│   │   │   ├── types.ts               ← TypeScript interfaces (Product, Order, User…)
│   │   │   └── storage.ts             ← MMKV read/write helpers
│   │   │
│   │   ├── constants/
│   │   │   └── index.ts               ← Colors, API base URLs, query cache keys
│   │   │
│   │   └── styles/
│   │       └── global.css             ← NativeWind / Tailwind base stylesheet
│   │
│   ├── assets/images/                 ← App icon, splash screen assets
│   ├── app.json                       ← Expo app configuration
│   ├── babel.config.js                ← Babel (NativeWind plugin)
│   ├── metro.config.js                ← Metro bundler (NativeWind integration)
│   ├── tailwind.config.js             ← Tailwind config for React Native
│   ├── tsconfig.json                  ← TypeScript compiler config
│   ├── eas.json                       ← EAS build profiles (preview, production)
│   ├── package.json
│   └── .env.example                   ← Copy to .env and fill in values
│
└── backend/                           ← Node.js + Express REST API
    ├── src/
    │   ├── server.js                  ← Entry point — starts Express server
    │   │
    │   ├── config/
    │   │   └── database.js            ← Reads DB_PROVIDER, calls correct adapter
    │   │
    │   ├── adapters/
    │   │   ├── mongoAdapter.js        ← Connects to MongoDB (local or Atlas URI)
    │   │   └── firestoreAdapter.js    ← Firestore stub (implement when needed)
    │   │
    │   ├── models/
    │   │   ├── User.js                ← Mongoose schema: users
    │   │   ├── Product.js             ← Mongoose schema: products
    │   │   └── Order.js               ← Mongoose schema: orders + line items
    │   │
    │   ├── controllers/
    │   │   ├── authController.js      ← Register, login, profile, change password
    │   │   ├── productController.js   ← List, search, get, filter products
    │   │   ├── orderController.js     ← Create, list, get, cancel orders
    │   │   └── userController.js      ← Wishlist toggle, admin user management
    │   │
    │   ├── routes/
    │   │   ├── auth.js                ← /api/auth/*
    │   │   ├── products.js            ← /api/products/*
    │   │   ├── orders.js              ← /api/orders/*
    │   │   ├── users.js               ← /api/users/*
    │   │   └── admin.js               ← /api/admin/* (admin role required)
    │   │
    │   ├── middleware/
    │   │   ├── auth.js                ← JWT verification + requireAdmin guard
    │   │   ├── errorHandler.js        ← Centralized error response formatter
    │   │   └── validate.js            ← express-validator error handler helper
    │   │
    │   └── utils/
    │       └── seed.js                ← Populates DB with demo users + products
    │
    ├── uploads/                       ← Image upload storage directory
    ├── package.json
    └── .env.example                   ← Copy to .env and fill in values
```

---

## 🔧 Tech Stack

### Frontend (React Native / Expo)

| Package | Version | What it does |
|---|---|---|
| `expo` | ~52.0.0 | Core SDK — build tooling, device APIs, OTA updates |
| `expo-router` | ~4.0.0 | File-based navigation (like Next.js, but for mobile) |
| `react-native-reanimated` | ~3.16.0 | GPU-accelerated animations running on the UI thread |
| `nativewind` | ^4.1.23 | Use Tailwind CSS utility classes in React Native |
| `@shopify/flash-list` | 1.7.2 | High-performance replacement for FlatList |
| `zustand` | ^5.0.0 | Lightweight global state management |
| `@tanstack/react-query` | ^5.62.0 | Server state caching, background refetching, pagination |
| `react-native-mmkv` | ^3.1.0 | Key-value storage — 10× faster than AsyncStorage |
| `moti` | ^0.30.0 | Declarative animation library built on Reanimated |
| `expo-image` | ~2.0.0 | Optimized image loading with caching and placeholders |
| `axios` | ^1.7.0 | HTTP client with interceptors for JWT token injection |

### Backend (Node.js / Express)

| Package | Version | What it does |
|---|---|---|
| `express` | ^4.18.2 | HTTP framework — routes, middleware, request handling |
| `mongoose` | ^8.0.0 | MongoDB object modeling with schema validation |
| `jsonwebtoken` | ^9.0.2 | Sign and verify JWT tokens for authentication |
| `bcryptjs` | ^2.4.3 | Secure password hashing (salted, one-way) |
| `express-validator` | ^7.0.1 | Request body validation and sanitization |
| `express-rate-limit` | ^7.1.5 | Rate limiting to prevent brute force and abuse |
| `helmet` | ^7.1.0 | Sets secure HTTP response headers automatically |
| `multer` | ^1.4.5-lts.1 | Handles multipart form data for image uploads |
| `morgan` | ^1.10.0 | HTTP request logging for development and debugging |

---

## 🚀 Getting Started

### Prerequisites

Make sure you have the following installed before starting:

| Tool | Minimum Version | Download |
|---|---|---|
| Node.js | 18.0.0 | [nodejs.org](https://nodejs.org) |
| npm or yarn | Latest | Included with Node.js |
| MongoDB (Community) | 6.0+ | [mongodb.com](https://www.mongodb.com/try/download/community) |
| Expo CLI | Latest | `npm install -g expo-cli` |
| EAS CLI *(for builds)* | Latest | `npm install -g eas-cli` |
| Android Studio *(optional)* | Latest | [developer.android.com](https://developer.android.com/studio) |
| Expo Go app *(on your phone)* | Latest | Google Play Store |

> **First time with Expo?** You don't need Android Studio to run the app. Install **Expo Go** on your Android phone, start the dev server, and scan the QR code. That's it.

---

### Backend Setup

```bash
# Step 1 — Navigate into the backend folder
cd bazario/backend

# Step 2 — Install all dependencies
npm install

# Step 3 — Create your environment file
cp .env.example .env
# Open .env in a text editor and fill in your values
# (see the Environment Configuration section below)

# Step 4 — Start MongoDB locally
mongod
# On macOS with Homebrew:
brew services start mongodb-community

# Step 5 — Seed the database with demo accounts and products
npm run seed
# Creates: admin@bazario.com (admin123) and user@bazario.com (user123)
# Also adds 10 sample products across different categories

# Step 6 — Start the development server
npm run dev
# Server starts at http://localhost:5000
# Health check: http://localhost:5000/health  ← should return { status: "ok" }
```

---

### Frontend Setup — Expo Go

Use this method to run the app instantly on your phone using the **Expo Go** app — no Android Studio needed.

```bash
# Step 1 — Navigate into the frontend folder
cd bazario/frontend

# Step 2 — Install all dependencies
npm install

# Step 3 — Create your environment file
cp .env.example .env
# Set EXPO_PUBLIC_API_ENV=local for Android emulator
# Set EXPO_PUBLIC_API_ENV=local-device for a physical phone on the same WiFi

# Step 4 — Start the Expo development server
npx expo start

# Step 5 — Open the app
# Android emulator: press 'a' in the terminal
# Physical phone: open Expo Go and scan the QR code displayed in the terminal
```

> ⚠️ **Physical device tip:** Your phone and computer must be on the same WiFi network. Set `EXPO_PUBLIC_API_ENV=local-device` in your `.env`, then update your machine's local IP address in `src/constants/index.ts`.

---

### Android Studio Setup

Use this method to run the app in a full Android emulator with more control over the device environment.

```bash
# Step 1 — Open Android Studio and launch an emulator
# Recommended: API level 33 (Android 13) or higher

# Step 2 — In the frontend directory, run:
npx expo run:android
# or for a quick dev build:
npx expo start --android

# Step 3 — Verify backend connectivity
# Android emulators use 10.0.2.2 to reach your host machine's localhost
# Make sure EXPO_PUBLIC_API_ENV=local is set in frontend/.env
# Test: curl http://localhost:5000/health  (from your machine's terminal)
```

---

## ⚙️ Environment Configuration

### Backend — `backend/.env`

```bash
# ── Server ──────────────────────────────────────
NODE_ENV=development              # development | production
PORT=5000                         # Port the server listens on

# ── Database ────────────────────────────────────
DB_PROVIDER=mongo-local           # mongo-local | mongo-atlas | firestore
MONGO_LOCAL_URI=mongodb://localhost:27017/bazario
MONGO_ATLAS_URI=mongodb+srv://<user>:<pass>@cluster.mongodb.net/bazario

# ── Authentication ───────────────────────────────
JWT_SECRET=replace_with_long_random_string_in_production
JWT_EXPIRE=7d                     # How long tokens stay valid

# ── File Uploads ─────────────────────────────────
MAX_FILE_SIZE=5242880             # 5 MB in bytes
UPLOAD_PATH=./uploads

# ── Rate Limiting ────────────────────────────────
RATE_LIMIT_WINDOW_MS=900000       # 15 minutes
RATE_LIMIT_MAX=100                # Max requests per window per IP

# ── CORS ─────────────────────────────────────────
ALLOWED_ORIGINS=http://localhost:3000,http://localhost:8081
```

### Frontend — `frontend/.env`

```bash
EXPO_PUBLIC_APP_MODE=expo-go      # expo-go | android-studio | production
EXPO_PUBLIC_API_ENV=local         # local | local-device | staging | production
```

**API environment mapping:**

| `EXPO_PUBLIC_API_ENV` | Resolves to |
|---|---|
| `local` | `http://10.0.2.2:5000/api` — Android emulator reaching host machine |
| `local-device` | Your machine's LAN IP (edit in `src/constants/index.ts`) |
| `staging` | `https://bazario-staging.onrender.com/api` |
| `production` | `https://bazario-api.onrender.com/api` |

---

## 🗄️ Database Switching System

One of Bazario's key architectural features is zero-friction database switching. The entire mechanism lives in a single environment variable:

```bash
# backend/.env
DB_PROVIDER=mongo-local    # → uses MONGO_LOCAL_URI  (fastest for local dev)
DB_PROVIDER=mongo-atlas    # → uses MONGO_ATLAS_URI  (cloud, no local install needed)
DB_PROVIDER=firestore      # → uses Firebase Firestore (implement firestoreAdapter.js)
```

### How the adapter pattern works

```
server.js
  └── config/database.js          ← reads DB_PROVIDER from .env
        ├── mongo-local ──→ adapters/mongoAdapter.js  (connects with MONGO_LOCAL_URI)
        ├── mongo-atlas ──→ adapters/mongoAdapter.js  (connects with MONGO_ATLAS_URI)
        └── firestore   ──→ adapters/firestoreAdapter.js  (stub — implement as needed)
```

Controllers and models only deal with Mongoose — they have no awareness of which database provider is active. To fully implement Firestore support, replace the Mongoose calls in `controllers/` with Firestore SDK calls inside `firestoreAdapter.js`, and update `database.js` to initialise it.

---

## 📡 API Reference

**Base URL:** `http://localhost:5000/api`

All protected routes require the header:
```
Authorization: Bearer <your_jwt_token>
```

---

### 🔑 Auth Endpoints

| Method | Endpoint | Auth Required | Description |
|---|---|---|---|
| `POST` | `/auth/register` | No | Create a new user account |
| `POST` | `/auth/login` | No | Login and receive a JWT token |
| `GET` | `/auth/me` | Yes | Get the currently logged-in user's profile |
| `PUT` | `/auth/profile` | Yes | Update display name |
| `PUT` | `/auth/change-password` | Yes | Change password (requires current password) |

**Login — Request:**
```json
POST /api/auth/login
{
  "email": "user@bazario.com",
  "password": "user123"
}
```

**Login — Response:**
```json
{
  "success": true,
  "data": {
    "user": {
      "_id": "64f1a2b3c4d5e6f7a8b9c0d1",
      "name": "Soldier One",
      "email": "user@bazario.com",
      "role": "user"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
  }
}
```

---

### 📦 Product Endpoints

| Method | Endpoint | Auth Required | Description |
|---|---|---|---|
| `GET` | `/products` | No | Paginated product listing with filters |
| `GET` | `/products/search?q=term` | No | Full-text product search |
| `GET` | `/products/featured` | No | Featured / promoted products |
| `GET` | `/products/categories` | No | List all available categories |
| `GET` | `/products/:id` | No | Get a single product by ID |

**Query parameters for `GET /products`:**

| Parameter | Type | Example | Description |
|---|---|---|---|
| `page` | number | `1` | Page number |
| `limit` | number | `20` | Results per page |
| `category` | string | `tech` | Filter by category |
| `minPrice` | number | `10` | Minimum price filter |
| `maxPrice` | number | `500` | Maximum price filter |
| `sortBy` | string | `price_asc` | `price_asc`, `price_desc`, `newest`, `rating` |

**Paginated response format:**
```json
{
  "success": true,
  "data": [ ...products ],
  "pagination": {
    "page": 1,
    "limit": 20,
    "total": 85,
    "pages": 5
  }
}
```

---

### 🧾 Order Endpoints

| Method | Endpoint | Auth Required | Description |
|---|---|---|---|
| `POST` | `/orders` | Yes | Place a new order |
| `GET` | `/orders/my` | Yes | Get paginated order history for current user |
| `GET` | `/orders/:id` | Yes | Get full details of a specific order |
| `PUT` | `/orders/:id/cancel` | Yes | Cancel a pending order |

**Create Order — Request:**
```json
POST /api/orders
{
  "items": [
    { "productId": "64f1a2b3c4d5e6f7a8b9c0d1", "quantity": 2 },
    { "productId": "64f1a2b3c4d5e6f7a8b9c0d2", "quantity": 1 }
  ],
  "shippingAddress": {
    "fullName": "John Doe",
    "address": "123 Main Street",
    "city": "Karachi",
    "state": "Sindh",
    "zipCode": "75500",
    "country": "PK",
    "phone": "+92 300 1234567"
  },
  "paymentMethod": "cod"
}
```

---

### ❤️ Wishlist Endpoints

| Method | Endpoint | Auth Required | Description |
|---|---|---|---|
| `GET` | `/users/wishlist` | Yes | Get all wishlisted products |
| `POST` | `/users/wishlist/:productId` | Yes | Toggle item in/out of wishlist |

---

### 👑 Admin Endpoints

All admin endpoints require a user account with `role: admin`.

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/admin/products` | List all products including inactive/hidden |
| `POST` | `/admin/products` | Create a new product listing |
| `PUT` | `/admin/products/:id` | Update product details or availability |
| `DELETE` | `/admin/products/:id` | Soft-delete a product (hides from buyers) |
| `GET` | `/admin/orders` | View all orders across all users |
| `PUT` | `/admin/orders/:id/status` | Update order status (processing → shipped → delivered) |
| `GET` | `/admin/users` | List all registered users |
| `GET` | `/admin/users/:id` | View a single user's full profile |
| `PUT` | `/admin/users/:id` | Update user role or active status |
| `GET` | `/admin/analytics` | Platform analytics — sales, users, top products |

---

## 🌱 Seed / Demo Data

Run `npm run seed` from the `backend/` directory to populate the database with sample data for testing.

### Demo Accounts

| Role | Email | Password | Access |
|---|---|---|---|
| Admin | `admin@bazario.com` | `admin123` | Full platform access + admin panel |
| User | `user@bazario.com` | `user123` | Standard buyer access |

### Sample Products

The seed script creates **10 products** spread across categories including: `gear`, `tools`, `tech`, `fuel`, `intel`, and `combat` — giving you a realistic catalog to browse and test with immediately.

> **Note:** Always re-run the seed script after clearing the database, or if you switch DB providers (it creates the same data in whichever database is active).

---

## 🚢 Deployment Guide

### Backend — Deploy to Render.com (Free tier available)

```bash
# Step 1 — Push your backend folder to a GitHub repository

# Step 2 — Go to render.com → New → Web Service
# Connect your GitHub repo
# Set:
#   Build Command:  npm install
#   Start Command:  node src/server.js
#   Node Version:   18

# Step 3 — Add these environment variables in the Render dashboard:
NODE_ENV=production
DB_PROVIDER=mongo-atlas
MONGO_ATLAS_URI=your_atlas_connection_string
JWT_SECRET=a_long_random_secret_string
PORT=5000
ALLOWED_ORIGINS=*
```

### Frontend — Build APK with EAS

```bash
# Step 1 — Install EAS CLI and log in to your Expo account
npm install -g eas-cli
eas login

# Step 2 — Link the project to your Expo account
cd frontend
eas init

# Step 3 — Build a preview APK (installable .apk for testing)
eas build --platform android --profile preview

# Step 4 — Build a production bundle (for Google Play Store)
eas build --platform android --profile production

# Step 5 — Submit to Google Play (after setting up Play Console)
eas submit --platform android
```

### MongoDB Atlas — Cloud Database Setup

1. Create a free account at [cloud.mongodb.com](https://cloud.mongodb.com)
2. Create a new cluster (M0 free tier is sufficient for development)
3. Under **Database Access**, create a user with read/write permissions
4. Under **Network Access**, add `0.0.0.0/0` to the IP allowlist (or your server's specific IP for production)
5. Click **Connect** → **Connect your application** → copy the connection string
6. Paste into `MONGO_ATLAS_URI` in your backend `.env`
7. Run `npm run seed` to populate the cloud database

---

## ⚡ Performance Notes

Bazario is built with real-world performance in mind, not just demo performance.

| Feature | Technique | Impact |
|---|---|---|
| List rendering | **FlashList** instead of FlatList | Smooth 60fps even on low-end Android devices |
| Data fetching | **React Query** with 5-minute stale time | Minimal re-fetches, instant perceived loading |
| Local persistence | **MMKV** for cart and auth storage | 10× faster reads/writes than AsyncStorage |
| Image loading | **expo-image** with progressive placeholders | Reduces layout shift and perceived load time |
| Animations | **Reanimated** running on the UI thread | Never blocks the JavaScript thread |
| API pagination | `limit=20` on all list endpoints | Incremental loading — scales to thousands of products |

---

## 🐛 Troubleshooting

### "Network request failed" on Android Emulator

Android emulators cannot access `localhost` on your machine directly — they use the special address `10.0.2.2` instead.

- Ensure `EXPO_PUBLIC_API_ENV=local` is set in `frontend/.env`
- Confirm your backend is running: run `curl http://localhost:5000/health` in a terminal
- Check your firewall isn't blocking port `5000`

---

### "Network request failed" on Physical Device

- Set `EXPO_PUBLIC_API_ENV=local-device` in `frontend/.env`
- Update your machine's local network IP address in `src/constants/index.ts`
- Your phone and your computer must be connected to the same WiFi network
- Check that your OS firewall or antivirus is not blocking the port

---

### MongoDB Won't Connect

- Confirm `mongod` is running locally (check with `pgrep mongod` on macOS/Linux)
- Verify `MONGO_LOCAL_URI` in your `.env` is exactly `mongodb://localhost:27017/bazario`
- For Atlas: make sure your current IP is on the allowlist in Atlas Network Access settings

---

### Expo Go: "Something went wrong"

```bash
# Clear Metro cache and restart
npx expo start --clear

# If that doesn't help, nuke and reinstall node_modules
rm -rf node_modules
npm install
npx expo start --clear
```

---

### NativeWind / Tailwind Styles Not Applying

- Confirm `metro.config.js` wraps the config with `withNativeWind(config, { input: './src/styles/global.css' })`
- Confirm `global.css` is imported at the top of `app/_layout.tsx`
- Run `npx expo start --clear` to force a fresh bundle

---

### JWT Authentication Issues

- Check that `JWT_SECRET` is set (and not empty) in `backend/.env`
- Tokens expire after 7 days by default — log out and log back in to get a fresh token
- Make sure the frontend is sending `Authorization: Bearer <token>` with every protected request (the axios interceptor in `src/services/api.ts` handles this automatically)

---

### Seed Script Fails

```bash
# Run manually with explicit env variable
DB_PROVIDER=mongo-local node src/utils/seed.js

# Check MongoDB is running first
mongod --version
```

---

## 🧩 OOP & Design Principles

While Bazario is a JavaScript/TypeScript project rather than a classical OOP language, it applies equivalent software engineering principles throughout:

| Principle | Implementation |
|---|---|
| **Single Responsibility** | Each file has one job. Controllers handle requests. Services handle business logic. Adapters handle database connectivity. Components render UI. |
| **Separation of Concerns** | Frontend never accesses the database. Backend never contains UI logic. State management is split: Zustand (UI), React Query (server), MMKV (persistence). |
| **Adapter / Strategy Pattern** | The database adapter pattern (`mongoAdapter`, `firestoreAdapter`) allows the database implementation to be swapped without touching a single line of business logic. |
| **DRY (Don't Repeat Yourself)** | Shared UI components (`BazButton`, `BazInput`, `ProductCard`) are defined once and reused everywhere. Axios interceptors handle token injection in one place for all requests. The `errorHandler` middleware formats all error responses consistently. |
| **Encapsulation** | Each Zustand store manages and exposes only its own slice of state. Services encapsulate all API communication. Models encapsulate schema definitions and validation. |
| **Dependency Inversion** | Controllers depend on abstractions (services and the adapter interface), not on concrete database implementations. Swapping MongoDB for Firestore doesn't require touching `authController.js`. |

---

## 🤝 Contributing

Contributions are welcome. Please follow this workflow:

1. **Fork** the repository.
2. **Create a branch** for your feature or fix:
   ```bash
   git checkout -b feature/your-feature-name
   ```
3. **Make your changes** and commit with a clear message:
   ```bash
   git commit -m "Add: brief description of what was added"
   git commit -m "Fix: brief description of what was fixed"
   ```
4. **Push** your branch:
   ```bash
   git push origin feature/your-feature-name
   ```
5. **Open a Pull Request** against the `main` branch with a clear description of the change.

### Code Standards

- TypeScript types must be defined in `src/utils/types.ts` — no `any` types
- New API routes must be documented in the API Reference section of this README
- New environment variables must be added to both `.env.example` files
- All backend routes must go through the `auth` middleware if they require a logged-in user

---

## 👥 Team

Developed as a full-stack semester project demonstrating real-world application architecture.

| Role | Responsibility |
|---|---|
| Full-Stack Lead | Architecture design, backend setup, DB adapter system |
| Mobile Developer | Expo Router navigation, screens, component library |
| Backend Developer | REST API, auth system, admin routes, middleware |
| State & Services | Zustand stores, React Query hooks, axios services |
| UI / Animations | Reanimated animations, NativeWind theming, component polish |
| DevOps & Docs | Deployment configuration, EAS builds, README, seed data |

---

## 📄 License

This project is licensed under the **MIT License** — you are free to use, modify, and distribute it with attribution.

<p align="center">
  <b>BAZARIO</b> — Built for commanders. Designed for dominance. ⚡
</p>