# VendorCircle — Grow Together. Buy Smarter.

**VendorCircle** is a full-stack **MERN** group purchasing and supplier marketplace built for small businesses (restaurants, grocery stores, cafes, hotels, bakeries, small retailers, and farm businesses). Multiple businesses pool their requirements into one group order so verified suppliers compete via transparent weighted bidding.

---

## Tech Stack (Strict MERN)

- **Frontend:** React.js + Vite, Tailwind CSS, React Router, Axios, Lucide React, Recharts, Sonner
- **Backend:** Node.js + Express.js, JWT + bcryptjs, dotenv, cors, built-in `http`, `fs`, `Buffer`, `stream`
- **Database:** MongoDB Atlas via Mongoose ODM

---

## 6-Part Project Division (Study & Team Guide)

Every source file in this repository is tagged at Line 1 with its **Part number (`Part 1` to `Part 6`)** and **Team Member**. See [TEAM_PARTS.md](TEAM_PARTS.md) for the full file-by-file breakdown for each member.

| Part | Team Member | Topic | What It Contains | Key Files |
| :--- | :--- | :--- | :--- | :--- |
| **Part 1** | **Rishi** | **Server Setup, Configuration & Error Handling** | Express bootstrap, MongoDB connection, error middleware (`ApiError` + `fs`/`Buffer` logger), seed/test scripts, Vite/Tailwind UI kit | [server.js](server/server.js), [app.js](server/app.js), [db.js](server/config/db.js), [errorMiddleware.js](server/middleware/errorMiddleware.js), [UI.jsx](client/src/components/UI.jsx), [App.jsx](client/src/App.jsx) |
| **Part 2** | **Arjun** | **Product CRUD APIs & MongoDB Integration** | `Product` schema, CRUD endpoints, search/filter/sort queries, public showcase, Marketplace & Supplier Product pages | [Product.js](server/models/Product.js), [productController.js](server/controllers/productController.js), [productRoutes.js](server/routes/productRoutes.js), [MarketplacePage.jsx](client/src/pages/MarketplacePage.jsx), [SupplierProductsPage.jsx](client/src/pages/supplier/SupplierProductsPage.jsx) |
| **Part 3** | **Pravallika** | **Authentication, JWT & Authorization** | `User` schema, `bcryptjs` password hashing, JWT issuance, `protect` & `requireRole` RBAC, Login/Register/Profile & Supplier directory | [User.js](server/models/User.js), [authMiddleware.js](server/middleware/authMiddleware.js), [authController.js](server/controllers/authController.js), [AuthContext.jsx](client/src/context/AuthContext.jsx), [LoginPage.jsx](client/src/pages/LoginPage.jsx), [RegisterPage.jsx](client/src/pages/RegisterPage.jsx) |
| **Part 4** | **Abhiram** | **Group Order Management** | `GroupOrder` schema, create/list/join circles, participant pooling, Buyer dashboard & Group Purchase detail page | [GroupOrder.js](server/models/GroupOrder.js), [groupOrderController.js](server/controllers/groupOrderController.js), [groupOrderRoutes.js](server/routes/groupOrderRoutes.js), [BuyerDashboard.jsx](client/src/pages/buyer/BuyerDashboard.jsx), [GroupOrderDetailPage.jsx](client/src/pages/GroupOrderDetailPage.jsx) |
| **Part 5** | **Shashank** | **Supplier Bidding & Scoring Algorithm** | `Bid` schema, weighted scoring (40/20/20/10/10), submit/update/accept bids, Supplier opportunities & bids views | [Bid.js](server/models/Bid.js), [scoring.js](server/utils/scoring.js), [bidController.js](server/controllers/bidController.js), [BidCard.jsx](client/src/components/BidCard.jsx), [SupplierDashboard.jsx](client/src/pages/supplier/SupplierDashboard.jsx) |
| **Part 6** | **Manivardhan** | **Order Management, Admin & Real-time Communication** | `Order`/`Review`/`Message`/`Notification` models, CSV Stream export, Admin dashboard & management, timeline tracking & chat | [orderController.js](server/controllers/orderController.js), [adminController.js](server/controllers/adminController.js), [OrderTimeline.jsx](client/src/components/OrderTimeline.jsx), [ChatWindow.jsx](client/src/components/ChatWindow.jsx), [AdminDashboard.jsx](client/src/pages/admin/AdminDashboard.jsx), [AdminManagePage.jsx](client/src/pages/admin/AdminManagePage.jsx) |

*(See [server/README.md](server/README.md) for backend details and [client/README.md](client/README.md) for frontend details.)*

---

## Local Setup & Running

1. **Install dependencies:**
   ```bash
   npm install
   npm --prefix server install
   npm --prefix client install
   ```
2. **Environment Variables:**
   - `server/.env`:
     ```env
     MONGO_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/vendorcircle?retryWrites=true&w=majority
     JWT_SECRET=vendorcircle_dev_jwt_secret_2026
     JWT_EXPIRES_IN=7d
     PORT=5000
     NODE_ENV=development
     CLIENT_URL=http://localhost:5173
     ```
   - `client/.env`:
     ```env
     VITE_API_URL=http://localhost:5000/api
     VITE_SOCKET_URL=http://localhost:5000
     ```
3. **Seed realistic demo data:**
   ```bash
   npm run seed
   ```
4. **Run both frontend and backend concurrently:**
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API: `http://localhost:5000` (Health: `http://localhost:5000/api/health`)

### Seeded Demo Credentials
| Role | Email | Password | Business |
| :--- | :--- | :--- | :--- |
| **Buyer** | `buyer@vendorcircle.in` | `Demo@123` | SpiceRoute Bistro |
| **Buyer 2** | `annapurna@vendorcircle.in` | `Demo@123` | Annapurna Grocers |
| **Supplier (Verified)** | `supplier@vendorcircle.in` | `Demo@123` | GreenLeaf Agro Suppliers |
| **Supplier (Pending)** | `sahyadri@vendorcircle.in` | `Demo@123` | Sahyadri Organics |
| **Admin** | `admin@vendorcircle.in` | `Admin@123` | VendorCircle Operations |

---

## Deployment Guide (GitHub → Render + Vercel + MongoDB Atlas)

### 1. MongoDB Atlas Network Access
- In MongoDB Atlas → **Network Access** → **+ Add IP Address** → select **Allow Access from Anywhere (`0.0.0.0/0`)** so cloud servers can connect.
- Note: [server/config/db.js](server/config/db.js) automatically configures `dns.setServers(['8.8.8.8', '1.1.1.1'])` for `mongodb+srv://` to prevent `querySrv ECONNREFUSED` on Windows DNS resolvers.

### 2. Deploy Backend (`server/`) on Render
1. Go to [render.com](https://render.com) → **New +** → **Web Service** → select your GitHub repository.
2. Settings:
   - **Root Directory**: `server`
   - **Runtime**: `Node`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
3. Add Environment Variables: `MONGO_URI`, `JWT_SECRET`, `JWT_EXPIRES_IN=7d`, `NODE_ENV=production`, `CLIENT_URL=http://localhost:5173`.
4. Test live URL: `https://<your-render-app>.onrender.com/api/health`.

### 3. Deploy Frontend (`client/`) on Vercel
1. Go to [vercel.com](https://vercel.com) → **Add New Project** → import your GitHub repository.
2. Settings:
   - **Root Directory**: `client`
   - **Framework Preset**: `Vite`
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - SPA routing is handled by [client/vercel.json](client/vercel.json) so refreshing `/login` or `/buyer/dashboard` never 404s.
3. Add Environment Variables:
   - `VITE_API_URL=https://<your-render-app>.onrender.com/api`
   - `VITE_SOCKET_URL=https://<your-render-app>.onrender.com`
4. After deploying, update `CLIENT_URL` on Render to `https://<your-vercel-app>.vercel.app,http://localhost:5173`.

---

## Important API Paths Summary

| Domain | Method & Path | Role / Auth | Purpose |
| :--- | :--- | :--- | :--- |
| **Health** | `GET /api/health` | Public | Verify Express server is up |
| **Public** | `GET /api/public/showcase` | Public | Landing page live DB preview & metrics |
| **Auth** | `POST /api/auth/register` | Public | Register `buyer` or `supplier` (bcrypt + JWT) |
| **Auth** | `POST /api/auth/login` | Public | Login & receive Bearer JWT |
| **Auth** | `GET /api/auth/me` | Protected (Any) | Get current logged-in user |
| **Products** | `GET /api/products` | Public | Search & filter wholesale catalog |
| **Products** | `POST /api/products` | `supplier`, `admin` | Add new product (`201` / `403` for buyer) |
| **Products** | `PUT /api/products/:id` | `supplier`, `admin` | Edit own product |
| **Products** | `DELETE /api/products/:id` | `supplier`, `admin` | Delete own product |
| **Group Orders** | `GET /api/group-orders` | Public | List/filter purchasing circles |
| **Group Orders** | `POST /api/group-orders` | `buyer`, `admin` | Create new group purchase (`201` / `403` for supplier) |
| **Group Orders** | `POST /api/group-orders/:id/join` | `buyer`, `admin` | Join circle & add quantity |
| **Group Orders** | `GET /api/group-orders/:id/bids` | Public | Get weighted-score ranked bids |
| **Bids** | `POST /api/bids` | `supplier`, `admin` | Submit competitive quote (`201`) |
| **Bids** | `GET /api/bids/my` | `supplier`, `admin` | List supplier's own bids |
| **Bids** | `PUT /api/bids/:id` | `supplier`, `admin` | Update pending bid |
| **Bids** | `POST /api/bids/:id/accept` | `buyer` (creator), `admin` | Accept winning bid, reject others, create Order |
| **Orders** | `GET /api/orders` | Protected (Any) | List role-scoped orders |
| **Orders (Stream)** | `GET /api/orders/export` | Protected (Any) | Stream orders as CSV (`Readable` + `Transform` + `.pipe(res)`) |
| **Orders** | `GET /api/orders/:id` | Protected (Any) | View order status & 6-stage `statusHistory` |
| **Orders** | `PATCH /api/orders/:id/status` | `supplier`, `admin` | Advance status (`Order Created` → `Delivered`) |
| **Reviews** | `POST /api/reviews` | `buyer`, `admin` | Rate delivered order & update supplier rating |
| **Messages** | `GET /api/messages` & `POST /api/messages` | Protected (Any) | Buyer ↔ Supplier chat |
| **Notifications** | `GET /api/notifications` | Protected (Any) | Fetch unread/read alerts |
| **Admin** | `GET /api/admin/dashboard` | `admin` | Live MongoDB aggregations & chart series |
| **Admin (fs/Buffer)** | `GET /api/admin/logs` | `admin` | Read error logs from disk via `fs.promises` + `Buffer` |
| **Admin** | `PATCH /api/admin/suppliers/:id/verify` | `admin` | Approve/revoke supplier verification badge |
| **Admin** | `PATCH /api/admin/users/:id/suspend` | `admin` | Suspend/reinstate user account |

---

## Postman Testing Guide (Step-by-Step Operations)

Import [VendorCircle.postman_collection.json](VendorCircle.postman_collection.json) into Postman and set `baseUrl` to `http://localhost:5000/api` (or `https://<your-render-app>.onrender.com/api`).

### 1. Register (`POST /api/auth/register`) → `201 Created`
```json
{
  "name": "Riya Sharma",
  "email": "riya@spicegarden.in",
  "password": "Password123",
  "phone": "+91 98450 99887",
  "role": "buyer",
  "businessName": "Spice Garden Kitchen",
  "businessType": "Restaurant",
  "location": "Koramangala, Bengaluru"
}
```

### 2. Login (`POST /api/auth/login`) → `200 OK`
```json
{
  "email": "buyer@vendorcircle.in",
  "password": "Demo@123"
}
```
Copy `token` and set **Authorization → Bearer Token** in subsequent requests.

### 3. Protected Route & Role-Based `403` vs `201` Check
- **Get Profile**: `GET /api/auth/me` (with Bearer token → `200 OK`; without token → `401 Unauthorized`).
- **Create Product (`POST /api/products`)**:
  - With **Buyer** token → **`403 Forbidden`** (`Access denied. Required role: supplier or admin.`)
  - With **Supplier** token (`supplier@vendorcircle.in` / `Demo@123`) → **`201 Created`**:
  ```json
  {
    "name": "Organic Basmati Rice",
    "category": "Grains & Pulses",
    "description": "12-month aged basmati rice in 25kg sacks",
    "unit": "kg",
    "price": 78,
    "minOrderQuantity": 50,
    "stock": 2000
  }
  ```

### 4. Create Group Order (`POST /api/group-orders`) → `201 Created` (Buyer Token)
```json
{
  "product": "Aged Sona Masoori Rice (Grade A)",
  "category": "Grains & Pulses",
  "unit": "kg",
  "targetQuantity": 600,
  "initialQuantity": 150,
  "minContribution": 50,
  "targetPrice": 46,
  "deadline": "2026-12-30T00:00:00.000Z",
  "deliveryLocation": "Indiranagar, Bengaluru",
  "description": "Monthly bulk rice group buy."
}
```

### 5. Join Group Order (`POST /api/group-orders/<groupOrderId>/join`) → `200 OK` (Buyer Token)
```json
{
  "quantity": 100
}
```

### 6. Submit Bid (`POST /api/bids`) → `201 Created` (Supplier Token)
```json
{
  "groupOrderId": "<groupOrderId>",
  "pricePerUnit": 44,
  "quantity": 600,
  "deliveryDays": 2,
  "message": "Direct mill-lot Grade A rice with free unloading."
}
```

### 7. See Ranked Bids (`GET /api/group-orders/<groupOrderId>/bids`) → `200 OK`
Returns all bids scored 0–100 with `"isBestOverall": true` on the highest-scoring supplier.

### 8. Accept Winning Bid (`POST /api/bids/<bidId>/accept`) → `200 OK` (Group Creator Buyer Token)
```json
{
  "deliveryAddress": "100 Feet Road, Indiranagar, Bengaluru"
}
```

### 9. Check & Update Order Status
- **See all orders**: `GET /api/orders` (any logged-in role)
- **See single order status & timeline**: `GET /api/orders/<orderId>`
- **Update status** (`PATCH /api/orders/<orderId>/status`, **Supplier** token):
```json
{
  "status": "Delivered",
  "note": "Delivered and signed at buyer warehouse"
}
```
Allowed values: `"Order Created"`, `"Supplier Confirmed"`, `"Processing"`, `"Packed"`, `"Shipped"`, `"Delivered"`.

### 10. Submit Review (`POST /api/reviews`) → `201 Created` (Buyer Token)
```json
{
  "orderId": "<orderId>",
  "rating": 5,
  "comment": "Fresh stock and punctual morning delivery!"
}
```

---

## Course Syllabus Module Mapping (Modules 1 – 10)

| Syllabus Module | Concepts Used | Exact Implementation in VendorCircle |
| :--- | :--- | :--- |
| **Module 1 – Node.js & Express Fundamentals** | HTTP server, methods, status codes, modular routing, `req`/`res` | [server.js](server/server.js), [app.js](server/app.js), `server/routes/*` |
| **Module 2 – SQLite & Relational Concepts** | Schema & keys/references *(Note: implemented on MongoDB Atlas + Mongoose per Modules 8–10)* | ObjectId `ref` relations & indexes in `server/models/*` |
| **Module 3 – RESTful API & Validation** | REST endpoints, `req.params`, `req.query`, JSON responses, validation | `server/controllers/*`, [ApiError.js](server/utils/ApiError.js) |
| **Module 4 – Authentication & User Management** | Register/Login, `bcryptjs` hashing, JWT generation & verification | [authController.js](server/controllers/authController.js), [User.js](server/models/User.js) |
| **Module 5 – Middleware, RBAC & Error Handling** | Custom middleware, `protect`, `requireRole`, error logging | [authMiddleware.js](server/middleware/authMiddleware.js), [app.js](server/app.js), [errorMiddleware.js](server/middleware/errorMiddleware.js) |
| **Module 6 – File Handling & Async Operations** | `fs.promises`, `Buffer`, `async/await`, async error handling | [errorMiddleware.js](server/middleware/errorMiddleware.js), `GET /api/admin/logs` |
| **Module 7 – Streams & Data Processing** | `Readable`, `Transform`, `Writable` (`res`), `.pipe()`, `Buffer` | [orderController.js](server/controllers/orderController.js), `GET /api/orders/export` |
| **Module 8 – MongoDB & Node.js Integration** | MongoDB Atlas, Mongoose schemas, models, `connectDB` | [db.js](server/config/db.js), `server/models/*` |
| **Module 9 – MongoDB CRUD & Queries** | CRUD, query params, filtering, case-insensitive `$regex`, `?sort=` | [productController.js](server/controllers/productController.js), [groupOrderController.js](server/controllers/groupOrderController.js) |
| **Module 10 – Secure MongoDB APIs & Postman** | Protected MongoDB APIs, RBAC, Postman collection, automated tests | [VendorCircle.postman_collection.json](VendorCircle.postman_collection.json), [api.test.js](server/tests/api.test.js) |

---

## Important Viva Questions & Answers

1. **What problem does VendorCircle solve?**
   Small businesses (restaurants, cafes, grocers, bakeries) buy raw materials in small quantities and pay high retail/distributor rates. VendorCircle pools their orders into collective **Group Orders** so verified suppliers compete via transparent bidding, lowering costs by 10–20%.

2. **Why did you choose the MERN stack for this project?**
   MongoDB stores flexible nested documents like `GroupOrder.participants` and `Order.statusHistory` cleanly; Mongoose enforces schemas and `ref` relationships; Express + Node.js powers both REST APIs and Socket.IO realtime events on one HTTP server; React + Vite delivers a fast role-based SPA.

3. **How does authentication and password security work?**
   On registration, `bcryptjs` hashes the password with 10 salt rounds before saving. The `User` schema sets `select: false` on `password` so queries never leak password hashes. On login, `bcrypt.compare()` verifies the password and `jsonwebtoken` signs a JWT (`{ id, role }`) with `JWT_SECRET`.

4. **How is Role-Based Access Control (RBAC) implemented?**
   [authMiddleware.js](server/middleware/authMiddleware.js) exports two middlewares: `protect` (verifies `Authorization: Bearer <token>`, loads `req.user`, blocks suspended users) and `requireRole(...roles)` (checks `roles.includes(req.user.role)` and returns `403 Forbidden` if unauthorized, e.g., preventing a `buyer` from calling `POST /api/products`).

5. **How does the Supplier Bid Scoring Algorithm work instead of picking only the cheapest price?**
   In [scoring.js](server/utils/scoring.js), each bid is scored out of 100 using 5 weighted criteria: **Price (40%)**, **Delivery Days (20%)**, **Supplier Rating (20%)**, **Reliability Score (10%)**, and **Distance in km (10%)**. The highest-scoring bid is automatically tagged `isBestOverall: true`.

6. **What happens in the database when a buyer accepts a bid (`POST /api/bids/:id/accept`)?**
   1) The chosen `Bid` status becomes `accepted`.
   2) All competing bids for that `groupOrderId` are updated to `rejected` via `Bid.updateMany`.
   3) The `GroupOrder` status changes to `awarded` and stores `selectedBidId`.
   4) A new `Order` document is created with `Order Created` in `statusHistory`.
   5) A persistent `Notification` is saved and emitted to the supplier via Socket.IO.

7. **How does the notification & messaging system work?**
   Every bid submission, bid acceptance, order status update, or chat message saves a `Notification` or `Message` document in MongoDB via Mongoose (`createNotification` in [notificationService.js](server/services/notificationService.js)), and the frontend polls REST endpoints (`/api/notifications` and `/api/messages`) cleanly with Axios.

8. **Why did MongoDB Atlas throw `querySrv ECONNREFUSED` on Windows and how did you fix it?**
   Node.js uses `c-ares` for DNS SRV lookups (`mongodb+srv://`), which can fail against local Windows DNS resolvers. Calling `dns.setServers(['8.8.8.8', '1.1.1.1'])` in [db.js](server/config/db.js) before `mongoose.connect()` resolves the Atlas shard records reliably.

9. **How are Admin analytics calculated?**
   [adminController.js](server/controllers/adminController.js) computes KPIs (`totalUsers`, `totalSuppliers`, `activeGroups`, `totalOrders`, `totalTransactionValue`) and chart time series directly from live MongoDB documents (`GroupOrder`, `Order`, `User`, `Product`) rather than hardcoding static numbers.

10. **How does `OrderTimeline` track delivery?**
    Each `Order` stores `orderStatus` and a `statusHistory` array (`[{ status, updatedAt, note }]`) across 6 stages: `Order Created → Supplier Confirmed → Processing → Packed → Shipped → Delivered`. Suppliers advance stages via `PATCH /api/orders/:id/status`, which updates MongoDB and pushes a realtime Socket.IO toast/event to the buyer.

11. **How did you handle CORS and SPA routing for production deployment?**
    In [app.js](server/app.js) and [server.js](server/server.js), `CLIENT_URL` supports comma-separated origins and strips trailing slashes so Vercel + localhost both work. In [client/vercel.json](client/vercel.json), all routes rewrite to `/index.html` so React Router deep links never 404 on reload.

12. **How are reviews tied to supplier ratings?**
    `Review` has a unique compound index `{ orderId: 1, reviewerId: 1 }` so a buyer can review an order only once. When a review is created (`POST /api/reviews`), MongoDB `Review.aggregate` recalculates the supplier's average `rating` and `reviewCount` on the `User` document.
