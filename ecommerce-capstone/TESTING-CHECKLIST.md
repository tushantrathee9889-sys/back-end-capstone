# ShopSphere — Final Testing Checklist

Use a demo database only. `npm run seed` deletes and recreates the demo collections.

## A. Start the application (Windows PowerShell)

### 1. Backend terminal
```powershell
cd ecommerce-capstone\server
Copy-Item .env.example .env
# Open .env and set MONGO_URI and a long random JWT_SECRET
npm install
npm run seed
npm run dev
```

Expected: `MongoDB connected` and `ShopSphere server running on http://localhost:5000`.

Health check: open `http://localhost:5000/api/health`.

### 2. Frontend terminal
```powershell
cd ecommerce-capstone\client
Copy-Item .env.example .env
npm install
npm run dev
```

Open `http://localhost:5173`.

## B. Demo accounts

| Role | Email | Password |
|---|---|---|
| Admin | admin@shopsphere.demo | Admin@123 |
| Customer | customer@shopsphere.demo | Customer@123 |

These accounts exist only after seeding the demo database.

## C. Functional test cases

| # | Test | Expected result |
|---|---|---|
| 1 | Register a new customer | Account is created and user is logged in |
| 2 | Log out and log in | Valid credentials work; invalid credentials are rejected |
| 3 | Browse, search, filter and sort products | Product list responds to selected filters |
| 4 | Add product to cart and change quantity | Cart is persisted and subtotal updates |
| 5 | Save an address | Address appears in checkout |
| 6 | Place a successful mock payment order | Order is created, stock decreases, cart clears |
| 7 | Simulate failed mock payment | API returns payment failure; no order is created; stock is unchanged |
| 8 | Admin creates/edits/deactivates a product | Product changes persist; inactive product is hidden publicly |
| 9 | Admin changes order status | Only Placed → Confirmed → Shipped → Delivered is accepted |
| 10 | Customer attempts review before delivery | API rejects with HTTP 403 |
| 11 | Customer reviews a delivered product | Review is saved and rating summary updates |
| 12 | Cancel an eligible order | Order is cancelled and stock is restored once |
| 13 | Try accessing admin API as customer | API rejects with HTTP 403 |
| 14 | Refresh the browser | Database-backed user data remains available |

## D. API testing

Import `postman_collection.json` into Postman. Sign in first and use the returned JWT as a Bearer token for protected requests.

## E. Before submission

- [ ] `npm run build` succeeds in `client`.
- [ ] Backend starts without errors.
- [ ] All test cases above pass.
- [ ] GitHub repository contains source code and README, but no `.env` or secrets.
- [ ] Deployment environment variables are configured.
- [ ] Live frontend and backend health check are accessible.
- [ ] You can explain authentication, authorization, database models, CRUD, and at least three APIs in viva.

## Important limitations

- Payment is a clearly labelled mock simulation, not a real payment gateway.
- MongoDB multi-document transactions require Atlas or a replica-set MongoDB deployment. Standalone local MongoDB uses a compensating fallback; replica-set mode is recommended.
- The source has been syntax-checked for backend JavaScript. Frontend build, database integration, browser workflows, and deployment still need to be run and verified in your environment.
