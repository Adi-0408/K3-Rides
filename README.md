# K3 Transport – Fleet Booking, Tracking & Dispatch Platform

K3 Transport is a full-stack truck booking, fleet coordination, and dispatch management platform built with React, Vite, Tailwind CSS, and Firebase (Authentication, Cloud Firestore, Cloud Functions, and Hosting).

---

## Application Panels & Routes

- **Public Landing (`/` via `PublicLayout`)**: Multi-section showcase covering company overview, Pan-India route coverage, booking workflow, fleet monitoring, driver onboarding, trust verification, mobile app download, and interactive truck routes (`Home.jsx` + `components/landing/`).
- **Customer Portal (`/dashboard`, `/my-bookings`, `/history`, `/payments`, `/notifications`, `/profile` via `ProtectedLayout`)**: Booking management, trip history, payments & downloadable PDF invoices, notifications, and profile management (`pages/customer/`).
- **Driver Portal (`/driver`, `/driver/dashboard`, `/driver/post-truck`)**: Modular driver workspace for posting available trucks/routes, managing customer booking requests, tracking active posts, and driver settings (`pages/driver/` + `components/driver/`).
- **Admin Portal (`/admin/login`, `/admin`, `/admin/dashboard` protected by `AdminRoute`)**: Live Firestore-backed operations console covering dashboard metrics, Driver KYC verification, customer governance, trips & bookings monitoring, Goods Receipts (e-LR), subscriptions, commissions, wallets, activity logs, and settings (`pages/admin/` + `components/admin/`).

---

## Directory Structure

```text
K3-Transport-main/
├── client/                         # React + Vite frontend
│   ├── public/
│   │   ├── images/                 # Active UI, route, and driver images (with drivers/ & routes/)
│   │   └── videos/                 # Active landing hero video & poster assets
│   └── src/
│       ├── components/
│       │   ├── admin/              # Admin sidebar, header, tabs, theme config & modals/
│       │   ├── common/             # Shared UI (Navbar, Footer, Sidebar, AdminRoute, loaders)
│       │   ├── driver/             # Driver portal header, sidebar & tab views
│       │   ├── landing/            # Modular Home page sections, SVG roads & data
│       │   └── modals/             # Shared booking, registration, invoice & payment modals
│       ├── config/
│       │   └── firebase.js         # Firebase client SDK initialization
│       ├── context/                # AuthContext & NotificationContext providers
│       ├── hooks/                  # Custom hooks (useAdminFirestoreData)
│       ├── layouts/                # PublicLayout & ProtectedLayout wrappers
│       ├── legacy/                 # Archived pages, components, constants & legacy-only assets
│       ├── pages/
│       │   ├── admin/              # AdminLogin, AdminDashboard
│       │   ├── customer/           # Dashboard, MyBookings, BookingHistory, PaymentsInvoices, etc.
│       │   ├── driver/             # DriverDashboard
│       │   └── public/             # Home
│       ├── services/
│       │   ├── admin/              # Modular Firestore admin services & index barrel
│       │   ├── api/                # Modular client API domain services & index barrel
│       │   ├── adminFirestore.js   # Re-export facade -> ./admin/index
│       │   ├── api.js              # Re-export facade -> ./api/index
│       │   └── firebaseSeed.js     # Firestore seed utilities
│       ├── styles/
│       │   └── index.css           # Global Tailwind & custom styles
│       ├── App.jsx                 # Application router & redirects
│       └── main.jsx                # React DOM entrypoint
├── functions/                      # Firebase Cloud Functions (Node.js 20)
│   ├── lib/
│   │   └── razorpayConfig.js       # Secret Manager Razorpay credential helpers
│   ├── scripts/
│   │   └── seedRazorpayFromCsv.mjs # Seeds Razorpay keys from root rzp-key.csv
│   ├── index.js                    # Cloud Functions exports
│   └── package.json
├── firebase.json                   # Hosting (client/dist), Firestore rules & Functions config
├── firestore.rules                 # Cloud Firestore security rules
├── package.json                    # Root convenience scripts
└── README.md
```

---

## Technology Stack

| Layer | Technologies |
|---|---|
| **Frontend** | React 18, Vite 6, Tailwind CSS 3, React Router DOM v6, Lucide React, Leaflet, Canvas Confetti, jsPDF |
| **Backend & Services** | Firebase Authentication, Cloud Firestore, Firebase Cloud Functions (Node 20), Google Cloud Secret Manager, Razorpay |

---

## Running & Building

### Development Server
```bash
# From workspace root
npm run dev

# Or directly inside client/
cd client && npm run dev
```

### Production Build
```bash
# From workspace root (builds client/dist for Firebase Hosting)
npm run build

# Or directly inside client/
cd client && npm run build
```

### Cloud Functions Razorpay Seeding
If using local Razorpay key CSV credentials (`rzp-key.csv`, gitignored at the repository root):
```bash
cd functions && npm run seed:razorpay
```
