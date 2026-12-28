# VendorCircle — Team Members & 6-Part Division

This file maps each team member to their assigned **Part**, **Topic**, **Responsibilities**, **API Endpoints**, and **Exact Source Files**. Every source file is also tagged on Line 1 with its Part number and owner's name.

---

## Summary Table

| Part | Team Member | Topic | File Count |
| :--- | :--- | :--- | :---: |
| **Part 1** | **Rishi** | Server Setup, Configuration & Error Handling | 34 |
| **Part 2** | **Arjun** | Product CRUD APIs & MongoDB Integration | 8 |
| **Part 3** | **Pravallika** | Authentication, JWT & Authorization | 14 |
| **Part 4** | **Abhiram** | Group Order Management | 8 |
| **Part 5** | **Shashank** | Supplier Bidding & Scoring Algorithm | 9 |
| **Part 6** | **Manivardhan** | Order Management, Admin & Real-time Communication | 33 |

---

## Part 1 — Rishi: Server Setup, Configuration & Error Handling

### Responsibilities
- Express application setup (`cors`, `express.json`, `express.urlencoded`), root & `/api/health` routes.
- MongoDB Atlas connection (`db.js` with `dns.setServers(['8.8.8.8', '1.1.1.1'])` for Windows SRV lookups).
- Global `404` & error handling middleware (`ApiError`, `notFound`, `errorHandler`), HTTP request logger (`requestLogger`), and `fs.promises` + `Buffer` error file logging (`server/logs/error.log`).
- Database seed script (`seedData.js`), automated integration test suite (`api.test.js`), Vite/Tailwind theme setup, Axios client (`api.js`), Landing page, and shared UI kit.

### Files (34)
**Backend (9):**
- [server/server.js](server/server.js)
- [server/app.js](server/app.js)
- [server/config/db.js](server/config/db.js)
- [server/middleware/errorMiddleware.js](server/middleware/errorMiddleware.js)
- [server/middleware/loggerMiddleware.js](server/middleware/loggerMiddleware.js)
- [server/utils/ApiError.js](server/utils/ApiError.js)
- [server/utils/fileLogger.js](server/utils/fileLogger.js)
- [server/seed/seedData.js](server/seed/seedData.js)
- [server/tests/api.test.js](server/tests/api.test.js)

**Frontend (25):**
- [client/vite.config.js](client/vite.config.js), [client/tailwind.config.js](client/tailwind.config.js), [client/postcss.config.js](client/postcss.config.js)
- [client/src/main.jsx](client/src/main.jsx), [client/src/index.css](client/src/index.css), [client/src/App.jsx](client/src/App.jsx)
- [client/src/services/api.js](client/src/services/api.js), [client/src/hooks/useDebounce.js](client/src/hooks/useDebounce.js), [client/src/utils/formatters.js](client/src/utils/formatters.js)
- [client/src/layouts/DashboardLayout.jsx](client/src/layouts/DashboardLayout.jsx), [client/src/pages/LandingPage.jsx](client/src/pages/LandingPage.jsx)
- UI Components: `Avatar.jsx`, `Badge.jsx`, `BrandLogo.jsx`, `Button.jsx`, `Card.jsx`, `ConfirmDialog.jsx`, `EmptyState.jsx`, `Footer.jsx`, `LoadingSpinner.jsx`, `Modal.jsx`, `Navbar.jsx`, `ProgressBar.jsx`, `SearchBar.jsx`, `Sidebar.jsx`

---

## Part 2 — Arjun: Product CRUD APIs & MongoDB Integration

### Responsibilities
- `Product` Mongoose schema and indexing (`supplierId`, `category`, `text` search).
- Product CRUD endpoints (`GET`, `POST`, `PUT`, `DELETE /api/products`) with search (`$regex` case-insensitive), category/price/location/rating filtering, and `?sort=price_asc | price_desc | newest`.
- Public showcase endpoint (`GET /api/public/showcase`) connecting live database stats to the Landing page.
- Frontend Marketplace catalog & Supplier product management UI (Add/Edit/Delete modals).

### Files (8)
**Backend (5):**
- [server/models/Product.js](server/models/Product.js)
- [server/controllers/productController.js](server/controllers/productController.js)
- [server/routes/productRoutes.js](server/routes/productRoutes.js)
- [server/controllers/publicController.js](server/controllers/publicController.js)
- [server/routes/publicRoutes.js](server/routes/publicRoutes.js)

**Frontend (3):**
- [client/src/components/ProductCard.jsx](client/src/components/ProductCard.jsx)
- [client/src/pages/MarketplacePage.jsx](client/src/pages/MarketplacePage.jsx)
- [client/src/pages/supplier/SupplierProductsPage.jsx](client/src/pages/supplier/SupplierProductsPage.jsx)

---

## Part 3 — Pravallika: Authentication, JWT & Authorization

### Responsibilities
- `User` Mongoose model supporting `buyer`, `supplier`, and `admin` roles (`password` hidden via `select: false`).
- `bcryptjs` password hashing & verification, JWT generation and validation (`jsonwebtoken`).
- Authentication & Role-Based Access Control middleware (`protect`, `optionalAuth`, `requireRole(...)`).
- Auth endpoints (`POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me`, `PUT /api/auth/profile`, `POST /api/auth/forgot-password`) and Supplier Directory endpoints (`GET /api/suppliers`, `GET /api/suppliers/:id`).
- Frontend `AuthContext`, `ProtectedRoute`, Login, Register, Forgot Password, Profile, and Supplier Directory pages.

### Files (14)
**Backend (5):**
- [server/models/User.js](server/models/User.js)
- [server/middleware/authMiddleware.js](server/middleware/authMiddleware.js)
- [server/controllers/authController.js](server/controllers/authController.js)
- [server/routes/authRoutes.js](server/routes/authRoutes.js)
- [server/routes/supplierRoutes.js](server/routes/supplierRoutes.js)

**Frontend (9):**
- [client/src/context/AuthContext.jsx](client/src/context/AuthContext.jsx)
- [client/src/routes/ProtectedRoute.jsx](client/src/routes/ProtectedRoute.jsx)
- [client/src/pages/LoginPage.jsx](client/src/pages/LoginPage.jsx)
- [client/src/pages/RegisterPage.jsx](client/src/pages/RegisterPage.jsx)
- [client/src/pages/ForgotPasswordPage.jsx](client/src/pages/ForgotPasswordPage.jsx)
- [client/src/pages/ProfilePage.jsx](client/src/pages/ProfilePage.jsx)
- [client/src/pages/SuppliersPage.jsx](client/src/pages/SuppliersPage.jsx)
- [client/src/pages/SupplierDetailPage.jsx](client/src/pages/SupplierDetailPage.jsx)
- [client/src/components/SupplierCard.jsx](client/src/components/SupplierCard.jsx)

---

## Part 4 — Abhiram: Group Order Management

### Responsibilities
- `GroupOrder` Mongoose schema with embedded `participants` array, target/current quantities, deadline, and status (`open`, `bidding`, `awarded`, `completed`, `cancelled`).
- Group Purchase APIs (`GET /api/group-orders`, `POST /api/group-orders`, `GET /api/group-orders/:id`, `POST /api/group-orders/:id/join`, `GET /api/group-orders/:id/bids`) with filtering, search, and sorting.
- Automatic status transition to `bidding` when demand reaches 80%+, and creator notification when new businesses join.
- Frontend Buyer Dashboard, Create Group Purchase modal, Group Purchases list, and Group Order Detail page.

### Files (8)
**Backend (3):**
- [server/models/GroupOrder.js](server/models/GroupOrder.js)
- [server/controllers/groupOrderController.js](server/controllers/groupOrderController.js)
- [server/routes/groupOrderRoutes.js](server/routes/groupOrderRoutes.js)

**Frontend (5):**
- [client/src/components/GroupOrderCard.jsx](client/src/components/GroupOrderCard.jsx)
- [client/src/components/CreateGroupModal.jsx](client/src/components/CreateGroupModal.jsx)
- [client/src/pages/buyer/BuyerDashboard.jsx](client/src/pages/buyer/BuyerDashboard.jsx)
- [client/src/pages/GroupPurchasesPage.jsx](client/src/pages/GroupPurchasesPage.jsx)
- [client/src/pages/GroupOrderDetailPage.jsx](client/src/pages/GroupOrderDetailPage.jsx)

---

## Part 5 — Shashank: Supplier Bidding & Scoring Algorithm

### Responsibilities
- `Bid` Mongoose model (`groupOrderId`, `supplierId`, `pricePerUnit`, `quantity`, `deliveryDays`, `status`).
- Weighted Supplier Scoring Algorithm (`scoring.js`): **Price (40%)**, **Delivery Days (20%)**, **Supplier Rating (20%)**, **Reliability Score (10%)**, **Distance (10%)** — automatically tagging the highest-scoring supplier as `isBestOverall: true`.
- Bid APIs (`POST /api/bids`, `GET /api/bids/my`, `PUT /api/bids/:id`, `POST /api/bids/:id/accept`) — accepting a bid marks it `accepted`, rejects competing bids, sets GroupOrder to `awarded`, and creates an `Order`.
- Frontend Supplier Dashboard, Opportunities page, Submit Bid modal, Bid Card, and My Bids management.

### Files (9)
**Backend (4):**
- [server/models/Bid.js](server/models/Bid.js)
- [server/utils/scoring.js](server/utils/scoring.js)
- [server/controllers/bidController.js](server/controllers/bidController.js)
- [server/routes/bidRoutes.js](server/routes/bidRoutes.js)

**Frontend (5):**
- [client/src/components/BidCard.jsx](client/src/components/BidCard.jsx)
- [client/src/components/SubmitBidModal.jsx](client/src/components/SubmitBidModal.jsx)
- [client/src/pages/supplier/SupplierDashboard.jsx](client/src/pages/supplier/SupplierDashboard.jsx)
- [client/src/pages/supplier/SupplierOpportunitiesPage.jsx](client/src/pages/supplier/SupplierOpportunitiesPage.jsx)
- [client/src/pages/supplier/SupplierBidsPage.jsx](client/src/pages/supplier/SupplierBidsPage.jsx)

---

## Part 6 — Manivardhan: Order Management, Admin & Real-time Communication

### Responsibilities
- `Order`, `Review`, `Message`, and `Notification` Mongoose models.
- 6-stage Order lifecycle tracking (`Order Created → Supplier Confirmed → Processing → Packed → Shipped → Delivered`) via `GET /api/orders`, `GET /api/orders/:id`, `PATCH /api/orders/:id/status`.
- Node.js Streams CSV export (`GET /api/orders/export` using `Readable`, `Transform`, `.pipe(res)` in `streamExport.js`).
- Supplier reviews (`POST /api/reviews` recalculating average rating), buyer-supplier messaging (`/api/messages`), persistent notifications (`/api/notifications`, `notificationService.js`), and Admin governance (`/api/admin/dashboard`, `/users`, `/suppliers/:id/verify`, `/logs`).
- Frontend Order Timeline, Chat Window, Notification Dropdown, Reviews, Supplier Orders/Analytics, and all 6 Admin pages.

### Files (33)
**Backend (16):**
- Models: `Order.js`, `Review.js`, `Message.js`, `Notification.js`
- Services & Utils: `server/services/notificationService.js`, `server/utils/streamExport.js`
- Controllers: `orderController.js`, `reviewController.js`, `messageController.js`, `notificationController.js`, `adminController.js`
- Routes: `orderRoutes.js`, `reviewRoutes.js`, `messageRoutes.js`, `notificationRoutes.js`, `adminRoutes.js`

**Frontend (17):**
- Context & Components: `SocketContext.jsx`, `OrderTimeline.jsx`, `NotificationDropdown.jsx`, `ChatWindow.jsx`
- Buyer/Shared Pages: `OrdersPage.jsx`, `OrderDetailPage.jsx`, `MessagesPage.jsx`, `ReviewsPage.jsx`, `NotificationsPage.jsx`
- Supplier Pages: `SupplierOrdersPage.jsx`, `SupplierAnalyticsPage.jsx`
- Admin Pages: `AdminDashboard.jsx`, `AdminUsersPage.jsx`, `AdminSuppliersPage.jsx`, `AdminProductsPage.jsx`, `AdminGroupOrdersPage.jsx`, `AdminOrdersPage.jsx`
