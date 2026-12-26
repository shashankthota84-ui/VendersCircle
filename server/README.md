# VendorCircle Backend (`server/`) — Reading Material

This folder powers the **Node.js + Express.js + Mongoose + MongoDB Atlas + Socket.IO** backend of VendorCircle.

---

## Parts Covered Here (Parts 1 – 4)

- **Part 1 — Setup & Database (`config/db.js`, `app.js`, `server.js`, `seed/seedData.js`, `tests/api.test.js`)**
  - Connects to MongoDB Atlas using `MONGO_URI` from `.env` (with `dns.setServers(['8.8.8.8', '1.1.1.1'])` for Windows SRV resolution).
  - Configures `helmet`, multi-origin `cors`, `express-rate-limit`, JSON body parsing, and mounts all `/api/*` routes.
  - Starts HTTP + Socket.IO on `PORT` (default `5000`).
- **Part 2 — Models, Middleware & Utilities (`models/*`, `middleware/*`, `utils/*`)**
  - **8 Mongoose Models**: `User`, `Product`, `GroupOrder`, `Bid`, `Order`, `Review`, `Message`, `Notification`.
  - **`authMiddleware.js`**: `protect` (verifies Bearer JWT, attaches `req.user` without password), `optionalAuth`, and `requireRole(...roles)`.
  - **`loggerMiddleware.js`**: Custom HTTP request logger middleware (`requestLogger`).
  - **`errorMiddleware.js`**: `notFound` (`404`) and `errorHandler` returning clean `{ success: false, message }` and logging to disk.
  - **`utils/fileLogger.js`**: `fs.promises` + `Buffer` async file error logger (`server/logs/error.log`) and reader (`GET /api/admin/logs`).
  - **`utils/streamExport.js`**: Node `Readable` + `Transform` + `.pipe(res)` CSV streaming export (`GET /api/orders/export`).
  - **`utils/scoring.js`**: Weighted bid scorer (Price 40%, Delivery 20%, Rating 20%, Reliability 10%, Distance 10%).
- **Part 3 — Controllers & Routes (`controllers/*`, `routes/*`)**
  - Keeps route files thin and places all validation, Mongoose queries, and Socket.IO broadcasts inside `controllers/`.
- **Part 4 — Realtime Services (`sockets/socketHandler.js`, `services/notificationService.js`)**
  - Manages JWT-authenticated Socket.IO rooms (`user:<id>`, `group:<id>`), online presence, typing indicators, and persistent MongoDB notifications.

---

## Key Backend Commands

```bash
npm run dev      # Start Express + Socket.IO with nodemon on port 5000
npm start        # Production start (used by Render)
npm run seed     # Seed 9 users, 11 products, 6 group orders, 7 bids, 3 orders
npm test         # Run 10 end-to-end API integration tests (mongodb-memory-server)
```
