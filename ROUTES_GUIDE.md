# BringBite - Complete Routes Guide

This document contains all routes for the 4 separate React applications.

---

## 🍔 Customer App (Port: 5173)

**Base URL:** `http://localhost:5173`

### Routes:
- `/` - Home page (Food Platform)
- `/restaurants` - Restaurant listing
- `/menu/:id` - Restaurant menu (dynamic ID)
- `/checkout` - Checkout page
- `/auth` - Customer login/signup
- `/profile` - Customer profile
- `/order-tracking/:orderId` - Track order (dynamic order ID)
- `/partner-with-us` - Redirects to Restaurant Registration (Port 5174)
- `/drive-with-us` - Redirects to Delivery Registration (Port 5175)

**Start Command:**
```bash
cd bringbite/bringbite-customer
npm run dev
```

**Environment Variables:**
Create a `.env` file with:
```
VITE_RESTAURANT_URL=http://localhost:5174
VITE_DELIVERY_URL=http://localhost:5175
```

---

## 🍽️ Restaurant Partner App (Port: 5174)

**Base URL:** `http://localhost:5174`

### Routes:
- `/` - Restaurant Dashboard
- `/auth` - Restaurant login
- `/register` - Restaurant registration/landing page
- `/orders` - Order management
- `/menu` - Menu editor
- `/earnings` - Earnings & payouts
- `/analytics` - Analytics & reports
- `/settings` - Restaurant settings

**Start Command:**
```bash
cd bringbite/bringbite-restaurant
npm run dev
```

---

## 🏍️ Delivery Rider App (Port: 5175)

**Base URL:** `http://localhost:5175`

### Routes:
- `/` - Rider Dashboard
- `/auth` - Rider login
- `/register` - Rider registration/landing page
- `/tasks` - Delivery tasks
- `/earnings` - Earnings & payouts
- `/stats` - Performance stats
- `/profile` - Rider profile

**Start Command:**
```bash
cd bringbite/bringbite-delivery
npm run dev
```

---

## 👨‍💼 Admin Panel (Port: 5176)

**Base URL:** `http://localhost:5176`

### Routes:

#### Admin Panel
- `/` - Admin Dashboard
- `/pos` - Point of Sale

#### Food Management
- `/categories` - Category list
- `/sub-categories` - Sub categories
- `/bulk-import` - Bulk import
- `/add-food` - Add new food
- `/food-list` - Food list
- `/food-reviews` - Food reviews
- `/addons` - Addons management

#### Restaurant Management
- `/zones` - Zone setup
- `/cuisines` - Cuisines
- `/add-restaurant` - Add restaurant
- `/restaurants` - Restaurant list
- `/join-requests` - New join requests

#### Order Management
- `/orders` - All orders
- `/refunds` - Refund requests
- `/dispatch` - Dispatch management

#### User Management
- `/users` - Customer list
- `/wallet` - Wallet management
- `/deliverymen` - Delivery fleet

#### Promotions
- `/promotions` - Campaigns
- `/coupons` - Coupons
- `/banners` - Banners

#### Reports & Analytics
- `/reports` - Financial reports
- `/food-reports` - Food reports
- `/disbursement` - Disbursements

#### System Management
- `/settings` - Business settings
- `/3rd-party` - 3rd party config
- `/support` - Help & support

**Start Command:**
```bash
cd bringbite/bringbite-admin
npm run dev
```

---

## 🚀 Running All Apps Together

You can run all 4 apps simultaneously in different terminals:

**Terminal 1 - Customer:**
```bash
cd bringbite/bringbite-customer && npm run dev
```

**Terminal 2 - Restaurant:**
```bash
cd bringbite/bringbite-restaurant && npm run dev
```

**Terminal 3 - Delivery:**
```bash
cd bringbite/bringbite-delivery && npm run dev
```

**Terminal 4 - Admin:**
```bash
cd bringbite/bringbite-admin && npm run dev
```

---

## ✅ Fixed Issues

1. ✅ Removed `/restaurant`, `/delivery`, `/admin` prefixes from internal routes
2. ✅ Fixed broken navigation links
3. ✅ Updated all menu items to use correct paths
4. ✅ Fixed logout redirects
5. ✅ Removed non-existent `/partner-with-us` route
6. ✅ All apps now use clean, relative routes

---

## 📝 Notes

- Each app is completely independent
- No cross-app routing (each app has its own Router)
- All routes are relative to the app's base URL
- Redux is configured in Restaurant app only
- Context API is used in Customer and Delivery apps
- Admin app uses localStorage for auth
