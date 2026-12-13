# VendorCircle — Grow Together. Buy Smarter.

**VendorCircle** is a full-stack **MERN** group purchasing and supplier marketplace built for small businesses (restaurants, grocery stores, cafes, hotels, bakeries, small retailers, and farm businesses). By pooling demand across independent buyers and letting verified agricultural and wholesale suppliers compete through transparent weighted bidding, VendorCircle gives local businesses collective bargaining power.

---

## Tech Stack (Strict MERN)

- **Frontend:** React.js + Vite, Tailwind CSS, React Router, Axios, Lucide React, Socket.IO Client, Recharts, Sonner, Framer Motion
- **Backend:** Node.js + Express.js, Socket.IO, JWT + bcryptjs, Helmet, CORS, Express Rate Limit, dotenv
- **Database:** MongoDB Atlas via Mongoose ODM

---

## Core Features

1. **Three Role-Based Portals (`buyer`, `supplier`, `admin`)**
   - Protected routes with JWT verification & role-based middleware (`protect`, `requireRole`).
2. **Group Purchasing Circles**
   - Buyers create bulk requirements or join active circles, watching combined demand grow in real time.
3. **Competitive Supplier Bidding & Weighted Scoring Engine**
   - Suppliers submit competing quotes; VendorCircle ranks bids using:
     - **Price (40%)**
     - **Delivery Speed (20%)**
     - **Supplier Rating (20%)**
     - **Reliability Score (10%)**
     - **Distance (10%)**
   - Automatically highlights the **Best Overall** supplier rather than blindly picking the cheapest quote.
4. **End-to-End Order Lifecycle & Realtime Tracking**
   - Selecting a bid creates an Order, accepts the winning bid, rejects competing bids, and notifies the supplier.
   - Suppliers advance the 6-stage timeline (`Order Created → Supplier Confirmed → Processing → Packed → Shipped → Delivered`) with live Socket.IO updates.
5. **Realtime Chat & Notification Center**
   - Persistent MongoDB messaging and notifications with Socket.IO push delivery, online presence, and typing indicators.
6. **Admin Governance & Live MongoDB Analytics**
   - Recharts visualizations computed from database collections, supplier verification workflow, product moderation, and user suspension controls.

---

## Folder Structure

```text
vendorcircle/
├── client/                     # React + Vite + Tailwind CSS Frontend
│   ├── src/
│   │   ├── components/         # Reusable UI primitives, modals, cards, chat, timeline
│   │   ├── context/            # AuthContext & SocketContext
│   │   ├── hooks/              # useDebounce
│   │   ├── layouts/            # Responsive DashboardLayout with drawer sidebar
│   │   ├── pages/              # Landing, Auth, Buyer, Supplier, and Admin pages
│   │   ├── routes/             # ProtectedRoute
│   │   ├── services/           # Axios API client with JWT interceptors
│   │   └── utils/              # INR formatters, categories, status steps
│   └── package.json
├── server/                     # Node.js + Express + Mongoose + Socket.IO Backend
│   ├── config/                 # MongoDB Atlas connection (db.js)
│   ├── controllers/            # Modular business logic per domain
│   ├── middleware/             # authMiddleware (JWT + role), errorMiddleware
│   ├── models/                 # User, Product, GroupOrder, Bid, Order, Review, Message, Notification
│   ├── routes/                 # REST API routers
│   ├── seed/                   # Hackathon demo data seeder (seedData.js)
│   ├── services/               # Notification persistence & Socket.IO emitter
│   ├── sockets/                # Socket.IO connection & room handlers
│   ├── tests/                  # End-to-end API integration suite
│   ├── utils/                  # ApiError & weighted bid scoring algorithm
│   ├── app.js                  # Express app setup
│   └── server.js               # HTTP + Socket.IO server entrypoint
├── .env.example
├── package.json                # Root workspace scripts (dev, seed, build, test:api)
└── README.md
```

---

## Environment Variables

Copy `server/.env.example` to `server/.env` and update `MONGO_URI` with your **MongoDB Atlas** connection string:

```env
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/vendorcircle?retryWrites=true&w=majority
JWT_SECRET=your_strong_secret_key
JWT_EXPIRES_IN=7d
PORT=5000
NODE_ENV=development
CLIENT_URL=http://localhost:5173
```

Frontend (`client/.env`):

```env
VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
```

---

## Setup & Running Locally

1. **Install dependencies:**
   ```bash
   npm --prefix server install
   npm --prefix client install
   ```
2. **Configure MongoDB Atlas** in `server/.env`.
3. **Seed realistic hackathon demo data:**
   ```bash
   npm run seed
   ```
4. **Run both backend and frontend concurrently:**
   ```bash
   npm run dev
   ```
   - Frontend: `http://localhost:5173`
   - Backend API + Socket.IO: `http://localhost:5000`

### Demo Login Credentials (after running `npm run seed`)

| Role | Email | Password | Business |
| :--- | :--- | :--- | :--- |
| **Buyer** | `buyer@vendorcircle.in` | `Demo@123` | SpiceRoute Bistro |
| **Supplier** | `supplier@vendorcircle.in` | `Demo@123` | GreenLeaf Agro Suppliers |
| **Admin** | `admin@vendorcircle.in` | `Admin@123` | VendorCircle Operations |

*(Quick-login demo buttons are also provided on the Login page.)*

---

## REST API Documentation

### Authentication & Suppliers
- `POST /api/auth/register` — Register buyer or supplier (hashes password with bcrypt, returns JWT)
- `POST /api/auth/login` — Authenticate user and issue JWT
- `GET /api/auth/me` — Get authenticated user profile
- `PUT /api/auth/profile` — Update business profile
- `POST /api/auth/forgot-password` — Reset password
- `GET /api/suppliers` — List/filter suppliers
- `GET /api/suppliers/:id` — Supplier profile, products, and reviews

### Products
- `GET /api/products` — Search and filter supplier catalog
- `POST /api/products` — Add product (`supplier`, `admin`)
- `GET /api/products/:id` — Product detail
- `PUT /api/products/:id` — Update product (`supplier`, `admin`)
- `DELETE /api/products/:id` — Delete product (`supplier`, `admin`)

### Group Purchases & Bidding
- `GET /api/group-orders` — List/filter group purchasing circles
- `POST /api/group-orders` — Create group purchase (`buyer`, `admin`)
- `GET /api/group-orders/:id` — Group purchase details + scored supplier bids
- `POST /api/group-orders/:id/join` — Join group purchase with contribution quantity (`buyer`, `admin`)
- `GET /api/group-orders/:id/bids` — Retrieve weighted-score ranked bids
- `POST /api/bids` — Submit competitive bid (`supplier`, `admin`)
- `GET /api/bids/my` — List supplier's own bids (`supplier`, `admin`)
- `PUT /api/bids/:id` — Update pending bid (`supplier`, `admin`)
- `POST /api/bids/:id/accept` — Accept winning bid & create Order (`buyer`, `admin`)

### Orders, Reviews, Chat & Notifications
- `GET /api/orders` — Role-scoped order list
- `GET /api/orders/:id` — Order detail & 6-stage tracking timeline
- `POST /api/orders` — Create direct order
- `PATCH /api/orders/:id/status` — Advance order status (`supplier`, `admin`)
- `POST /api/reviews` — Submit supplier review & recalculate rating (`buyer`, `admin`)
- `GET /api/suppliers/:id/reviews` — Supplier reviews
- `GET /api/messages/conversations` & `GET /api/messages` & `POST /api/messages` — Realtime chat
- `GET /api/notifications` & `PATCH /api/notifications/:id/read` — Notifications

### Admin
- `GET /api/admin/dashboard` — Aggregated platform stats & Recharts series (`admin`)
- `GET /api/admin/users` & `PATCH /api/admin/users/:id/suspend` — User management (`admin`)
- `GET /api/admin/suppliers` & `PATCH /api/admin/suppliers/:id/verify` — Supplier verification (`admin`)
- `GET /api/admin/products`, `GET /api/admin/orders`, `GET /api/admin/group-orders`, `GET /api/admin/categories`
