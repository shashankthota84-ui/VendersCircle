# VendorCircle Frontend (`client/`) — Reading Material

This folder contains the **React.js + Vite + Tailwind CSS** Single Page Application for VendorCircle.

---

## 6-Part Division

- **Part 1 — Server Setup, Configuration & Error Handling (`vite.config.js`, `tailwind.config.js`, `postcss.config.js`, `src/main.jsx`, `src/index.css`, `src/App.jsx`, `src/services/api.js`, `src/layouts/DashboardLayout.jsx`, `src/pages/LandingPage.jsx`, core UI components)**
  - Tailwind agricultural theme tokens, Axios instance with JWT interceptor, responsive drawer layout, and shared UI primitives (`Button`, `Card`, `Modal`, `Badge`, `Avatar`, `ProgressBar`, `SearchBar`, `ConfirmDialog`).
- **Part 2 — Product CRUD APIs & MongoDB Integration (`src/components/ProductCard.jsx`, `src/pages/MarketplacePage.jsx`, `src/pages/supplier/SupplierProductsPage.jsx`)**
  - Product catalog cards, search/filter marketplace, and supplier Add/Edit/Delete product modals.
- **Part 3 — Authentication, JWT & Authorization (`src/context/AuthContext.jsx`, `src/routes/ProtectedRoute.jsx`, `src/pages/LoginPage.jsx`, `RegisterPage.jsx`, `ForgotPasswordPage.jsx`, `ProfilePage.jsx`, `SuppliersPage.jsx`, `SupplierDetailPage.jsx`, `src/components/SupplierCard.jsx`)**
  - Role-based auth context, protected route wrapper, registration/login/reset forms, and verified supplier directory.
- **Part 4 — Group Order Management (`src/components/GroupOrderCard.jsx`, `CreateGroupModal.jsx`, `src/pages/buyer/BuyerDashboard.jsx`, `GroupPurchasesPage.jsx`, `GroupOrderDetailPage.jsx`)**
  - Creating purchasing circles, joining circles, participant avatars, and animated progress bars.
- **Part 5 — Supplier Bidding & Scoring Algorithm (`src/components/BidCard.jsx`, `SubmitBidModal.jsx`, `src/pages/supplier/SupplierDashboard.jsx`, `SupplierOpportunitiesPage.jsx`, `SupplierBidsPage.jsx`)**
  - Competitive bid submission modal, score-ranked bid comparison, and supplier opportunity/bid management.
- **Part 6 — Order Management, Admin & Real-time Communication (`src/context/SocketContext.jsx`, `src/components/OrderTimeline.jsx`, `NotificationDropdown.jsx`, `ChatWindow.jsx`, `OrdersPage.jsx`, `OrderDetailPage.jsx`, `MessagesPage.jsx`, `ReviewsPage.jsx`, `NotificationsPage.jsx`, `src/pages/supplier/SupplierOrdersPage.jsx`, `SupplierAnalyticsPage.jsx`, `src/pages/admin/*`)**
  - 6-stage order tracking timeline, REST-polled notifications & buyer-supplier chat, supplier analytics, and Admin governance dashboard.

---

## Key Frontend Commands

```bash
npm run dev      # Start Vite dev server on http://localhost:5173
npm run build    # Production build into client/dist/
npm run preview  # Preview production build locally
```
