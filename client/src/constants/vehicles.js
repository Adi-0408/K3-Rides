// Shared default vehicle types and preset vehicle logos (synced with Android ground truth & /images/vehicles)

export const VEHICLE_CATEGORIES = [
  '2-Wheeler Parcel',
  '3-Wheeler Cargo',
  'Mini Truck (LCV)',
  'Pickup Truck',
  'Light Commercial (LCV)',
  'Medium Duty Truck',
  'Closed Body Truck',
  'Open Cargo Truck',
  'Heavy Multi-Axle',
  'Heavy Construction',
  'Specialized Tanker',
  'EV / Commercial Van',
  'Other Commercial Vehicle',
];

export const PRESET_VEHICLE_LOGOS = [
  {
    key: 'truck_tata_ace.png',
    label: 'Tata Ace',
    keywords: 'truck mini truck tata ace chota hathi lcv',
    path: '/images/vehicles/truck_tata_ace.png',
  },
  {
    key: 'truck_mini_3w.png',
    label: 'Mini 3W',
    keywords: '3 wheeler three wheeler 3w tempo auto cargo loader',
    path: '/images/vehicles/truck_mini_3w.png',
  },
  {
    key: 'truck_pickup_8ft.png',
    label: 'Pickup 8ft',
    keywords: 'truck pickup 8ft bolero maxi lcv cargo',
    path: '/images/vehicles/truck_pickup_8ft.png',
  },
  {
    key: 'truck_pickup_9ft.png',
    label: 'Pickup 9ft',
    keywords: 'truck pickup 9ft bolero maxi lcv cargo',
    path: '/images/vehicles/truck_pickup_9ft.png',
  },
  {
    key: 'truck_tata_407.png',
    label: 'Tata 407',
    keywords: 'truck tata 407 lcv mini truck',
    path: '/images/vehicles/truck_tata_407.png',
  },
  {
    key: 'truck_14ft.png',
    label: '14ft Truck',
    keywords: 'truck 14ft eicher medium duty',
    path: '/images/vehicles/truck_14ft.png',
  },
  {
    key: 'truck_17ft.png',
    label: '17ft Truck',
    keywords: 'truck 17ft eicher medium duty',
    path: '/images/vehicles/truck_17ft.png',
  },
  {
    key: 'truck_19ft.png',
    label: '19ft Truck',
    keywords: 'truck 19ft heavy medium duty',
    path: '/images/vehicles/truck_19ft.png',
  },
  {
    key: 'truck_container.png',
    label: 'Container',
    keywords: 'truck container closed body cargo parcel',
    path: '/images/vehicles/truck_container.png',
  },
  {
    key: 'truck_open_body.png',
    label: 'Open Body',
    keywords: 'truck open body cargo deck',
    path: '/images/vehicles/truck_open_body.png',
  },
  {
    key: 'truck_tanker.png',
    label: 'Tanker',
    keywords: 'truck tanker liquid oil water',
    path: '/images/vehicles/truck_tanker.png',
  },
  {
    key: 'truck_tipper.png',
    label: 'Tipper',
    keywords: 'truck tipper dumper hyva construction',
    path: '/images/vehicles/truck_tipper.png',
  },
  {
    key: 'truck_trailer.png',
    label: 'Trailer',
    keywords: 'truck trailer heavy multi axle flatbed',
    path: '/images/vehicles/truck_trailer.png',
  },
  {
    key: 'truck_2_wheeler.png',
    label: '2 Wheeler',
    keywords: '2 wheeler two wheeler bike motorcycle parcel delivery',
    path: '/images/vehicles/truck_2_wheeler.png',
  },
  {
    key: 'truck_scooter.png',
    label: 'Scooter',
    keywords: 'scooter scooty 2 wheeler two wheeler moped delivery',
    path: '/images/vehicles/truck_scooter.png',
  },
];

export const DEFAULT_VEHICLE_TYPES = [
  {
    id: 'container',
    name: 'Container',
    category: 'Closed Body Truck',
    defaultCapacity: '7 - 14 Ton',
    capacityTon: 10,
    dimensions: '20ft - 32ft Closed Container',
    description: 'Weatherproof closed container for electronics, FMCG, and high-value cargo.',
    logoUrl: '/images/vehicles/truck_container.png',
    presetLogoKey: 'truck_container.png',
    logoType: 'preset',
    isActive: true,
    isDefault: true,
    sortOrder: 1,
  },
  {
    id: 'tanker',
    name: 'Tanker',
    category: 'Specialized Tanker',
    defaultCapacity: '12 - 20 Ton',
    capacityTon: 16,
    dimensions: 'Cylindrical Tanker Body',
    description: 'Bulk liquid, industrial oil, and specialized tanker transport.',
    logoUrl: '/images/vehicles/truck_tanker.png',
    presetLogoKey: 'truck_tanker.png',
    logoType: 'preset',
    isActive: true,
    isDefault: true,
    sortOrder: 2,
  },
  {
    id: 'trailer',
    name: 'Trailer',
    category: 'Heavy Multi-Axle',
    defaultCapacity: '25 - 40 Ton',
    capacityTon: 32,
    dimensions: '40ft Multi-Axle Bed',
    description: 'Heavy industrial machinery, steel coils, and long-haul bulk cargo.',
    logoUrl: '/images/vehicles/truck_trailer.png',
    presetLogoKey: 'truck_trailer.png',
    logoType: 'preset',
    isActive: true,
    isDefault: true,
    sortOrder: 3,
  },
  {
    id: 'open_body',
    name: 'Open Body',
    category: 'Open Cargo Truck',
    defaultCapacity: '7 - 16 Ton',
    capacityTon: 10,
    dimensions: '17ft - 22ft Open Deck',
    description: 'Open deck commercial truck for building material, pallets, and agricultural loads.',
    logoUrl: '/images/vehicles/truck_open_body.png',
    presetLogoKey: 'truck_open_body.png',
    logoType: 'preset',
    isActive: true,
    isDefault: true,
    sortOrder: 4,
  },
  {
    id: 'tipper',
    name: 'Tipper',
    category: 'Heavy Construction',
    defaultCapacity: '16 - 25 Ton',
    capacityTon: 18,
    dimensions: 'Hydraulic Dumper Body',
    description: 'Construction sand, gravel, cement aggregates, and mining freight.',
    logoUrl: '/images/vehicles/truck_tipper.png',
    presetLogoKey: 'truck_tipper.png',
    logoType: 'preset',
    isActive: true,
    isDefault: true,
    sortOrder: 5,
  },
  {
    id: 'mini_3w',
    name: 'Mini 3W',
    category: '3-Wheeler Cargo',
    defaultCapacity: '500 kg',
    capacityTon: 0.5,
    dimensions: '5.5ft x 4.5ft x 4.5ft',
    description: 'Compact 3-wheeler loader for narrow streets and quick intra-city drops.',
    logoUrl: '/images/vehicles/truck_mini_3w.png',
    presetLogoKey: 'truck_mini_3w.png',
    logoType: 'preset',
    isActive: true,
    isDefault: true,
    sortOrder: 6,
  },
  {
    id: 'tata_ace',
    name: 'Tata Ace',
    category: 'Mini Truck (LCV)',
    defaultCapacity: '750 kg',
    capacityTon: 0.75,
    dimensions: '7.2ft x 4.9ft x 4.5ft',
    description: 'Popular mini commercial truck for city parcels, retail, and light shifting.',
    logoUrl: '/images/vehicles/truck_tata_ace.png',
    presetLogoKey: 'truck_tata_ace.png',
    logoType: 'preset',
    isActive: true,
    isDefault: true,
    sortOrder: 7,
  },
  {
    id: 'pickup_8ft',
    name: 'Pickup 8ft',
    category: 'Pickup Truck',
    defaultCapacity: '1.25 Ton',
    capacityTon: 1.25,
    dimensions: '8ft x 5ft x 5ft',
    description: '8-foot commercial pickup ideal for hardware, wholesale, and farm produce.',
    logoUrl: '/images/vehicles/truck_pickup_8ft.png',
    presetLogoKey: 'truck_pickup_8ft.png',
    logoType: 'preset',
    isActive: true,
    isDefault: true,
    sortOrder: 8,
  },
  {
    id: 'pickup_9ft',
    name: 'Pickup 9ft',
    category: 'Pickup Truck',
    defaultCapacity: '1.7 Ton',
    capacityTon: 1.7,
    dimensions: '9ft x 5.5ft x 5ft',
    description: '9-foot extra-long pickup for bulky cartons and mid-city business deliveries.',
    logoUrl: '/images/vehicles/truck_pickup_9ft.png',
    presetLogoKey: 'truck_pickup_9ft.png',
    logoType: 'preset',
    isActive: true,
    isDefault: true,
    sortOrder: 9,
  },
  {
    id: 'tata_407',
    name: 'Tata 407',
    category: 'Light Commercial (LCV)',
    defaultCapacity: '2.5 Ton',
    capacityTon: 2.5,
    dimensions: '9.5ft x 6ft x 5.5ft',
    description: 'Trusted LCV carrier for household shifting, regional trade, and mandi freight.',
    logoUrl: '/images/vehicles/truck_tata_407.png',
    presetLogoKey: 'truck_tata_407.png',
    logoType: 'preset',
    isActive: true,
    isDefault: true,
    sortOrder: 10,
  },
  {
    id: '14ft',
    name: '14ft',
    category: 'Medium Duty Truck',
    defaultCapacity: '3.5 - 4 Ton',
    capacityTon: 4,
    dimensions: '14ft x 6.5ft x 6ft',
    description: '14-foot commercial hauler suited for intercity wholesale and furniture.',
    logoUrl: '/images/vehicles/truck_14ft.png',
    presetLogoKey: 'truck_14ft.png',
    logoType: 'preset',
    isActive: true,
    isDefault: true,
    sortOrder: 11,
  },
  {
    id: '17ft',
    name: '17ft',
    category: 'Medium Duty Truck',
    defaultCapacity: '5 - 7 Ton',
    capacityTon: 6,
    dimensions: '17ft x 7ft x 7ft',
    description: '17-foot medium truck for regional factory dispatches and wholesale corridors.',
    logoUrl: '/images/vehicles/truck_17ft.png',
    presetLogoKey: 'truck_17ft.png',
    logoType: 'preset',
    isActive: true,
    isDefault: true,
    sortOrder: 12,
  },
  {
    id: '19ft',
    name: '19ft',
    category: 'Heavy Medium Truck',
    defaultCapacity: '7 - 9 Ton',
    capacityTon: 8,
    dimensions: '19ft x 7ft x 7ft',
    description: '19-foot long-chassis truck for high-volume industrial and FMCG movement.',
    logoUrl: '/images/vehicles/truck_19ft.png',
    presetLogoKey: 'truck_19ft.png',
    logoType: 'preset',
    isActive: true,
    isDefault: true,
    sortOrder: 13,
  },
  {
    id: '2_wheeler',
    name: '2 Wheeler',
    category: '2-Wheeler Parcel',
    defaultCapacity: '20 kg',
    capacityTon: 0.02,
    dimensions: 'Top Box / Parcel Carrier',
    description: 'Express motorbike parcel and document delivery for hyperlocal orders.',
    logoUrl: '/images/vehicles/truck_2_wheeler.png',
    presetLogoKey: 'truck_2_wheeler.png',
    logoType: 'preset',
    isActive: true,
    isDefault: true,
    sortOrder: 14,
  },
  {
    id: 'scooter',
    name: 'Scooter',
    category: '2-Wheeler Parcel',
    defaultCapacity: '20 kg',
    capacityTon: 0.02,
    dimensions: 'Compact Floorboard Carrier',
    description: 'Quick city scooter delivery for small cartons, food, and urgent packages.',
    logoUrl: '/images/vehicles/truck_scooter.png',
    presetLogoKey: 'truck_scooter.png',
    logoType: 'preset',
    isActive: true,
    isDefault: true,
    sortOrder: 15,
  },
];

export function normalizeVehicleTypeId(rawId, name) {
  const source = String(rawId || name || '')
    .trim()
    .toLowerCase();
  const slug = source
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_+|_+$/g, '');
  return (slug || `vehicle_${Date.now()}`).slice(0, 80);
}

/**
 * Filter preset vehicle logos by typed name or search text.
 * Matches all space-separated tokens when possible, falling back to any token >= 2 chars
 * so names like "EV Truck" still surface all truck logos.
 */
export function filterPresetLogos(queryText) {
  const q = String(queryText || '').trim().toLowerCase();
  if (!q) return [];

  const tokens = q.split(/\s+/).filter(Boolean);
  const allMatch = PRESET_VEHICLE_LOGOS.filter((logo) => {
    const haystack = `${logo.label} ${logo.keywords || ''} ${logo.key}`.toLowerCase();
    return tokens.every((t) => haystack.includes(t));
  });
  if (allMatch.length > 0) return allMatch;

  const usableTokens = tokens.filter((t) => t.length >= 2);
  if (usableTokens.length === 0) return [];
  return PRESET_VEHICLE_LOGOS.filter((logo) => {
    const haystack = `${logo.label} ${logo.keywords || ''} ${logo.key}`.toLowerCase();
    return usableTokens.some((t) => haystack.includes(t));
  });
}

/**
 * Sort admin-managed vehicles cleanly from Firestore `vehicles` collection.
 */
export function sortVehicles(list = []) {
  return [...(Array.isArray(list) ? list : [])].sort((a, b) => {
    const orderDiff = Number(a.sortOrder ?? 999) - Number(b.sortOrder ?? 999);
    if (orderDiff !== 0) return orderDiff;
    return String(a.name || '').localeCompare(String(b.name || ''));
  });
}

/**
 * Merges Firestore `vehicles` docs with the 15 built-in driver vehicles
 * for driver onboarding/post-truck selectors while keeping newly launched vehicles first-class.
 */
export function mergeVehicleTypes(remoteVehicles = []) {
  const remoteList = Array.isArray(remoteVehicles) ? remoteVehicles : [];
  const byId = new Map();
  const byName = new Map();

  remoteList.forEach((item) => {
    if (!item) return;
    const id = String(item.id || '').trim();
    const nameKey = String(item.name || '').trim().toLowerCase();
    if (id) byId.set(id, item);
    if (nameKey) byName.set(nameKey, item);
  });

  const usedRemoteIds = new Set();
  const merged = [];
  DEFAULT_VEHICLE_TYPES.forEach((def) => {
    const match = byId.get(def.id) || byName.get(def.name.toLowerCase());
    if (match) {
      usedRemoteIds.add(match.id);
      merged.push({
        ...def,
        ...match,
      });
      return;
    }
    merged.push({ ...def });
  });

  remoteList.forEach((item) => {
    if (!item || usedRemoteIds.has(item.id)) return;
    const nameKey = String(item.name || '').trim().toLowerCase();
    if (nameKey && merged.some((m) => m.name.toLowerCase() === nameKey)) return;
    merged.push({
      id: item.id,
      name: item.name || item.id,
      category: item.category || 'Commercial Vehicle',
      defaultCapacity: item.defaultCapacity || '',
      capacityTon: Number(item.capacityTon || 0),
      dimensions: item.dimensions || '',
      description: item.description || '',
      logoUrl: item.logoUrl || '',
      presetLogoKey: item.presetLogoKey || '',
      logoType: item.logoType || (item.logoUrl?.startsWith('data:image/') ? 'upload' : 'preset'),
      isActive: item.isActive !== false,
      sortOrder: Number(item.sortOrder ?? 99),
      createdAt: item.createdAt,
      updatedAt: item.updatedAt,
    });
  });

  return sortVehicles(merged);
}

export function findVehicleByType(typeName, vehicles = DEFAULT_VEHICLE_TYPES) {
  if (!typeName) return null;
  const target = String(typeName).trim().toLowerCase();
  const list = Array.isArray(vehicles) && vehicles.length > 0 ? vehicles : DEFAULT_VEHICLE_TYPES;
  return (
    list.find(
      (v) =>
        String(v.name || '').trim().toLowerCase() === target ||
        String(v.id || '').trim().toLowerCase() === target
    ) || null
  );
}
