# VendorCircle Frontend (`client/`) — Reading Material

This folder contains the **React.js + Vite + Tailwind CSS** Single Page Application for VendorCircle.

---

## 6-Part Division

- **Part 1 — Rishi (`vite.config.js`, `tailwind.config.js`, `postcss.config.js`, `src/main.jsx`, `src/index.css`, `src/App.jsx`, `src/services/api.js`, `src/utils/formatters.js`)**
  - Tailwind agricultural theme tokens, React Router routes, Axios instance with JWT interceptor, and shared formatters (`useDebounce`).
- **Part 2 — Arjun (`src/components/ProductCard.jsx`, `UI.jsx`, `LayoutChrome.jsx`, `src/layouts/DashboardLayout.jsx`, `src/pages/LandingPage.jsx`, `MarketplacePage.jsx`, `supplier/SupplierProductsPage.jsx`, `SuppliersPage.jsx`, `SupplierDetailPage.jsx`)**
  - Consolidated UI kit (`UI.jsx`, `LayoutChrome.jsx`), Marketplace product catalog, Landing showcase, Supplier directory & product CRUD modals.
- **Part 3 — Pravallika (`src/components/SupplierCard.jsx`, `src/context/AuthContext.jsx`, `src/routes/ProtectedRoute.jsx`, `src/pages/LoginPage.jsx`, `RegisterPage.jsx`, `ForgotPasswordPage.jsx`, `ProfilePage.jsx`, `ActivityPage.jsx`)**
  - Role-based auth context, protected route wrapper, registration/login/reset forms, profile settings, and user activity logs.
- **Part 4 — Abhiram (`src/components/CreateGroupModal.jsx`, `GroupOrderCard.jsx`, `OrderTimeline.jsx`, `src/pages/buyer/BuyerDashboard.jsx`, `GroupPurchasesPage.jsx`, `GroupOrderDetailPage.jsx`, `OrdersPage.jsx`)**
  - Creating and joining purchasing circles, animated progress bars, and buyer order tracking timeline (`OrdersPage.jsx`).
- **Part 5 — Shashank (`src/components/BidCard.jsx`, `SubmitBidModal.jsx`, `src/pages/supplier/SupplierDashboard.jsx`, `SupplierOpportunitiesPage.jsx`, `SupplierBidsPage.jsx`, `SupplierAnalyticsPage.jsx`)**
  - Competitive bid submission modal, score-ranked bid comparison, and supplier opportunity/analytics views.
- **Part 6 — Manivardhan (`src/components/ChatWindow.jsx`, `NotificationDropdown.jsx`, `src/context/SocketContext.jsx`, `src/pages/MessagesPage.jsx`, `src/pages/supplier/SupplierOrdersPage.jsx`, `src/pages/admin/AdminDashboard.jsx`, `AdminManagePage.jsx`)**
  - Real-time polling notifications & buyer-supplier chat, supplier order fulfillment, and Admin governance dashboard.

---

## Key Frontend Commands

```bash
npm run dev      # Start Vite dev server on http://localhost:5173
npm run build    # Production build into client/dist/
npm run preview  # Preview production build locally
```
