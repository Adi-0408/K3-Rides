import { authService } from './authService';
import { fleetService } from './fleetService';
import { bookingsService } from './bookingsService';
import { paymentsService } from './paymentsService';
import { engagementService } from './engagementService';
import { adminService } from './adminService';

export {
  authService,
  fleetService,
  bookingsService,
  paymentsService,
  engagementService,
  adminService,
};

export const api = {
  ...authService,
  ...fleetService,
  ...bookingsService,
  ...paymentsService,
  ...engagementService,
  ...adminService,
};
