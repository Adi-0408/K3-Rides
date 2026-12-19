import {
  collection,
  doc,
  getDoc,
  getDocs,
  addDoc,
  updateDoc,
  query,
  where,
  writeBatch,
  onSnapshot,
} from 'firebase/firestore';
import { db } from '../../config/firebase';
import { estimateDistance } from '../firebaseSeed';
import { mergeVehicleTypes, findVehicleByType, DEFAULT_VEHICLE_TYPES } from '../../constants/vehicles';
import { COLS } from './constants';
import {
  waitForAuthReady,
  normalizeValue,
  normalizeDoc,
  getAuthenticatedUserRecord,
  createNotificationDoc,
  ensureFleetTrucksSeeded,
  ensureSharedRoutesSeeded,
  getMergedVehicleTypes,
} from './helpers';

export const fleetService = {
  getTrucks: async (params = {}) => {
    let trucks = await ensureFleetTrucksSeeded();
    const { type, availability, minCapacity, maxCapacity, maxPrice, search } = params;

    if (type && type !== 'All') {
      trucks = trucks.filter((t) => t.type === type);
    }
    if (availability && availability !== 'All') {
      trucks = trucks.filter((t) => t.status === availability);
    }
    if (minCapacity) {
      trucks = trucks.filter((t) => Number(t.capacityKg || 0) >= Number(minCapacity));
    }
    if (maxCapacity) {
      trucks = trucks.filter((t) => Number(t.capacityKg || 0) <= Number(maxCapacity));
    }
    if (maxPrice) {
      trucks = trucks.filter((t) => Number(t.startingPrice || 0) <= Number(maxPrice));
    }
    if (search && search.trim()) {
      const s = search.trim().toLowerCase();
      trucks = trucks.filter(
        (t) =>
          (t.name || '').toLowerCase().includes(s) ||
          (t.type || '').toLowerCase().includes(s) ||
          (t.registrationNumber || '').toLowerCase().includes(s) ||
          (t.description || '').toLowerCase().includes(s)
      );
    }

    trucks.sort((a, b) => Number(a.startingPrice || 0) - Number(b.startingPrice || 0));
    return { success: true, count: trucks.length, trucks };
  },

  getTruckById: async (id) => {
    const snap = await getDoc(doc(db, COLS.TRUCKS, id));
    if (!snap.exists()) {
      throw new Error('Truck not found');
    }
    return { success: true, truck: normalizeDoc(snap) };
  },

  calculateEstimate: async ({ pickupCity, deliveryCity, goodsWeight, truckType, locationAssistance } = {}) => {
    if (!pickupCity || !deliveryCity || !truckType) {
      throw new Error('Pickup city, delivery city, and truck type required');
    }

    const trucks = await ensureFleetTrucksSeeded();
    const truck = trucks.find((t) => t.type === truckType);
    const startingPrice = truck ? truck.startingPrice : 1000;
    const ratePerKm = truck ? truck.ratePerKm : 30;

    const distanceKm = estimateDistance(pickupCity, deliveryCity);
    const weightNum = Number(goodsWeight) || 500;
    const weightFactor = weightNum > 2000 ? 1.2 : 1.0;

    const baseTransportCost = Math.round(startingPrice + distanceKm * ratePerKm * weightFactor);
    const loadingHandlingCharges = Math.round(baseTransportCost * 0.05);
    const locationAssistanceFee = locationAssistance ? 600 : 0;
    const transitInsurance = Math.round(baseTransportCost * 0.03);
    const gstAmount = Math.round((baseTransportCost + loadingHandlingCharges + locationAssistanceFee) * 0.05);
    const totalEstimatedAmount =
      baseTransportCost + loadingHandlingCharges + locationAssistanceFee + transitInsurance + gstAmount;

    return {
      success: true,
      estimate: {
        pickupCity,
        deliveryCity,
        truckType,
        truckName: truck ? truck.name : truckType,
        goodsWeight: weightNum,
        estimatedDistanceKm: distanceKm,
        baseTransportCost,
        loadingHandlingCharges,
        locationAssistanceFee,
        transitInsurance,
        gstAmount,
        totalEstimatedAmount,
        disclaimer:
          'All calculated fares are accurate estimates based on standard national tariffs. Final invoice confirmed upon pickup verification.',
      },
    };
  },

  getSharedRoutes: async (params = {}) => {
    let routes = await ensureSharedRoutesSeeded();
    const { pickupCity, destinationCity, date, weight } = params;

    if (weight && !isNaN(Number(weight))) {
      routes = routes.filter(
        (r) => r.status === 'Active' && Number(r.availableCapacity || 0) >= Number(weight)
      );
    } else {
      routes = routes.filter((r) => ['Active', 'Full'].includes(r.status));
    }

    if (pickupCity && pickupCity.trim()) {
      const p = pickupCity.trim().toLowerCase();
      routes = routes.filter((r) => (r.pickupCity || '').toLowerCase().includes(p));
    }
    if (destinationCity && destinationCity.trim()) {
      const d = destinationCity.trim().toLowerCase();
      routes = routes.filter((r) => (r.destinationCity || '').toLowerCase().includes(d));
    }
    if (date && date.trim()) {
      routes = routes.filter((r) => (r.travelDate || '') === date.trim());
    }

    routes.sort((a, b) => {
      const dCompare = String(a.travelDate || '').localeCompare(String(b.travelDate || ''));
      if (dCompare !== 0) return dCompare;
      return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
    });

    return { success: true, count: routes.length, routes };
  },

  getSharedRouteById: async (id) => {
    const snap = await getDoc(doc(db, COLS.SHARED_ROUTES, id));
    if (!snap.exists()) throw new Error('Route not found');
    return { success: true, route: normalizeDoc(snap) };
  },

  postSharedRoute: async (payload = {}) => {
    const fbUser = await waitForAuthReady();
    let authUser = null;
    if (fbUser && !fbUser.isAnonymous) {
      const uSnap = await getDoc(doc(db, COLS.USERS, fbUser.uid));
      if (uSnap.exists()) authUser = { id: fbUser.uid, ...normalizeValue(uSnap.data()) };
    }

    const {
      pickupCity,
      pickupLocation,
      destinationCity,
      destinationLocation,
      pickupAddress,
      destinationAddress,
      viaCities,
      travelDate,
      journeyDate,
      departureTime,
      truckNumber,
      truckType,
      truckModel,
      truckImage,
      totalCapacity,
      loadedGoods,
      availableCapacity,
      capacityUnit,
      goodsDetails,
      pricePerTon,
      estimatedDuration,
      description,
      features,
      driverName,
      driverPhone,
      driverId,
    } = payload;

    const fromCity = (pickupLocation || pickupCity || '').trim();
    const toCity = (destinationLocation || destinationCity || '').trim();
    const jDate = (journeyDate || travelDate || '').trim();
    const tNumber = (truckNumber || '').toUpperCase().trim();
    const tType = (truckType || '').trim();
    const unit = (capacityUnit || 'KG').toUpperCase() === 'TON' ? 'Ton' : 'KG';

    if (!fromCity || !toCity || !jDate || !tNumber || !tType) {
      throw new Error(
        'Please provide Pickup Location, Destination Location, Journey Date, Truck Number, and Truck Type.'
      );
    }

    const totalCap = Number(totalCapacity);
    const loaded = Number(loadedGoods) || 0;
    if (isNaN(totalCap) || totalCap <= 0) {
      throw new Error('Total capacity must be a positive number.');
    }
    if (loaded < 0) {
      throw new Error('Already loaded goods cannot be negative.');
    }
    if (loaded > totalCap) {
      throw new Error(
        `Already loaded goods (${loaded} ${unit}) cannot exceed total truck capacity (${totalCap} ${unit}).`
      );
    }

    const calcAvailCap = Math.max(0, totalCap - loaded);
    const availCap =
      availableCapacity !== undefined && !isNaN(Number(availableCapacity))
        ? Number(availableCapacity)
        : calcAvailCap;

    const finalDriverId = authUser?.id || driverId || 'driver_rohit_patil';
    const finalDriverName = driverName?.trim() || authUser?.name || 'Rohit Patil';
    const finalDriverPhone = driverPhone?.trim() || authUser?.phone || '+91 98765 43210';

    let image = truckImage;
    if (!image) {
      try {
        const vehicleList = await getMergedVehicleTypes({ activeOnly: false });
        const matchedVehicle = findVehicleByType(tType, vehicleList);
        if (
          matchedVehicle?.logoUrl &&
          matchedVehicle.logoUrl.length <= 2000 &&
          (matchedVehicle.logoUrl.startsWith('/') || matchedVehicle.logoUrl.startsWith('http'))
        ) {
          image = matchedVehicle.logoUrl;
        }
      } catch {}
    }
    if (!image) {
      const typeLower = tType.toLowerCase();
      if (typeLower.includes('mini') || typeLower.includes('pickup') || typeLower.includes('ace')) {
        image = '/images/driver-modal-truck.png';
      } else if (typeLower.includes('container')) {
        image = 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1200&q=80';
      } else {
        image = '/images/medium-truck.jpg';
      }
    }

    const routeData = {
      driverId: finalDriverId,
      driverName: finalDriverName,
      driverPhone: finalDriverPhone,
      driverRating: 4.95,
      driverExperience: '6+ Years Exp',
      truckNumber: tNumber,
      truckType: tType,
      truckModel: truckModel || `${tType} Commercial Carrier`,
      truckImage: image,
      pickupCity: fromCity,
      pickupLocation: fromCity,
      pickupAddress: pickupAddress?.trim() || `${fromCity} Market Yard`,
      destinationCity: toCity,
      destinationLocation: toCity,
      destinationAddress: destinationAddress?.trim() || `${toCity} Industrial Hub`,
      viaCities: Array.isArray(viaCities) ? viaCities : [],
      travelDate: jDate,
      journeyDate: jDate,
      departureTime: departureTime?.trim() || '08:30 AM',
      totalCapacity: totalCap,
      loadedGoods: loaded,
      availableCapacity: availCap,
      capacityUnit: unit,
      goodsDetails: goodsDetails?.trim() || '',
      pricePerTon: Number(pricePerTon) || 800,
      estimatedDuration: estimatedDuration || '2 - 4 Hours',
      status: availCap === 0 ? 'Fully Booked' : 'Active',
      description:
        description?.trim() ||
        `${fromCity} to ${toCity} route. ${totalCap} ${unit} total with ${availCap} ${unit} available.`,
      features:
        features && features.length > 0
          ? features
          : ['GPS Enabled', 'Waterproof Covering', 'Verified Driver', 'Safe Loading Assistance'],
      createdAt: new Date().toISOString(),
    };

    const ref = await addDoc(collection(db, COLS.SHARED_ROUTES), routeData);
    if (authUser?.id) {
      await createNotificationDoc({
        userId: authUser.id,
        title: 'Truck Posted Successfully!',
        message: `Your truck (${tNumber}) on ${fromCity} → ${toCity} with ${availCap} ${unit} available capacity is now live on K3 Transport.`,
        type: 'truck',
      });
    }

    return {
      success: true,
      message: 'Truck posted successfully! Shippers can now view and book space.',
      route: { id: ref.id, _id: ref.id, ...routeData },
    };
  },

  updateSharedRoute: async (id, payload = {}) => {
    const { uid, data: userData } = await getAuthenticatedUserRecord();
    const routeRef = doc(db, COLS.SHARED_ROUTES, id);
    const snap = await getDoc(routeRef);
    if (!snap.exists()) throw new Error('Route post not found');
    const route = normalizeDoc(snap);

    if (route.driverId !== uid && userData.role !== 'Admin') {
      throw new Error('Not authorized to modify this route');
    }

    const updates = {};
    if (payload.pickupCity) updates.pickupCity = payload.pickupCity.trim();
    if (payload.destinationCity) updates.destinationCity = payload.destinationCity.trim();
    if (payload.pickupAddress !== undefined) updates.pickupAddress = payload.pickupAddress.trim();
    if (payload.destinationAddress !== undefined) updates.destinationAddress = payload.destinationAddress.trim();
    if (payload.travelDate) updates.travelDate = payload.travelDate.trim();
    if (payload.departureTime) updates.departureTime = payload.departureTime.trim();
    if (payload.truckNumber) updates.truckNumber = payload.truckNumber.toUpperCase().trim();
    if (payload.truckType) updates.truckType = payload.truckType.trim();
    if (payload.driverPhone) updates.driverPhone = payload.driverPhone.trim();
    if (payload.pricePerTon) updates.pricePerTon = Number(payload.pricePerTon);
    if (payload.estimatedDuration) updates.estimatedDuration = payload.estimatedDuration.trim();
    if (payload.description !== undefined) updates.description = payload.description.trim();

    if (payload.viaCities !== undefined) {
      if (Array.isArray(payload.viaCities)) {
        updates.viaCities = payload.viaCities.filter((c) => c && c.trim());
      } else if (typeof payload.viaCities === 'string') {
        updates.viaCities = payload.viaCities.split(',').map((c) => c.trim()).filter(Boolean);
      }
    }

    const nextTotalCap =
      payload.totalCapacity !== undefined && Number(payload.totalCapacity) > 0
        ? Number(payload.totalCapacity)
        : route.totalCapacity;
    updates.totalCapacity = nextTotalCap;

    let nextAvailCap = route.availableCapacity;
    if (payload.availableCapacity !== undefined) {
      const aCap = Number(payload.availableCapacity);
      if (aCap >= 0 && aCap <= nextTotalCap) {
        nextAvailCap = aCap;
        updates.availableCapacity = aCap;
      }
    }

    if (payload.status) {
      updates.status = payload.status;
    } else if (nextAvailCap === 0) {
      updates.status = 'Full';
    } else if (route.status === 'Full' && nextAvailCap > 0) {
      updates.status = 'Active';
    }

    await updateDoc(routeRef, updates);
    return {
      success: true,
      message: 'Route details updated successfully',
      route: { ...route, ...updates },
    };
  },

  deleteSharedRoute: async (id) => {
    const { uid, data: userData } = await getAuthenticatedUserRecord();
    const routeRef = doc(db, COLS.SHARED_ROUTES, id);
    const snap = await getDoc(routeRef);
    if (!snap.exists()) throw new Error('Route not found');
    const route = normalizeDoc(snap);

    if (route.driverId !== uid && userData.role !== 'Admin') {
      throw new Error('Not authorized to delete this route');
    }

    const bookingsSnap = await getDocs(
      query(collection(db, COLS.PART_LOAD_BOOKINGS), where('routeId', '==', id))
    );
    const bookings = bookingsSnap.docs.map(normalizeDoc);
    const activeCount = bookings.filter((b) => ['Accepted', 'In Transit'].includes(b.bookingStatus)).length;

    if (activeCount > 0) {
      throw new Error(
        `Cannot delete route with ${activeCount} active accepted/in-transit booking(s). Please complete or cancel those bookings first.`
      );
    }

    const batch = writeBatch(db);
    bookingsSnap.docs.forEach((d) => {
      if (d.data().bookingStatus === 'Pending') {
        batch.update(d.ref, {
          bookingStatus: 'Cancelled',
          rejectionReason: 'Route was cancelled or removed by driver.',
        });
      }
    });
    batch.delete(routeRef);
    await batch.commit();

    return { success: true, message: 'Route post removed successfully.' };
  },

  getMyPostedRoutes: async () => {
    const fbUser = await waitForAuthReady();
    let routes = [];

    if (fbUser && !fbUser.isAnonymous) {
      const mySnap = await getDocs(
        query(collection(db, COLS.SHARED_ROUTES), where('driverId', '==', fbUser.uid))
      );
      if (!mySnap.empty) {
        routes = mySnap.docs.map(normalizeDoc);
      }
    }

    if (routes.length === 0) {
      const allRoutes = await ensureSharedRoutesSeeded();
      if (fbUser && !fbUser.isAnonymous) {
        routes = allRoutes.filter((r) => r.driverId === fbUser.uid);
      }
      if (routes.length === 0) {
        routes = allRoutes;
      }
    }

    routes.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));

    let allPlBookings = [];
    if (fbUser && !fbUser.isAnonymous) {
      try {
        const plSnap = await getDocs(
          query(collection(db, COLS.PART_LOAD_BOOKINGS), where('driverId', '==', fbUser.uid))
        );
        allPlBookings = plSnap.docs.map(normalizeDoc);
      } catch {}
    }

    const routesWithBookings = routes.map((r) => {
      const routeBookings = allPlBookings
        .filter((b) => b.routeId === r.id)
        .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
      return {
        ...r,
        bookings: routeBookings,
        pendingBookingsCount: routeBookings.filter((b) => b.bookingStatus === 'Pending').length,
      };
    });

    return { success: true, routes: routesWithBookings };
  },

  getVehicleTypes: async ({ activeOnly = true, forceRefresh = false } = {}) => {
    const vehicles = await getMergedVehicleTypes({ activeOnly, forceRefresh });
    return { success: true, count: vehicles.length, vehicles };
  },

  subscribeVehicleTypes: (onNext, onError, { activeOnly = true } = {}) => {
    return onSnapshot(
      collection(db, COLS.VEHICLES),
      (snap) => {
        const remote = snap.empty ? [] : snap.docs.map(normalizeDoc);
        const merged = mergeVehicleTypes(remote);
        const filtered = activeOnly ? merged.filter((v) => v.isActive !== false) : merged;
        if (onNext) onNext(filtered);
      },
      (err) => {
        console.warn('Could not subscribe to vehicle types:', err?.message || err);
        if (onError) onError(err);
        if (onNext) {
          const fallback = mergeVehicleTypes([]);
          onNext(activeOnly ? fallback.filter((v) => v.isActive !== false) : fallback);
        }
      }
    );
  },

  findVehicleByType: (typeName, list = DEFAULT_VEHICLE_TYPES) =>
    findVehicleByType(typeName, list),
};
