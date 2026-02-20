# 🍔 BringBite - Multi-Platform Food Delivery System

4 separate independent TypeScript applications for different user roles.

## 📦 Projects

```
bringbite/
├── bringbite-customer/      # Customer App (Port: 5173)
├── bringbite-restaurant/    # Restaurant Dashboard (Port: 5174)
├── bringbite-delivery/      # Delivery Rider App (Port: 5175)
└── bringbite-admin/         # Admin Panel (Port: 5176)
```

## 🚀 Quick Start

```bash
# Customer App
cd bringbite-customer
npm run dev

# Restaurant Dashboard
cd bringbite-restaurant
npm run dev

# Delivery App
cd bringbite-delivery
npm run dev

# Admin Panel
cd bringbite-admin
npm run dev
```

## 🛠️ Tech Stack

- **Framework:** React 19.2
- **Language:** TypeScript 5.9
- **Build Tool:** Vite 7.2
- **Routing:** React Router v7
- **Styling:** Tailwind CSS v4
- **Animations:** Framer Motion
- **Icons:** Lucide React

## 📝 Features

### Customer App
- Browse restaurants & menus
- Cart with customization
- Checkout & payment
- Order tracking
- User profile

### Restaurant Dashboard
- Order management
- Menu editor
- Analytics & reports
- Earnings tracking

### Delivery App
- Task management
- Earnings tracker
- Performance stats
- Rider profile

### Admin Panel
- Restaurant management
- Order oversight
- User management
- Financial reports
- System settings

## 🎨 Design System

**Colors:**
- Primary: `#FF8A00` (Orange)
- Dark: `#03081F`
- Success: `#10B981`

**Fonts:**
- Display: Outfit
- Body: Inter

## 🎯 Individual Projects

### 1. Customer App (`bringbite-customer`)
**Port:** 5173  
**Users:** End customers ordering food

**Features:**
- Browse restaurants & menus
- Add items to cart with customization
- Checkout with address & payment
- Order tracking
- User profile & order history

**Routes:**
- `/` - Home page
- `/restaurants` - Restaurant listing
- `/menu/:id` - Restaurant menu
- `/checkout` - Checkout page
- `/order-tracking/:id` - Track order
- `/profile` - User profile

---

### 2. Restaurant Dashboard (`bringbite-restaurant`)
**Port:** 5174  
**Users:** Restaurant owners & managers

**Features:**
- Real-time order management
- Menu editor (add/edit/delete items)
- Analytics & reports
- Earnings tracking
- Restaurant settings

**Routes:**
- `/` - Dashboard
- `/orders` - Order management
- `/menu` - Menu editor
- `/analytics` - Analytics
- `/earnings` - Earnings
- `/settings` - Settings

---

### 3. Delivery App (`bringbite-delivery`)
**Port:** 5175  
**Users:** Delivery riders

**Features:**
- Available delivery tasks
- Accept/complete deliveries
- Earnings tracker
- Performance stats
- Rider profile

**Routes:**
- `/` - Dashboard
- `/tasks` - Delivery tasks
- `/earnings` - Earnings
- `/stats` - Statistics
- `/profile` - Profile

---

### 4. Admin Panel (`bringbite-admin`)
**Port:** 5176  
**Users:** Platform administrators

**Features:**
- Restaurant management
- Order oversight
- User management
- Delivery fleet management
- Financial reports
- System settings
- Promotions & coupons

**Routes:**
- `/` - Dashboard
- `/restaurants` - Restaurant management
- `/orders` - Order management
- `/users` - User management
- `/deliverymen` - Delivery fleet
- `/reports` - Financial reports
- `/settings` - System settings
- And many more...

---

## 🛠️ Tech Stack

- **Framework:** React 19.2
- **Build Tool:** Vite 7.2
- **Routing:** React Router v7
- **Styling:** Tailwind CSS v4
- **Animations:** Framer Motion
- **Icons:** Lucide React

## 📝 Development Notes

- Each project is independent and can be deployed separately
- Shared components can be extracted to a separate package if needed
- All projects use the same design system (colors, fonts, spacing)
- Mock data is used currently - backend integration pending

## 🎨 Design System

**Colors:**
- Primary: `#FF8A00` (Orange)
- Dark: `#03081F`
- Success: `#10B981`

**Fonts:**
- Display: Outfit
- Body: Inter

## 🔄 Migration Status

- ✅ Projects created
- 🔄 Code separation in progress
- ⏳ Backend integration pending
- ⏳ Shared component library pending

## 📞 Support

For any issues or questions, please contact the development team.
