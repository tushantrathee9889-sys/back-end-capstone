# ShopSphere — Full-Stack E-Commerce Platform (Capstone Project)

A capstone-ready **MERN Full-Stack E-Commerce Web Application** built to fulfill all requirements of the **Full-Stack Web Development Capstone Project Handbook (Project 3 — E-Commerce Platform)**.

---

## 1. Project Overview & Features

### Customer Features
- **Authentication & Security:** Register, Login, Logout, Forgot/Reset Password flow, `bcrypt` password hashing, `JWT` authentication, and protected routes.
- **Product Catalogue & Discovery:** Browse products, category filtering, keyword search (debounced), price range filter, in-stock filter, sorting (newest, price low-high, price high-low, top rated), and pagination.
- **Product Details:** Multi-image gallery, full description, size/color variant selector, stock status, add to cart/wishlist, and verified-purchase reviews/ratings (only customers with a delivered order can review).
- **Persistent Cart & Wishlist:** Database-backed cart and wishlist per logged-in user, quantity controls, subtotal/tax/shipping calculation, and move-to-cart actions.
- **Checkout & Delivery Addresses:** Saved address management (create/edit/delete/default) and delivery address selection at checkout.
- **Mock Payment Simulation:** Clearly labelled **Demo / Sandbox Payment Flow** (Simulate Success / Simulate Failure) — **never collects real card data**.
- **Order Management & Tracking:** Order confirmation screen, order history, detailed order view with step-by-step status tracker (`Placed → Confirmed → Shipped → Delivered / Cancelled`), and order cancellation for eligible orders.

### Admin Features (Role-Protected on Backend & Frontend)
- **Admin Dashboard:** Total revenue, total orders, total customers, total products, order status breakdown, low-stock alerts, and recent orders table.
- **Product Management (CRUD):** Create, edit, and delete products with stock, variants, category, image URLs, and destructive-action confirmation modal.
- **Category Management (CRUD):** Create, edit, and delete categories with automatic slug generation.
- **Order Management:** View all customer orders, filter by status, and move orders through the allowed fulfilment lifecycle (`Placed → Confirmed → Shipped → Delivered`) or cancel eligible orders.

---

## 2. Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, Vite, React Router v6, Tailwind CSS, Axios, Lucide React |
| **Backend** | Node.js, Express.js, REST APIs, Centralized Error Handling |
| **Database** | MongoDB + Mongoose ODM |
| **Authentication** | JSON Web Tokens (`JWT`), `bcryptjs` password hashing, Role-based Middleware |
| **Tools & Deployment** | Git & GitHub, Postman (`postman_collection.json`), Vercel (Frontend), Render (Backend), MongoDB Atlas |

---

## 3. Folder Structure

```text
ecommerce-capstone/
├── client/
│   ├── src/
│   │   ├── assets/         # SVG logo & static assets
│   │   ├── components/     # Navbar, Footer, ProductCard, ConfirmModal, ProtectedRoute, Toasts
│   │   ├── context/        # AuthContext, CartContext, ToastContext
│   │   ├── hooks/          # useDebounce
│   │   ├── pages/          # Customer pages & admin/ dashboard pages
│   │   └── services/       # Axios API client & endpoint helpers
│   ├── .env.example
│   └── package.json
├── server/
│   ├── config/             # MongoDB connection (db.js)
│   ├── controllers/        # Business logic for auth, products, categories, cart, wishlist, addresses, orders, admin
│   ├── middleware/         # JWT auth, role authorization, validation, centralized error handler
│   ├── models/             # Mongoose schemas (User, Address, Category, Product, Cart, Wishlist, Order, Review)
│   ├── routes/             # REST API route definitions
│   ├── utils/              # JWT helper
│   ├── seed.js             # Seeds demo users, categories, 12 products, address & sample order
│   ├── server.js           # Express app entry point
│   ├── .env.example
│   └── package.json
├── postman_collection.json # Import into Postman for API demo/testing
└── README.md
```

---

## 4. Environment Variables

Create `.env` files from the provided `.env.example` templates. **Never commit `.env` files to GitHub.**

### `server/.env`
```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@<cluster>.mongodb.net/shopsphere?retryWrites=true&w=majority
JWT_SECRET=replace_with_a_strong_random_secret_key
JWT_EXPIRES_IN=7d
CLIENT_URL=http://localhost:5173
```

### `client/.env`
```env
VITE_API_URL=http://localhost:5000/api
```

---

## 5. Local Setup & Run Guide

### Prerequisites
- Node.js v18+ and npm
- MongoDB Atlas account (free tier) or local MongoDB Community Server

### Step 1: Configure & Seed Backend
```bash
cd server
npm install
Copy-Item .env.example .env  # PowerShell; on macOS/Linux use: cp .env.example .env
# Edit server/.env and paste your MONGO_URI and JWT_SECRET
npm run seed
npm run dev
```
The backend API will run at `http://localhost:5000`. The health check is available at `http://localhost:5000/api/health`.

### Step 2: Configure & Run Frontend
Open a second terminal:
```bash
cd client
npm install
Copy-Item .env.example .env  # PowerShell; on macOS/Linux use: cp .env.example .env
npm run dev
```
The frontend will run at `http://localhost:5173`.

---

## 6. Demo Credentials (Created by `npm run seed`)

| Role | Email | Password |
|---|---|---|
| **Admin** | `admin@shopsphere.demo` | `Admin@123` |
| **Customer** | `customer@shopsphere.demo` | `Customer@123` |

---

## 7. Database Schema Overview

1. **User**: `name`, `email` (unique), `passwordHash`, `role` (`customer` | `admin`), `phone`, `resetCode`, `resetCodeExpires`.
2. **Address**: `userId` (ref User), `label`, `fullName`, `phone`, `street`, `city`, `state`, `postalCode`, `country`, `isDefault`.
3. **Category**: `name` (unique), `slug` (unique), `description`, `image`.
4. **Product**: `name`, `slug`, `description`, `price`, `images[]`, `categoryId` (ref Category), `stock`, `variants[{ name, options[] }]`, `status` (`active` | `inactive`), `ratingAvg`, `ratingCount`.
5. **Cart**: `userId` (unique ref User), `items[{ productId, quantity, selectedVariant }]`.
6. **Wishlist**: `userId` (unique ref User), `productIds[]` (ref Product).
7. **Order**: `userId`, `orderNumber` (unique), `addressSnapshot`, `itemsSnapshot[]`, `subtotal`, `shippingFee`, `tax`, `total`, `paymentMethod`, `paymentStatus`, `mockTransactionId`, `orderStatus`, `statusHistory[]`.
8. **Review**: `userId`, `productId`, `rating` (1–5), `comment`.

---

## 8. REST API Endpoint List

### Auth (`/api/auth`)
- `POST /api/auth/register` — Register new customer account
- `POST /api/auth/login` — Authenticate and receive JWT token
- `GET /api/auth/me` — Get logged-in user profile *(Protected)*
- `PUT /api/auth/profile` — Update profile details *(Protected)*
- `PUT /api/auth/change-password` — Change password *(Protected)*
- `POST /api/auth/forgot-password` — Generate demo reset code
- `POST /api/auth/reset-password` — Reset password using demo code

### Categories (`/api/categories`)
- `GET /api/categories` — List all categories *(Public)*
- `POST /api/categories` — Create category *(Admin)*
- `PUT /api/categories/:id` — Update category *(Admin)*
- `DELETE /api/categories/:id` — Delete category *(Admin)*

### Products (`/api/products`)
- `GET /api/products` — List products with `search`, `category`, `minPrice`, `maxPrice`, `inStock`, `sort`, `page`, `limit` *(Public)*
- `GET /api/products/:id` — Get single product details + reviews *(Public)*
- `POST /api/products` — Create product *(Admin)*
- `PUT /api/products/:id` — Update product *(Admin)*
- `DELETE /api/products/:id` — Delete product *(Admin)*
- `POST /api/products/:id/reviews` — Add/update product review *(Customer)*

### Cart & Wishlist (`/api/cart`, `/api/wishlist`)
- `GET /api/cart` — Fetch user cart *(Protected)*
- `POST /api/cart` — Add item to cart *(Protected)*
- `PUT /api/cart/:itemId` — Update item quantity *(Protected)*
- `DELETE /api/cart/:itemId` — Remove item from cart *(Protected)*
- `DELETE /api/cart` — Clear cart *(Protected)*
- `GET /api/wishlist` — Fetch user wishlist *(Protected)*
- `POST /api/wishlist/toggle` — Add/remove product in wishlist *(Protected)*

### Addresses (`/api/addresses`)
- `GET /api/addresses` — List saved addresses *(Protected)*
- `POST /api/addresses` — Add address *(Protected)*
- `PUT /api/addresses/:id` — Update address *(Protected)*
- `DELETE /api/addresses/:id` — Delete address *(Protected)*

### Orders (`/api/orders`)
- `POST /api/orders` — Validate stock, process mock payment, decrement stock, create order & clear cart *(Protected)*
- `GET /api/orders/my` — List logged-in customer's orders *(Protected)*
- `GET /api/orders/:id` — Get single order details (owner or Admin) *(Protected)*
- `PATCH /api/orders/:id/cancel` — Cancel Placed/Confirmed order & restore stock *(Protected)*
- `GET /api/orders` — List all orders with status filter *(Admin)*
- `PATCH /api/orders/:id/status` — Update order status (`Placed`, `Confirmed`, `Shipped`, `Delivered`, `Cancelled`) *(Admin)*

### Admin Analytics (`/api/admin`)
- `GET /api/admin/stats` — Revenue, order counts, status breakdown, low-stock items, recent orders *(Admin)*

---

## 9. Deployment Guide (Vercel + Render + MongoDB Atlas)

1. **Database (MongoDB Atlas):** Create a free M0 cluster, whitelist `0.0.0.0/0`, create a DB user, and copy the connection string.
2. **Backend (Render):** Create a new Web Service pointing to the `server` root directory, Build Command `npm install`, Start Command `npm start`, and set `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN`, and `CLIENT_URL` (your Vercel URL).
3. **Frontend (Vercel):** Import the GitHub repo, set Root Directory to `client`, Framework Preset `Vite`, and add `VITE_API_URL=https://<your-render-app>.onrender.com/api`.


---

## 10. Important Capstone Notes & Verification

- This is an educational mock-payment application. It does not connect to a real payment gateway and must not collect real card details, CVVs, or UPI PINs.
- Product reviews are accepted only when the signed-in customer has a **Delivered** order containing that product.
- Admin fulfilment transitions are restricted to `Placed → Confirmed → Shipped → Delivered`. Eligible orders may be cancelled; cancelled and delivered orders are terminal.
- MongoDB transactions require Atlas or a replica-set deployment. The application includes a compensating fallback for local standalone MongoDB, but replica-set transactions are recommended for reliable multi-document atomicity.
- The CORS allowlist is configured with comma-separated frontend origins in `CLIENT_URL`. For local development, use `http://localhost:5173`.
- Demo credentials are created only after running `npm run seed`. The seed script clears and recreates the demo database collections, so **never run it against a database containing real or important data**.
- Before submission, run the backend and frontend locally, test customer and admin flows, and verify persistence after refreshing the browser. A successful source-code review alone does not prove deployment or runtime behaviour.

### Suggested manual test sequence

1. Run `npm run seed` against a disposable/demo database.
2. Sign in with the customer demo account and add a product to the cart.
3. Save a delivery address and place a successful mock order.
4. Attempt a failed mock payment and confirm that no order is created and stock is unchanged.
5. Sign in as Admin and move the order through Confirmed, Shipped, and Delivered.
6. Sign back in as the customer and submit a review for the delivered product.
7. Try reviewing a product that has not been delivered to this customer; the API should return `403`.
8. Cancel an eligible order and confirm stock is restored exactly once.
9. Refresh the browser and verify that the database-backed cart, orders, and reviews remain available.


See [`TESTING-CHECKLIST.md`](./TESTING-CHECKLIST.md) for Windows PowerShell startup commands and a step-by-step manual test plan.
