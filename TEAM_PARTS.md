# VendorCircle — Team Members & 6-Part Division

This file maps each team member to their assigned **Part**, **Topic**, **Responsibilities**, and **Exact Source Files** (evenly balanced across all 6 parts: **13–14 source files per member**, 79 files total). Every source file is also tagged on Line 1 with its Part number and owner's name.

---

## Summary Table

| Part | Team Member | Topic | Files |
| :--- | :--- | :--- | :---: |
| **Part 1** | **Rishi** | Server Setup, Configuration & Error Handling | 13 |
| **Part 2** | **Arjun** | Product CRUD APIs & MongoDB Integration | 13 |
| **Part 3** | **Pravallika** | Authentication, JWT & Authorization | 13 |
| **Part 4** | **Abhiram** | Group Order Management | 13 |
| **Part 5** | **Shashank** | Supplier Bidding & Scoring Algorithm | 13 |
| **Part 6** | **Manivardhan** | Order Management, Admin & Real-time Communication | 14 |

---

## Part 1 — Rishi: Server Setup, Configuration & Error Handling

### Responsibilities
- Express application setup (`cors`, `express.json`, `express.urlencoded`), root & `/api/health` routes, and inline HTTP request logger.
- MongoDB Atlas connection (`db.js` with `dns.setServers(['8.8.8.8', '1.1.1.1'])` for Windows SRV lookups).
- Global `404` & error handling middleware (`ApiError`, `notFound`, `errorHandler`) and `fs.promises` + `Buffer` error file logging (`server/logs/error.log`).
- Automated integration test suite (`api.test.js`), Vite/Tailwind theme setup, React Router root (`App.jsx`), Axios client (`api.js`), and shared formatting/debounce helpers (`formatters.js`).

### Files (13)
**Backend (5):**
- [server/server.js](server/server.js)
- [server/app.js](server/app.js) *(includes inline HTTP request logger & `/api/public/showcase`)*
- [server/config/db.js](server/config/db.js)
- [server/middleware/errorMiddleware.js](server/middleware/errorMiddleware.js) *(includes `ApiError`, `notFound`, `errorHandler`, `fs.promises`/`Buffer` file logger)*
- [server/tests/api.test.js](server/tests/api.test.js)

**Frontend (8):**
- [client/vite.config.js](client/vite.config.js), [client/tailwind.config.js](client/tailwind.config.js), [client/postcss.config.js](client/postcss.config.js)
- [client/src/main.jsx](client/src/main.jsx), [client/src/index.css](client/src/index.css), [client/src/App.jsx](client/src/App.jsx)
- [client/src/services/api.js](client/src/services/api.js), [client/src/utils/formatters.js](client/src/utils/formatters.js) *(includes `useDebounce`)*

---

## Part 2 — Arjun: Product CRUD APIs & MongoDB Integration

### Responsibilities
- `Product` Mongoose schema and indexing (`supplierId`, `category`, `text` search).
- Product CRUD endpoints (`GET`, `POST`, `PUT`, `DELETE /api/products`) with search (`$regex` case-insensitive), category/price/location/rating filtering, and `?sort=price_asc | price_desc | newest`.
- Realistic hackathon database seeder (`seedData.js`) populating businesses, suppliers, products, group orders, bids, orders, reviews, and notifications.
- Shared UI component library (`UI.jsx`, `LayoutChrome.jsx` with `Navbar` + `Footer`, `DashboardLayout.jsx`), Landing page, Marketplace catalog, Supplier product management, and Supplier directory pages.

### Files (13)
**Backend (4):**
- [server/models/Product.js](server/models/Product.js)
- [server/controllers/productController.js](server/controllers/productController.js)
- [server/routes/productRoutes.js](server/routes/productRoutes.js)
- [server/seed/seedData.js](server/seed/seedData.js)

**Frontend (9):**
- [client/src/components/ProductCard.jsx](client/src/components/ProductCard.jsx)
- [client/src/components/UI.jsx](client/src/components/UI.jsx) *(consolidated UI kit)*
- [client/src/components/LayoutChrome.jsx](client/src/components/LayoutChrome.jsx) *(Navbar & Footer)*
- [client/src/layouts/DashboardLayout.jsx](client/src/layouts/DashboardLayout.jsx) *(includes Sidebar)*
- [client/src/pages/LandingPage.jsx](client/src/pages/LandingPage.jsx)
- [client/src/pages/MarketplacePage.jsx](client/src/pages/MarketplacePage.jsx)
- [client/src/pages/supplier/SupplierProductsPage.jsx](client/src/pages/supplier/SupplierProductsPage.jsx)
- [client/src/pages/SuppliersPage.jsx](client/src/pages/SuppliersPage.jsx)
- [client/src/pages/SupplierDetailPage.jsx](client/src/pages/SupplierDetailPage.jsx)

---

## Part 3 — Pravallika: Authentication, JWT & Authorization

### Responsibilities
- `User` Mongoose model supporting `buyer`, `supplier`, and `admin` roles (`password` hidden via `select: false`).
- `bcryptjs` password hashing & verification, JWT generation and validation (`jsonwebtoken`).
- Authentication & Role-Based Access Control middleware (`protect`, `optionalAuth`, `requireRole(...)`).
- Auth endpoints (`POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `PUT /api/auth/profile`, `POST /api/auth/forgot-password`) and Supplier Directory endpoints (`GET /api/suppliers`, `GET /api/suppliers/:id`).
- Frontend `AuthContext`, `ProtectedRoute`, Login, Register, Forgot Password, Profile, `SupplierCard`, and `ActivityPage` (account reviews & notifications view).

### Files (13)
**Backend (5):**
- [server/models/User.js](server/models/User.js)
- [server/middleware/authMiddleware.js](server/middleware/authMiddleware.js)
- [server/controllers/authController.js](server/controllers/authController.js)
- [server/routes/authRoutes.js](server/routes/authRoutes.js)
- [server/routes/supplierRoutes.js](server/routes/supplierRoutes.js)

**Frontend (8):**
- [client/src/components/SupplierCard.jsx](client/src/components/SupplierCard.jsx)
- [client/src/context/AuthContext.jsx](client/src/context/AuthContext.jsx)
- [client/src/routes/ProtectedRoute.jsx](client/src/routes/ProtectedRoute.jsx)
- [client/src/pages/LoginPage.jsx](client/src/pages/LoginPage.jsx)
- [client/src/pages/RegisterPage.jsx](client/src/pages/RegisterPage.jsx)
- [client/src/pages/ForgotPasswordPage.jsx](client/src/pages/ForgotPasswordPage.jsx)
- [client/src/pages/ProfilePage.jsx](client/src/pages/ProfilePage.jsx)
- [client/src/pages/ActivityPage.jsx](client/src/pages/ActivityPage.jsx)

---

## Part 4 — Abhiram: Group Order Management

### Responsibilities
- `GroupOrder` & `Order` Mongoose schemas with embedded `participants` array, target/current quantities, 6-stage order fulfillment tracking, and Node.js Streams CSV export (`GET /api/orders/export`).
- Group Purchase APIs (`GET /api/group-orders`, `POST /api/group-orders`, `GET /api/group-orders/:id`, `POST /api/group-orders/:id/join`, `GET /api/group-orders/:id/bids`) and Order tracking APIs (`GET /api/orders`, `GET /api/orders/:id`, `PATCH /api/orders/:id/status`).
- Automatic status transition to `bidding` when demand reaches 80%+, and creator notification when new businesses join.
- Frontend Buyer Dashboard, Create Group Purchase modal, Group Purchases list, Group Order Detail page, `OrdersPage` (list + detail tracking), and `OrderTimeline`.

### Files (13)
**Backend (6):**
- [server/models/GroupOrder.js](server/models/GroupOrder.js)
- [server/controllers/groupOrderController.js](server/controllers/groupOrderController.js)
- [server/routes/groupOrderRoutes.js](server/routes/groupOrderRoutes.js)
- [server/models/Order.js](server/models/Order.js)
- [server/controllers/orderController.js](server/controllers/orderController.js) *(includes CSV Stream export)*
- [server/routes/orderRoutes.js](server/routes/orderRoutes.js)

**Frontend (7):**
- [client/src/components/CreateGroupModal.jsx](client/src/components/CreateGroupModal.jsx)
- [client/src/components/GroupOrderCard.jsx](client/src/components/GroupOrderCard.jsx)
- [client/src/components/OrderTimeline.jsx](client/src/components/OrderTimeline.jsx)
- [client/src/pages/buyer/BuyerDashboard.jsx](client/src/pages/buyer/BuyerDashboard.jsx)
- [client/src/pages/GroupPurchasesPage.jsx](client/src/pages/GroupPurchasesPage.jsx)
- [client/src/pages/GroupOrderDetailPage.jsx](client/src/pages/GroupOrderDetailPage.jsx)
- [client/src/pages/OrdersPage.jsx](client/src/pages/OrdersPage.jsx) *(orders list + order tracking detail)*

---

## Part 5 — Shashank: Supplier Bidding & Scoring Algorithm

### Responsibilities
- `Bid` & `Review` Mongoose models (`groupOrderId`, `supplierId`, `pricePerUnit`, `quantity`, `deliveryDays`, `rating`).
- Weighted Supplier Scoring Algorithm (`scoring.js`): **Price (40%)**, **Delivery Days (20%)**, **Supplier Rating (20%)**, **Reliability Score (10%)**, **Distance (10%)** — automatically tagging the highest-scoring supplier as `isBestOverall: true`.
- Bid & Review APIs (`POST /api/bids`, `GET /api/bids/my`, `PUT /api/bids/:id`, `POST /api/bids/:id/accept`, `POST /api/reviews`, `GET /api/suppliers/:id/reviews`).
- Frontend Supplier Dashboard, Opportunities page, Submit Bid modal, Bid Card, My Bids management, and Supplier Analytics charts.

### Files (13)
**Backend (7):**
- [server/models/Bid.js](server/models/Bid.js)
- [server/utils/scoring.js](server/utils/scoring.js)
- [server/controllers/bidController.js](server/controllers/bidController.js)
- [server/routes/bidRoutes.js](server/routes/bidRoutes.js)
- [server/models/Review.js](server/models/Review.js)
- [server/controllers/reviewController.js](server/controllers/reviewController.js)
- [server/routes/reviewRoutes.js](server/routes/reviewRoutes.js)

**Frontend (6):**
- [client/src/components/BidCard.jsx](client/src/components/BidCard.jsx)
- [client/src/components/SubmitBidModal.jsx](client/src/components/SubmitBidModal.jsx)
- [client/src/pages/supplier/SupplierDashboard.jsx](client/src/pages/supplier/SupplierDashboard.jsx)
- [client/src/pages/supplier/SupplierOpportunitiesPage.jsx](client/src/pages/supplier/SupplierOpportunitiesPage.jsx)
- [client/src/pages/supplier/SupplierBidsPage.jsx](client/src/pages/supplier/SupplierBidsPage.jsx)
- [client/src/pages/supplier/SupplierAnalyticsPage.jsx](client/src/pages/supplier/SupplierAnalyticsPage.jsx)

---

## Part 6 — Manivardhan: Order Management, Admin & Real-time Communication

### Responsibilities
- `Message` and `Notification` Mongoose models and unified communication controller (`commController.js`).
- Buyer–Supplier messaging (`/api/messages`), persistent notifications (`/api/notifications`, `createNotification`), and Admin governance (`/api/admin/dashboard`, `/users`, `/suppliers/:id/verify`, `/logs`).
- Real-time polling provider (`SocketContext.jsx`), `ChatWindow`, `NotificationDropdown`, `MessagesPage`, Supplier order fulfillment (`SupplierOrdersPage`), and Admin platform dashboards (`AdminDashboard`, `AdminManagePage`).

### Files (14)
**Backend (7):**
- Models: `Message.js`, `Notification.js`
- Controllers: `commController.js` *(messages + notifications)*, `adminController.js`
- Routes: `messageRoutes.js`, `notificationRoutes.js`, `adminRoutes.js`

**Frontend (7):**
- Context & Components: `SocketContext.jsx`, `ChatWindow.jsx`, `NotificationDropdown.jsx`
- Shared/Supplier Pages: `MessagesPage.jsx`, `SupplierOrdersPage.jsx`
- Admin Pages: `AdminDashboard.jsx`, `AdminManagePage.jsx` *(Users, Suppliers, Products, Group Orders, Orders)*
