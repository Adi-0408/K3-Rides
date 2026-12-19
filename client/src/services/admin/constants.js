// Exact snake_case Firestore collection names (Android Ground Truth)
export const COLLECTIONS = {
  USERS: 'users',
  TRUCKS: 'trucks',
  ROUTE_POSTS: 'route_posts',
  LOCAL_TRIPS: 'local_trips',
  BOOKING_REQUESTS: 'booking_requests',
  DRIVER_LOCATIONS: 'driver_locations',
  CONFIG: 'config',
  SUBSCRIPTION_PLANS: 'subscription_plans',
  DRIVER_SUBSCRIPTIONS: 'driver_subscriptions',
  K3_COMMISSION_LEDGER: 'k3_commission_ledger',
  K3_FEE_PAYMENTS: 'k3_fee_payments',
  ADMIN_WALLET: 'admin_wallet',
  DRIVER_WALLETS: 'driver_wallets',
  WALLET_TRANSACTIONS: 'wallet_transactions',
  SETTINGS: 'settings',
  VEHICLES: 'vehicles',
  ADVERTISE_BANNERS: 'advertise_banners',
};

export const SUPPORTED_TRUCK_TYPES = [
  'Container',
  'Tanker',
  'Trailer',
  'Open Body',
  'Tipper',
  'Mini 3W',
  'Tata Ace',
  'Pickup 8ft',
  'Pickup 9ft',
  'Tata 407',
  '14ft',
  '17ft',
  '19ft',
  '2 Wheeler',
  'Scooter',
];

export const BOOKING_STATUS_OPTIONS = [
  'pending',
  'accepted',
  'arrived_pickup',
  'in_transit',
  'arrived_drop',
  'completed',
  'rejected',
  'cancelled',
];
