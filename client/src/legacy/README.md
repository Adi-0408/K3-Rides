# Legacy / Archived Modules

This directory contains source files and assets from earlier iterations of the K3 Transport web application that are no longer mounted by active routes or tabs:

- **`pages/`**: Standalone multi-page routes (`/trucks`, `/book`, `/shared-routes`, `/calculator`, `/track`, `/support`, `/reviews`, `/login`, `/register`) that `src/App.jsx` now redirects to landing-page sections (`/#...`).
- **`components/`**: UI components exclusively imported by the archived pages (`AuthWrapper`, `BookingSuccessAnimation`, `RevealSection`, `TrackingMap`, `TrackingTimeline`, `TruckCard`).
- **`components/admin/`**: Previous mock/localStorage-based or superseded admin tabs (`ManageBookingsTab`, `ManageHomeTab`, `ManageTrucksTab`, `ManageUsersTab`, `NavbarSubmissionsTab`, `NotificationsTab`) that are not rendered in the current Firestore-backed `AdminDashboard`.
- **`utils/constants.js`**: City list constant used only by archived pages.
- **`firebase.js`**: Unused re-export shim of `config/firebase.js`.
- **`assets/`**: Static images referenced only by archived files (`auth-bg.jpg`, `bottom-pin.png`, `step-1-hd.png`..`step-4-hd.png`), moved out of `client/public/` so production builds stay lean.
