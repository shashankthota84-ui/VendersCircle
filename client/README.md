# VendorCircle Frontend (`client/`) — Reading Material

This folder contains the **React.js + Vite + Tailwind CSS** Single Page Application for VendorCircle.

---

## Parts Covered Here (Parts 1, 4, 5, 6)

- **Part 1 — Configuration & Design Tokens (`vite.config.js`, `tailwind.config.js`, `src/index.css`, `src/utils/formatters.js`)**
  - Defines the agricultural SaaS palette: dark green (`#174A32`), forest (`#236B45`), leaf (`#4F8F52`), fresh green (`#76B852`), mint (`#E8F5E9`), soft cream (`#FAF8F0`), warm beige (`#F1E8D5`), and soil brown (`#795548`).
- **Part 4 — Core Hooks, Contexts & Reusable Components (`src/services/`, `src/context/`, `src/layouts/`, `src/components/`)**
  - `api.js`: Axios instance that automatically injects `Authorization: Bearer <token>` from `localStorage`.
  - `AuthContext.jsx`: Login, register, profile update, role-based dashboard redirect.
  - `SocketContext.jsx`: Polls `/api/notifications` via Axios and manages unread badges and notification reads.
  - 23 reusable components (`Modal`, `ConfirmDialog`, `BidCard`, `OrderTimeline`, `ChatWindow`, `NotificationDropdown`, etc.).
- **Part 5 — Public, Auth & Buyer Marketplace Pages (`src/App.jsx`, `src/pages/*`, `src/pages/buyer/*`)**
  - Landing page, Auth pages, Marketplace with debounced search & filters, Group Purchase detail page with live Bid Comparison, Order Tracking, Chat, Reviews, Notifications, and Profile.
- **Part 6 — Supplier & Admin Portals (`src/pages/supplier/*`, `src/pages/admin/*`)**
  - Supplier product CRUD, group opportunities, bidding, order status updates, and Recharts analytics.
  - Admin KPIs, Recharts trends, user suspension, and supplier verification.

---

## Key Frontend Commands

```bash
npm run dev      # Start Vite dev server on http://localhost:5173
npm run build    # Production build into client/dist/
npm run preview  # Preview production build locally
```
