# VendorCircle Backend (`server/`) — Reading Material

This folder powers the **Node.js + Express.js + Mongoose + MongoDB Atlas** backend of VendorCircle using strictly Modules 1–10 concepts.

---

## 6-Part Division

- **Part 1 — Server Setup, Configuration & Error Handling (`server.js`, `app.js`, `config/db.js`, `middleware/errorMiddleware.js`, `middleware/loggerMiddleware.js`, `utils/ApiError.js`, `utils/fileLogger.js`, `seed/seedData.js`, `tests/api.test.js`)**
  - Connects to MongoDB Atlas (`dns.setServers(['8.8.8.8', '1.1.1.1'])` + `mongoose.connect`).
  - Configures `cors`, `express.json()`, `requestLogger`, `notFound` (`404`), and `errorHandler` with `fs.promises` + `Buffer` logging to `server/logs/error.log`.
- **Part 2 — Product CRUD APIs & MongoDB Integration (`models/Product.js`, `controllers/productController.js`, `routes/productRoutes.js`, `controllers/publicController.js`, `routes/publicRoutes.js`)**
  - Full Product CRUD (`GET`, `POST`, `PUT`, `DELETE`) with category/price/location/rating filters, case-insensitive `$regex` search, and `?sort=` sorting.
- **Part 3 — Authentication, JWT & Authorization (`models/User.js`, `middleware/authMiddleware.js`, `controllers/authController.js`, `routes/authRoutes.js`, `routes/supplierRoutes.js`)**
  - `bcryptjs` password hashing, JWT token signing & verification (`protect`), and RBAC (`requireRole('buyer' | 'supplier' | 'admin')`).
- **Part 4 — Group Order Management (`models/GroupOrder.js`, `controllers/groupOrderController.js`, `routes/groupOrderRoutes.js`)**
  - Create purchasing circles, join existing circles, update pooled quantities, and list participants.
- **Part 5 — Supplier Bidding & Scoring Algorithm (`models/Bid.js`, `utils/scoring.js`, `controllers/bidController.js`, `routes/bidRoutes.js`)**
  - Submit/update/accept bids and score suppliers (`Price 40%`, `Delivery 20%`, `Rating 20%`, `Reliability 10%`, `Distance 10%`).
- **Part 6 — Order Management, Admin & Real-time Communication (`models/Order.js`, `Review.js`, `Message.js`, `Notification.js`, `utils/streamExport.js`, `services/notificationService.js`, `controllers/orderController.js`, `reviewController.js`, `messageController.js`, `notificationController.js`, `adminController.js`)**
  - 6-stage order lifecycle tracking, Node `Readable` + `Transform` + `.pipe(res)` CSV stream export (`GET /api/orders/export`), buyer-supplier messaging, persistent notifications, reviews, and Admin analytics/moderation (`GET /api/admin/logs`, `/dashboard`, `/suppliers/:id/verify`, `/users/:id/suspend`).

---

## Key Backend Commands

```bash
npm run dev      # Start Express server with nodemon on port 5000
npm start        # Production start (used by Render)
npm run seed     # Seed 9 users, 11 products, 6 group orders, 7 bids, 3 orders
npm test         # Run all 11 end-to-end API integration tests (mongodb-memory-server)
```
