# BringBite

Food delivery platform built with React, Node.js, and MySQL.

## Setup

```bash
# Install dependencies
npm install

# Start development servers
npm run dev
```

## Project Structure

- `bringbite-backend` - Node.js API server
- `bringbite-restaurant` - Restaurant dashboard
- `bringbite-customer` - Customer app
- `bringbite-delivery` - Delivery partner app
- `bringbite-admin` - Admin panel

## Tech Stack

- Frontend: React + TypeScript + Vite
- Backend: Node.js + Express + Prisma
- Database: MySQL
- Auth: JWT

## Environment Variables

Copy `.env.example` to `.env` and configure:

```
DATABASE_URL="mysql://user:password@localhost:3306/bringbite"
JWT_SECRET="your-secret-key"
PORT=5000
```
