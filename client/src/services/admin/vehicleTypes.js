import { collection, doc, setDoc, deleteDoc } from 'firebase/firestore';
import { db } from '../../config/firebase';
import { COLLECTIONS } from './constants';
import { invalidateVehicleTypesCache } from '../api/helpers';

const MAX_LOGO_DATA_URI_LENGTH = 240000;

function sanitizeLogoUrl(rawUrl, rawType) {
  const logoUrl = String(rawUrl || '').trim();
  if (!logoUrl) return { logoUrl: '', logoType: rawType || 'preset' };

  if (logoUrl.startsWith('data:image/')) {
    if (!/^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(logoUrl)) {
      throw new Error('Unsupported uploaded image format. Please use PNG, JPG, WebP, or GIF.');
    }
    if (logoUrl.length > MAX_LOGO_DATA_URI_LENGTH) {
      throw new Error('Uploaded image is too large. Please choose a smaller image.');
    }
    return { logoUrl, logoType: 'upload' };
  }

  if (
    logoUrl.startsWith('/') ||
    logoUrl.startsWith('https://') ||
    logoUrl.startsWith('http://')
  ) {
    if (logoUrl.length > MAX_LOGO_DATA_URI_LENGTH) {
      throw new Error('Image URL exceeds maximum allowed length.');
    }
    return {
      logoUrl,
      logoType: rawType === 'preset' || logoUrl.startsWith('/images/vehicles/') ? 'preset' : 'url',
    };
  }

  throw new Error('Vehicle logo must be an uploaded image, preset icon, or http(s) image URL.');
}

export async function saveVehicleType(vehicle) {
  const name = String(vehicle?.name || '').trim().slice(0, 80);
  if (!name) {
    throw new Error('Vehicle name is required.');
  }

  const existingId = String(vehicle?.id || '').trim();
  const docRef = existingId
    ? doc(db, COLLECTIONS.VEHICLES, existingId)
    : doc(collection(db, COLLECTIONS.VEHICLES));
  const id = docRef.id;
  const { logoUrl, logoType } = sanitizeLogoUrl(vehicle?.logoUrl, vehicle?.logoType);
  const parsedSort = Number(vehicle?.sortOrder);
  const sortOrder =
    Number.isFinite(parsedSort) && parsedSort >= 0 ? Math.round(parsedSort) : 1;

  const now = Date.now();
  const payload = {
    id,
    name,
    logoUrl,
    presetLogoKey:
      logoType === 'preset' ? String(vehicle?.presetLogoKey || '').trim().slice(0, 120) : '',
    logoType,
    isActive: vehicle?.isActive !== false,
    sortOrder,
    createdAt: vehicle?.createdAt ?? now,
    updatedAt: now,
  };

  await setDoc(docRef, payload, { merge: true });
  invalidateVehicleTypesCache();
  return payload;
}

export async function deleteVehicleType(vehicleOrId) {
  const id =
    typeof vehicleOrId === 'object' && vehicleOrId !== null
      ? String(vehicleOrId.id || '').trim()
      : String(vehicleOrId || '').trim();
  if (!id) return;

  await deleteDoc(doc(db, COLLECTIONS.VEHICLES, id));
  invalidateVehicleTypesCache();
}
