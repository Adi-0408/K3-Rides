import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  updateDoc,
  query,
  where,
  runTransaction,
  onSnapshot,
} from 'firebase/firestore';
import { db } from '../../config/firebase';
import { getCityCoords, estimateDistance } from '../firebaseSeed';
import { COLS } from './constants';
import {
  waitForAuthReady,
  normalizeValue,
  normalizeDoc,
  requireAuthenticatedUser,
  getAuthenticatedUserRecord,
  createNotificationDoc,
  ensureFleetTrucksSeeded,
  resolveBookingDoc,
} from './helpers';

export const bookingsService = {
  createBooking: async (payload = {}) => {
    const { uid } = await requireAuthenticatedUser();
    const {
      customerName,
      mobileNumber,
      pickupLocation,
      deliveryLocation,
      pickupAddress,
      deliveryAddress,
      goodsType,
      goodsDescription,
      totalWeight,
      truckType,
      truckId,
      pickupDate,
      additionalInstructions,
      distanceKm,
      locationAssistance,
    } = payload;

    if (
      !customerName ||
      !mobileNumber ||
      !pickupLocation ||
      !deliveryLocation ||
      !pickupAddress ||
      !deliveryAddress ||
      !goodsType ||
      !totalWeight ||
      !truckType ||
      !pickupDate
    ) {
      throw new Error('Please provide all required booking fields');
    }

    const cleanMobile = String(mobileNumber).replace(/\D/g, '');
    if (!/^\d{10}$/.test(cleanMobile)) {
      throw new Error('Mobile contact number must be exactly 10 digits');
    }

    const trucks = await ensureFleetTrucksSeeded();
    let selectedTruck = null;
    if (truckId) {
      selectedTruck = trucks.find((t) => t.id === truckId || t._id === truckId);
    }
    if (!selectedTruck) {
      selectedTruck = trucks.find((t) => t.type === truckType);
    }

    const estimatedDist = Number(distanceKm) > 0 ? Number(distanceKm) : estimateDistance(pickupLocation, deliveryLocation);
    const ratePerKm = selectedTruck ? selectedTruck.ratePerKm : 30;
    const baseStarting = selectedTruck ? selectedTruck.startingPrice : 1000;
    const weightVal = Number(totalWeight) || 500;
    const weightFactor = weightVal > 2000 ? 1.2 : 1.0;

    const baseFare = Math.round(baseStarting + estimatedDist * ratePerKm * weightFactor);
    const handlingCharges = Math.round(baseFare * 0.05);
    const locationAssistanceFee = locationAssistance ? 600 : 0;
    const gstTax = Math.round((baseFare + handlingCharges + locationAssistanceFee) * 0.05);
    const totalPrice = baseFare + handlingCharges + locationAssistanceFee + gstTax;

    const year = new Date().getFullYear();
    const bookingId = `K3-${year}-${Math.floor(10000 + Math.random() * 90000)}`;
    const pickupCoords = getCityCoords(pickupLocation);
    const deliveryCoords = getCityCoords(deliveryLocation);
    const nowIso = new Date().toISOString();
    const pickupDateIso = new Date(pickupDate).toISOString();

    const initialTimeline = [
      {
        status: 'Booking Confirmed',
        title: 'Booking Confirmed & Order Created',
        description: `Booking #${bookingId} has been confirmed. Transport vehicle assigned.`,
        timestamp: nowIso,
        completed: true,
        locationName: pickupLocation,
      },
      {
        status: 'Truck Assigned',
        title: 'Truck & Verified Driver Assigned',
        description: selectedTruck
          ? `${selectedTruck.name} (${selectedTruck.registrationNumber}) assigned with driver ${selectedTruck.driver.name}.`
          : 'Fleet truck assigned with certified logistics captain.',
        timestamp: new Date(Date.now() + 5 * 60 * 1000).toISOString(),
        completed: true,
        locationName: selectedTruck?.currentLocation?.address || pickupLocation,
      },
      {
        status: 'Goods Picked Up',
        title: 'Consignment Loading & Pickup',
        description: `Driver will arrive at ${pickupAddress} on scheduled pickup date.`,
        timestamp: pickupDateIso,
        completed: false,
        locationName: pickupLocation,
      },
      {
        status: 'In Transit',
        title: 'Shipment Dispatched on Route',
        description: `Truck en-route via national freight corridor towards ${deliveryLocation}.`,
        timestamp: new Date(new Date(pickupDate).getTime() + 4 * 60 * 60 * 1000).toISOString(),
        completed: false,
        locationName: 'Freight Corridor Highway',
      },
      {
        status: 'Reached Destination',
        title: 'Vehicle Arrived at Destination Hub',
        description: `Consignment arrived at destination city hub (${deliveryLocation}) for final offloading.`,
        timestamp: new Date(new Date(pickupDate).getTime() + 8 * 60 * 60 * 1000).toISOString(),
        completed: false,
        locationName: deliveryLocation,
      },
      {
        status: 'Delivered Successfully',
        title: 'Consignment Delivered & POD Verified',
        description: `Goods safely unloaded and delivered to recipient at ${deliveryAddress}.`,
        timestamp: new Date(new Date(pickupDate).getTime() + 10 * 60 * 60 * 1000).toISOString(),
        completed: false,
        locationName: deliveryLocation,
      },
    ];

    const bookingData = {
      bookingId,
      userId: uid,
      customerName,
      mobileNumber: cleanMobile,
      truckId: selectedTruck ? selectedTruck.id : null,
      truckType,
      truckName: selectedTruck ? selectedTruck.name : `${truckType} Carrier`,
      truckRegNo: selectedTruck ? selectedTruck.registrationNumber : 'MH-04-KT-2026',
      truckImage:
        selectedTruck?.image ||
        'https://images.unsplash.com/photo-1519003722824-194d4455a60c?auto=format&fit=crop&w=800&q=80',
      pickupLocation,
      deliveryLocation,
      pickupAddress,
      deliveryAddress,
      pickupCoords,
      deliveryCoords,
      goodsType,
      goodsDescription: goodsDescription || '',
      totalWeight: weightVal,
      pickupDate: pickupDateIso,
      additionalInstructions: additionalInstructions || '',
      estimatedDistanceKm: estimatedDist,
      baseFare,
      handlingCharges,
      gstTax,
      totalPrice,
      paymentStatus: 'Pending',
      bookingStatus: 'Booking Confirmed',
      driver: selectedTruck?.driver || {
        name: 'Sukhvinder Singh',
        phone: '+91 98330 99881',
        rating: 4.9,
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=200&q=80',
      },
      currentLocation: {
        lat: pickupCoords.lat,
        lng: pickupCoords.lng,
        address: `${pickupLocation} Dispatch Yard`,
        lastUpdated: nowIso,
      },
      estimatedDeliveryTime: 'Within 24 Hours of Dispatch',
      remainingDistance: `${estimatedDist} km remaining`,
      timeline: initialTimeline,
      hasReviewed: false,
      createdAt: nowIso,
    };

    await setDoc(doc(db, COLS.BOOKINGS, bookingId), bookingData);
    await createNotificationDoc({
      userId: uid,
      title: 'Booking Confirmed!',
      message: `Your booking #${bookingId} for ${truckType} has been successfully registered.`,
      type: 'booking',
      bookingId,
    });

    const booking = { id: bookingId, _id: bookingId, ...bookingData };
    return {
      success: true,
      message: 'Transport booked successfully!',
      booking,
    };
  },

  getBookings: async (status = '') => {
    const { uid } = await requireAuthenticatedUser();
    const snap = await getDocs(query(collection(db, COLS.BOOKINGS), where('userId', '==', uid)));
    let bookings = snap.docs.map(normalizeDoc);

    if (status && status !== 'All') {
      if (status === 'In Transit') {
        bookings = bookings.filter((b) =>
          ['Goods Picked Up', 'In Transit', 'Reached Destination'].includes(b.bookingStatus)
        );
      } else if (status === 'Confirmed') {
        bookings = bookings.filter((b) => ['Booking Confirmed', 'Truck Assigned'].includes(b.bookingStatus));
      } else if (status === 'Delivered') {
        bookings = bookings.filter((b) => b.bookingStatus === 'Delivered Successfully');
      } else {
        bookings = bookings.filter((b) => b.bookingStatus === status);
      }
    }

    bookings.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    return { success: true, count: bookings.length, bookings };
  },

  subscribeBookings: (uid, onNext, onError) => {
    if (!uid) return () => {};
    const q = query(collection(db, COLS.BOOKINGS), where('userId', '==', uid));
    return onSnapshot(
      q,
      (snap) => {
        const bookings = snap.docs
          .map(normalizeDoc)
          .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
        onNext(bookings);
      },
      (err) => {
        if (onError) onError(err);
      }
    );
  },

  getBookingById: async (id) => {
    const { uid } = await requireAuthenticatedUser();
    const booking = await resolveBookingDoc(id, uid);
    if (!booking) throw new Error('Booking not found or access denied');
    return { success: true, booking };
  },

  cancelBooking: async (id) => {
    const { uid } = await requireAuthenticatedUser();
    const booking = await resolveBookingDoc(id, uid);
    if (!booking) throw new Error('Booking not found');

    const unCancellable = ['In Transit', 'Reached Destination', 'Delivered Successfully', 'Cancelled'];
    if (unCancellable.includes(booking.bookingStatus)) {
      throw new Error(`Booking cannot be cancelled because it is already '${booking.bookingStatus}'.`);
    }

    await updateDoc(doc(db, COLS.BOOKINGS, booking.id), { bookingStatus: 'Cancelled' });
    await createNotificationDoc({
      userId: uid,
      title: 'Booking Cancelled',
      message: `Your booking #${booking.bookingId} has been successfully cancelled.`,
      type: 'booking',
      bookingId: booking.bookingId,
    });

    return {
      success: true,
      message: 'Booking cancelled successfully',
      booking: { ...booking, bookingStatus: 'Cancelled' },
    };
  },

  simulateStep: async (id) => {
    const { uid } = await requireAuthenticatedUser();
    const booking = await resolveBookingDoc(id, uid);
    if (!booking) throw new Error('Booking not found');

    const steps = [
      'Booking Confirmed',
      'Truck Assigned',
      'Goods Picked Up',
      'In Transit',
      'Reached Destination',
      'Delivered Successfully',
    ];

    const currentIndex = steps.indexOf(booking.bookingStatus);
    if (currentIndex >= 0 && currentIndex < steps.length - 1) {
      const nextStep = steps[currentIndex + 1];
      const nowIso = new Date().toISOString();
      const updatedTimeline = (booking.timeline || []).map((item, idx) =>
        idx <= currentIndex + 1 ? { ...item, completed: true, timestamp: nowIso } : item
      );

      const pickup = booking.pickupCoords || { lat: 19.0760, lng: 72.8777 };
      const dest = booking.deliveryCoords || { lat: 18.5204, lng: 73.8567 };
      const ratio = (currentIndex + 1) / (steps.length - 1);

      const currentLocation = {
        lat: pickup.lat + (dest.lat - pickup.lat) * ratio,
        lng: pickup.lng + (dest.lng - pickup.lng) * ratio,
        address:
          nextStep === 'Delivered Successfully'
            ? booking.deliveryAddress
            : nextStep === 'Goods Picked Up'
            ? booking.pickupAddress
            : `En-Route corridor near ${booking.deliveryLocation} (${Math.round(
                (1 - ratio) * (booking.estimatedDistanceKm || 150)
              )} km away)`,
        lastUpdated: nowIso,
      };

      const remainingKm = Math.max(5, Math.round((1 - ratio) * (booking.estimatedDistanceKm || 150)));
      const updates = {
        bookingStatus: nextStep,
        timeline: updatedTimeline,
        currentLocation,
        remainingDistance:
          nextStep === 'Delivered Successfully' ? '0 km - Arrived at destination' : `${remainingKm} km remaining`,
        estimatedDeliveryTime:
          nextStep === 'Delivered Successfully'
            ? 'Delivered'
            : `Estimated in ${Math.round((remainingKm / 40) * 60)} mins`,
      };

      if (nextStep === 'Delivered Successfully' && booking.paymentStatus === 'Pending') {
        updates.paymentStatus = 'Paid';
      }

      await updateDoc(doc(db, COLS.BOOKINGS, booking.id), updates);
      await createNotificationDoc({
        userId: uid,
        title: `Shipment Update: ${nextStep}`,
        message: `Booking #${booking.bookingId} has advanced to '${nextStep}'.`,
        type: nextStep === 'Delivered Successfully' ? 'delivery' : 'transit',
        bookingId: booking.bookingId,
      });

      return { success: true, booking: { ...booking, ...updates } };
    }

    return { success: true, booking };
  },

  trackShipment: async (trackingId) => {
    const rawId = String(trackingId || '').trim().toUpperCase();
    const booking = await resolveBookingDoc(rawId);
    if (!booking) {
      throw new Error(`No active shipment found with Booking ID "${rawId}". Please check your ID and try again.`);
    }

    return {
      success: true,
      tracking: {
        bookingId: booking.bookingId,
        customerName: booking.customerName,
        truckType: booking.truckType,
        truckName: booking.truckName,
        truckRegNo: booking.truckRegNo,
        truckImage: booking.truckImage,
        pickupLocation: booking.pickupLocation,
        deliveryLocation: booking.deliveryLocation,
        pickupAddress: booking.pickupAddress,
        deliveryAddress: booking.deliveryAddress,
        pickupCoords: booking.pickupCoords,
        deliveryCoords: booking.deliveryCoords,
        currentLocation: booking.currentLocation,
        bookingStatus: booking.bookingStatus,
        paymentStatus: booking.paymentStatus,
        estimatedDeliveryTime: booking.estimatedDeliveryTime,
        remainingDistance: booking.remainingDistance,
        driver: booking.driver,
        timeline: booking.timeline,
        goodsType: booking.goodsType,
        totalWeight: booking.totalWeight,
        createdAt: booking.createdAt,
      },
    };
  },

  bookPartLoad: async (routeId, payload = {}) => {
    const fbUser = await waitForAuthReady();
    let authUser = null;
    if (fbUser && !fbUser.isAnonymous) {
      const uSnap = await getDoc(doc(db, COLS.USERS, fbUser.uid));
      if (uSnap.exists()) authUser = { id: fbUser.uid, ...normalizeValue(uSnap.data()) };
    }

    const routeSnap = await getDoc(doc(db, COLS.SHARED_ROUTES, routeId));
    if (!routeSnap.exists()) {
      throw new Error('Selected route is no longer available.');
    }
    const route = normalizeDoc(routeSnap);

    if (['Completed', 'Cancelled', 'Fully Booked'].includes(route.status)) {
      throw new Error(`This route has already been ${route.status.toLowerCase()}.`);
    }

    const {
      cargoWeight,
      weightUnit,
      goodsType,
      goodsDescription,
      pickupAddress,
      deliveryAddress,
      customerName,
      customerPhone,
      customerEmail,
    } = payload;

    const weightNum = Number(cargoWeight);
    const unit = (weightUnit || route.capacityUnit || 'KG').toUpperCase() === 'TON' ? 'Ton' : 'KG';

    if (isNaN(weightNum) || weightNum <= 0) {
      throw new Error(`Please provide a valid cargo weight in ${unit}.`);
    }
    if (!pickupAddress || !deliveryAddress) {
      throw new Error('Please specify pickup address and delivery destination address.');
    }
    if (weightNum > route.availableCapacity) {
      throw new Error(
        `Cannot book ${weightNum} ${unit}. Only ${route.availableCapacity} ${route.capacityUnit || 'KG'} are currently available on this truck. Overbooking is prevented.`
      );
    }

    const finalPhone = String(customerPhone || authUser?.phone || '').replace(/\D/g, '');
    const finalName = (customerName || authUser?.name || 'Verified Shipper').trim();
    const customerId = authUser?.id || route.driverId;

    if (authUser?.id && route.driverId === authUser.id) {
      throw new Error('You cannot book part load on your own posted route.');
    }

    const handlingCharge = 150;
    const totalFare =
      unit === 'Ton'
        ? Math.round(weightNum * (route.pricePerTon || 800)) + handlingCharge
        : Math.round(weightNum * 3) + handlingCharge;

    const year = new Date().getFullYear();
    const bookingId = `K3-PL-${year}-${Math.floor(1000 + Math.random() * 9000)}`;
    const nowIso = new Date().toISOString();

    const bookingData = {
      bookingId,
      routeId: route.id,
      customerId,
      customerName: finalName,
      customerPhone: finalPhone || '+91 91566 76555',
      customerEmail: customerEmail?.trim() || authUser?.email || '',
      driverId: route.driverId,
      driverName: route.driverName,
      driverPhone: route.driverPhone,
      truckNumber: route.truckNumber,
      truckType: route.truckType,
      pickupCity: route.pickupCity,
      destinationCity: route.destinationCity,
      pickupAddress: pickupAddress.trim(),
      deliveryAddress: deliveryAddress.trim(),
      travelDate: route.travelDate || route.journeyDate || '',
      departureTime: route.departureTime || '08:30 AM',
      cargoWeight: weightNum,
      weightUnit: unit,
      goodsType: goodsType || 'General Freight',
      goodsDescription: goodsDescription?.trim() || '',
      ratePerTon: route.pricePerTon || 800,
      totalFare,
      handlingCharge,
      bookingStatus: 'Pending',
      trackingHistory: [
        {
          status: 'Pending',
          message: `Part load booking request submitted for ${weightNum} ${unit} (${
            goodsType || 'General Freight'
          }). Waiting for driver confirmation.`,
          timestamp: nowIso,
          location: route.pickupCity,
        },
      ],
      createdAt: nowIso,
    };

    await setDoc(doc(db, COLS.PART_LOAD_BOOKINGS, bookingId), bookingData);

    if (route.driverId && route.driverId !== customerId) {
      await createNotificationDoc({
        userId: route.driverId,
        title: 'New Part Load Booking Request!',
        message: `${finalName} requested ${weightNum} ${unit} on your ${route.pickupCity} → ${route.destinationCity} trip.`,
        type: 'booking',
        bookingId,
      });
    }
    if (authUser?.id) {
      await createNotificationDoc({
        userId: authUser.id,
        title: 'Booking Request Sent to Driver',
        message: `Your part load request #${bookingId} (${weightNum} ${unit}, ₹${totalFare}) is pending driver confirmation.`,
        type: 'booking',
        bookingId,
      });
    }

    return {
      success: true,
      message: `Part load booking request #${bookingId} sent successfully to driver ${route.driverName} for acceptance.`,
      booking: { id: bookingId, _id: bookingId, ...bookingData },
    };
  },

  getMyPartLoadBookings: async () => {
    const { uid } = await requireAuthenticatedUser();
    const plSnap = await getDocs(
      query(collection(db, COLS.PART_LOAD_BOOKINGS), where('customerId', '==', uid))
    );
    if (plSnap.empty) {
      return { success: true, bookings: [] };
    }

    const rawBookings = plSnap.docs.map(normalizeDoc);
    const routeIds = [
      ...new Set(
        rawBookings
          .map((b) => (typeof b.routeId === 'string' ? b.routeId.trim() : ''))
          .filter(Boolean)
      ),
    ];

    const routeMap = new Map();
    if (routeIds.length > 0) {
      const routeSnaps = await Promise.all(
        routeIds.map((rid) => getDoc(doc(db, COLS.SHARED_ROUTES, rid)).catch(() => null))
      );
      routeSnaps.forEach((rSnap) => {
        if (rSnap && rSnap.exists()) {
          routeMap.set(rSnap.id, normalizeDoc(rSnap));
        }
      });
    }

    const bookings = rawBookings.map((b) => ({
      ...b,
      routeId: routeMap.get(b.routeId) || b.routeId,
    }));

    bookings.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
    return { success: true, bookings };
  },

  updatePartLoadStatus: async (bookingId, { action, reason } = {}) => {
    const bookingRef = doc(db, COLS.PART_LOAD_BOOKINGS, bookingId);
    const bSnap = await getDoc(bookingRef);
    if (!bSnap.exists()) throw new Error('Part load booking not found.');
    const booking = normalizeDoc(bSnap);

    const routeRef = doc(db, COLS.SHARED_ROUTES, booking.routeId);
    const nowIso = new Date().toISOString();

    if (action === 'accept') {
      if (booking.bookingStatus === 'Accepted') throw new Error('This booking is already accepted.');

      const result = await runTransaction(db, async (tx) => {
        const freshRouteSnap = await tx.get(routeRef);
        if (!freshRouteSnap.exists()) throw new Error('Associated route not found.');
        const freshRoute = normalizeDoc(freshRouteSnap);
        if (booking.cargoWeight > freshRoute.availableCapacity) {
          throw new Error(
            `Cannot accept booking. Requested weight is ${booking.cargoWeight} ${freshRoute.capacityUnit || 'KG'}, but only ${freshRoute.availableCapacity} ${freshRoute.capacityUnit || 'KG'} are available.`
          );
        }

        const nextAvail = Math.max(0, Math.round((freshRoute.availableCapacity - booking.cargoWeight) * 10) / 10);
        const nextRouteStatus = nextAvail <= 0 ? 'Fully Booked' : freshRoute.status;

        const nextHistory = [
          ...(booking.trackingHistory || []),
          {
            status: 'Accepted',
            message: `Driver ${booking.driverName} accepted your part load booking. Space of ${booking.cargoWeight} ${freshRoute.capacityUnit || 'KG'} confirmed.`,
            timestamp: nowIso,
            location: booking.pickupCity,
          },
        ];

        tx.update(routeRef, { availableCapacity: nextAvail, status: nextRouteStatus });
        tx.update(bookingRef, { bookingStatus: 'Accepted', trackingHistory: nextHistory });
        return {
          route: freshRoute,
          nextAvail,
          nextRouteStatus,
          nextHistory,
          unit: freshRoute.capacityUnit || 'KG',
        };
      });

      await createNotificationDoc({
        userId: booking.customerId,
        title: 'Booking Confirmed by Driver!',
        message: `Driver ${booking.driverName} confirmed your part load booking #${booking.bookingId} (${booking.cargoWeight} ${result.unit}).`,
        type: 'booking',
        bookingId: booking.bookingId,
      });

      return {
        success: true,
        message: `Booking accepted successfully. Truck capacity updated: ${result.nextAvail} ${result.unit} remaining.`,
        booking: { ...booking, bookingStatus: 'Accepted', trackingHistory: result.nextHistory },
        route: { ...result.route, availableCapacity: result.nextAvail, status: result.nextRouteStatus },
      };
    }

    const rSnap = await getDoc(routeRef);
    const route = rSnap.exists() ? normalizeDoc(rSnap) : null;

    if (action === 'reject') {
      if (booking.bookingStatus === 'Rejected') throw new Error('Booking is already rejected.');

      if (booking.bookingStatus === 'Accepted' && route) {
        const nextAvail = Math.min(
          route.totalCapacity,
          Math.round((route.availableCapacity + booking.cargoWeight) * 10) / 10
        );
        const nextStatus =
          (route.status === 'Full' || route.status === 'Fully Booked') && nextAvail > 0
            ? 'Active'
            : route.status;
        await updateDoc(routeRef, { availableCapacity: nextAvail, status: nextStatus });
      }

      const rejectionReason = reason || 'Driver unavailable for requested capacity or schedule mismatch.';
      const nextHistory = [
        ...(booking.trackingHistory || []),
        {
          status: 'Rejected',
          message: `Booking request declined by driver: ${rejectionReason}`,
          timestamp: nowIso,
          location: booking.pickupCity,
        },
      ];

      await updateDoc(bookingRef, {
        bookingStatus: 'Rejected',
        rejectionReason,
        trackingHistory: nextHistory,
      });

      await createNotificationDoc({
        userId: booking.customerId,
        title: 'Booking Request Declined',
        message: `Driver could not accept booking #${booking.bookingId}: ${rejectionReason}`,
        type: 'booking',
        bookingId: booking.bookingId,
      });

      return {
        success: true,
        message: 'Booking request rejected.',
        booking: { ...booking, bookingStatus: 'Rejected', rejectionReason, trackingHistory: nextHistory },
      };
    }

    if (action === 'in_transit') {
      if (booking.bookingStatus !== 'Accepted') {
        throw new Error('Only accepted bookings can be marked In Transit.');
      }
      const nextHistory = [
        ...(booking.trackingHistory || []),
        {
          status: 'In Transit',
          message: `Truck ${booking.truckNumber} has departed from ${booking.pickupCity} with your part load cargo. Journey in progress.`,
          timestamp: nowIso,
          location: `En Route to ${booking.destinationCity}`,
        },
      ];
      await updateDoc(bookingRef, { bookingStatus: 'In Transit', trackingHistory: nextHistory });
      if (route) {
        await updateDoc(routeRef, { status: 'In Transit' });
      }

      await createNotificationDoc({
        userId: booking.customerId,
        title: 'Cargo In Transit!',
        message: `Your shipment #${booking.bookingId} is in transit towards ${booking.destinationCity}.`,
        type: 'transit',
        bookingId: booking.bookingId,
      });

      return {
        success: true,
        message: 'Trip marked as In Transit.',
        booking: { ...booking, bookingStatus: 'In Transit', trackingHistory: nextHistory },
      };
    }

    if (action === 'delivered') {
      if (booking.bookingStatus !== 'In Transit' && booking.bookingStatus !== 'Accepted') {
        throw new Error('Cannot mark booking as Delivered from current status.');
      }
      const nextHistory = [
        ...(booking.trackingHistory || []),
        {
          status: 'Delivered',
          message: `Part load cargo delivered safely at ${booking.deliveryAddress}, ${booking.destinationCity}.`,
          timestamp: nowIso,
          location: booking.destinationCity,
        },
      ];
      await updateDoc(bookingRef, { bookingStatus: 'Delivered', trackingHistory: nextHistory });

      if (route) {
        const routeBookingsSnap = await getDocs(
          query(collection(db, COLS.PART_LOAD_BOOKINGS), where('routeId', '==', route.id))
        );
        const otherOpen = routeBookingsSnap.docs
          .map(normalizeDoc)
          .filter(
            (b) => b.id !== booking.id && ['Accepted', 'In Transit'].includes(b.bookingStatus)
          ).length;
        if (otherOpen === 0) {
          await updateDoc(routeRef, { status: 'Completed' });
        }
      }

      await createNotificationDoc({
        userId: booking.customerId,
        title: 'Shipment Delivered Successfully!',
        message: `Your cargo for booking #${booking.bookingId} has been delivered at ${booking.destinationCity}.`,
        type: 'delivery',
        bookingId: booking.bookingId,
      });

      return {
        success: true,
        message: 'Cargo marked as delivered successfully.',
        booking: { ...booking, bookingStatus: 'Delivered', trackingHistory: nextHistory },
      };
    }

    throw new Error('Invalid action provided.');
  },

  cancelPartLoadBooking: async (bookingId) => {
    const { uid, data: userData } = await getAuthenticatedUserRecord();
    const bookingRef = doc(db, COLS.PART_LOAD_BOOKINGS, bookingId);
    const snap = await getDoc(bookingRef);
    if (!snap.exists()) throw new Error('Booking not found.');
    const booking = normalizeDoc(snap);

    if (booking.customerId !== uid && userData.role !== 'Admin') {
      throw new Error('Not authorized to cancel this booking.');
    }
    if (booking.bookingStatus === 'In Transit' || booking.bookingStatus === 'Delivered') {
      throw new Error(`Cannot cancel a booking that is already ${booking.bookingStatus}.`);
    }
    if (booking.bookingStatus === 'Cancelled') {
      throw new Error('Booking is already cancelled.');
    }

    if (booking.bookingStatus === 'Accepted' && booking.routeId) {
      const routeRef = doc(db, COLS.SHARED_ROUTES, booking.routeId);
      const rSnap = await getDoc(routeRef);
      if (rSnap.exists()) {
        const route = rSnap.data();
        const nextAvail = Math.min(
          route.totalCapacity,
          Math.round((route.availableCapacity + booking.cargoWeight) * 10) / 10
        );
        const nextStatus =
          (route.status === 'Full' || route.status === 'Fully Booked') && nextAvail > 0
            ? 'Active'
            : route.status;
        await updateDoc(routeRef, { availableCapacity: nextAvail, status: nextStatus });
      }
    }

    const nextHistory = [
      ...(booking.trackingHistory || []),
      {
        status: 'Cancelled',
        message: 'Booking cancelled by customer.',
        timestamp: new Date().toISOString(),
        location: booking.pickupCity,
      },
    ];

    await updateDoc(bookingRef, { bookingStatus: 'Cancelled', trackingHistory: nextHistory });
    await createNotificationDoc({
      userId: booking.driverId,
      title: 'Part Load Booking Cancelled',
      message: `Customer ${booking.customerName} cancelled booking #${booking.bookingId} (${booking.cargoWeight}T).`,
      type: 'booking',
      bookingId: booking.bookingId,
    });

    return {
      success: true,
      message: 'Part load booking has been cancelled successfully.',
      booking: { ...booking, bookingStatus: 'Cancelled', trackingHistory: nextHistory },
    };
  },
};
