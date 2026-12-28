# VendorCircle Backend (`server/`) — Reading Material

This folder powers the **Node.js + Express.js + Mongoose + MongoDB Atlas** backend of VendorCircle using strictly Modules 1–10 concepts.

---

## 6-Part Division

- **Part 1 — Rishi (`server.js`, `app.js`, `config/db.js`, `middleware/errorMiddleware.js`, `tests/api.test.js`)**
  - Connects to MongoDB Atlas (`dns.setServers(['8.8.8.8', '1.1.1.1'])` + `mongoose.connect`), configures `cors`, `express.json()`, inline HTTP logger, `ApiError`, `notFound`, `errorHandler`, and automated tests.
- **Part 2 — Arjun (`models/Product.js`, `controllers/productController.js`, `routes/productRoutes.js`, `seed/seedData.js`)**
  - Full Product CRUD (`GET`, `POST`, `PUT`, `DELETE`) with category/price/location/rating filters, case-insensitive `$regex` search, `?sort=` sorting, and demo database seeder.
- **Part 3 — Pravallika (`models/User.js`, `middleware/authMiddleware.js`, `controllers/authController.js`, `routes/authRoutes.js`, `routes/supplierRoutes.js`)**
  - `bcryptjs` password hashing, JWT signing & verification (`protect`), and RBAC (`requireRole('buyer' | 'supplier' | 'admin')`).
- **Part 4 — Abhiram (`models/GroupOrder.js`, `controllers/groupOrderController.js`, `routes/groupOrderRoutes.js`, `models/Order.js`, `controllers/orderController.js`, `routes/orderRoutes.js`)**
  - Group circle creation/joining, 6-stage order lifecycle tracking, and Node `Readable` + `Transform` + `.pipe(res)` CSV stream export (`GET /api/orders/export`).
- **Part 5 — Shashank (`models/Bid.js`, `utils/scoring.js`, `controllers/bidController.js`, `routes/bidRoutes.js`, `models/Review.js`, `controllers/reviewController.js`, `routes/reviewRoutes.js`)**
  - Weighted supplier scoring (`Price 40%`, `Delivery 20%`, `Rating 20%`, `Reliability 10%`, `Distance 10%`), competitive bidding, and supplier reviews.
- **Part 6 — Manivardhan (`models/Message.js`, `models/Notification.js`, `controllers/commController.js`, `routes/messageRoutes.js`, `routes/notificationRoutes.js`, `controllers/adminController.js`, `routes/adminRoutes.js`)**
  - Unified messaging & persistent notifications (`commController.js`), plus Admin analytics & moderation (`/api/admin/logs`, `/dashboard`, `/suppliers/:id/verify`, `/users/:id/suspend`).

---

## Key Backend Commands

```bash
npm run dev      # Start Express server with nodemon on port 5000
npm start        # Production start (used by Render)
npm run seed     # Seed 9 users, 11 products, 6 group orders, 7 bids, 3 orders
npm test         # Run all 11 end-to-end API integration tests (mongodb-memory-server)
```
