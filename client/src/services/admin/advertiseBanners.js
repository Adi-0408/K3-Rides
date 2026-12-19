import { collection, deleteDoc, doc, getDoc, setDoc } from 'firebase/firestore';
import { deleteObject, getDownloadURL, ref, uploadBytes } from 'firebase/storage';
import { db, storage } from '../../config/firebase';
import { COLLECTIONS } from './constants';
import { toMillis } from './utils';

const MAX_BANNER_IMAGE_URI_LENGTH = 480000;
const BANNER_STORAGE_FOLDER = 'advertise_banners';

const MIME_TO_EXT = {
  'image/png': 'png',
  'image/jpeg': 'jpg',
  'image/jpg': 'jpg',
  'image/webp': 'webp',
  'image/gif': 'gif',
};

function isFirebaseStorageUrl(url) {
  const s = String(url || '').trim();
  return (
    s.startsWith('gs://') ||
    s.includes('firebasestorage.googleapis.com') ||
    s.includes('firebasestorage.app')
  );
}

function dataUrlToBlob(dataUrl) {
  const match = String(dataUrl || '').match(/^data:(image\/(?:png|jpeg|jpg|webp|gif));base64,(.+)$/i);
  if (!match) {
    throw new Error('Unsupported uploaded image format. Please use PNG, JPG, WebP, or GIF.');
  }
  const contentType = match[1].toLowerCase() === 'image/jpg' ? 'image/jpeg' : match[1].toLowerCase();
  const base64 = match[2];
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i += 1) {
    bytes[i] = binary.charCodeAt(i);
  }
  return {
    blob: new Blob([bytes], { type: contentType }),
    contentType,
    ext: MIME_TO_EXT[contentType] || 'jpg',
  };
}

async function deleteStorageBannerImage(imageUrl) {
  if (!isFirebaseStorageUrl(imageUrl)) return;
  try {
    const fileRef = ref(storage, imageUrl);
    await deleteObject(fileRef);
  } catch (err) {
    // Ignore missing object errors so deleting an ad always completes cleanly
    if (err?.code === 'storage/object-not-found') return;
    console.warn('Failed to delete ad banner image from Firebase Storage:', err);
  }
}

async function uploadBannerDataUrlToStorage(bannerId, dataUrl) {
  const { blob, contentType, ext } = dataUrlToBlob(dataUrl);
  const filePath = `${BANNER_STORAGE_FOLDER}/${bannerId}/${Date.now()}.${ext}`;
  const fileRef = ref(storage, filePath);
  await uploadBytes(fileRef, blob, { contentType });
  return getDownloadURL(fileRef);
}

/**
 * Preserves an existing banner document ID or generates a default Firestore Auto-ID.
 */
export function normalizeAdvertiseBannerId(rawId = '') {
  const cleaned = String(rawId || '')
    .trim()
    .replace(/\//g, '')
    .slice(0, 80);

  if (cleaned) return cleaned;
  return doc(collection(db, COLLECTIONS.ADVERTISE_BANNERS)).id;
}

/**
 * Validates and normalizes banner image sources (uploaded image data URI or URL).
 */
export function sanitizeAdvertiseBannerImageUrl(rawUrl, rawType) {
  const imageUrl = String(rawUrl || '').trim();
  if (!imageUrl) {
    throw new Error('Please upload a banner image or enter a valid image URL.');
  }

  if (imageUrl.startsWith('data:image/')) {
    if (!/^data:image\/(png|jpeg|jpg|webp|gif);base64,/i.test(imageUrl)) {
      throw new Error('Unsupported uploaded image format. Please use PNG, JPG, WebP, or GIF.');
    }
    if (imageUrl.length > MAX_BANNER_IMAGE_URI_LENGTH) {
      throw new Error('Uploaded banner image is too large. Please choose a smaller image.');
    }
    return { imageUrl, imageType: 'upload' };
  }

  if (
    imageUrl.startsWith('https://') ||
    imageUrl.startsWith('http://') ||
    imageUrl.startsWith('/')
  ) {
    if (imageUrl.length > MAX_BANNER_IMAGE_URI_LENGTH) {
      throw new Error('Banner image URL exceeds maximum allowed length.');
    }
    return {
      imageUrl,
      imageType: rawType === 'upload' ? 'upload' : 'url',
    };
  }

  throw new Error('Banner must be an uploaded image file or an http(s) / relative image URL.');
}

/**
 * Sorts banners by sortOrder ascending, then newest createdAt first.
 */
export function sortAdvertiseBanners(banners = []) {
  return [...banners].sort((a, b) => {
    const orderDiff = Number(a.sortOrder ?? 1) - Number(b.sortOrder ?? 1);
    if (orderDiff !== 0) return orderDiff;
    return (toMillis(b.createdAt) ?? 0) - (toMillis(a.createdAt) ?? 0);
  });
}

/**
 * Creates or updates an advertise banner document in `advertise_banners`.
 * Uploaded banner images are stored in Firebase Storage and their download URL is saved in Firestore.
 * Replacing an existing uploaded image deletes the previous file from Firebase Storage.
 */
export async function saveAdvertiseBanner(banner) {
  const id = normalizeAdvertiseBannerId(banner?.id);
  const { imageUrl: rawImageUrl, imageType } = sanitizeAdvertiseBannerImageUrl(
    banner?.imageUrl,
    banner?.imageType
  );
  const previousImageUrl = banner?.previousImageUrl || null;

  let imageUrl = rawImageUrl;
  let uploadedNewUrl = null;
  if (rawImageUrl.startsWith('data:image/')) {
    imageUrl = await uploadBannerDataUrlToStorage(id, rawImageUrl);
    uploadedNewUrl = imageUrl;
  }

  const parsedSort = Number(banner?.sortOrder);
  const sortOrder =
    Number.isFinite(parsedSort) && parsedSort >= 0 ? Math.round(parsedSort) : 1;

  const now = Date.now();
  const payload = {
    id,
    imageUrl,
    imageType,
    visibleToDriver: Boolean(banner?.visibleToDriver),
    visibleToCustomer: Boolean(banner?.visibleToCustomer),
    isActive: banner?.isActive !== false,
    sortOrder,
    createdAt: banner?.createdAt ?? now,
    updatedAt: now,
  };

  try {
    await setDoc(doc(db, COLLECTIONS.ADVERTISE_BANNERS, id), payload, { merge: true });
  } catch (err) {
    // Clean up newly uploaded file if saving the Firestore doc fails
    if (uploadedNewUrl) {
      await deleteStorageBannerImage(uploadedNewUrl);
    }
    throw err;
  }

  if (previousImageUrl && previousImageUrl !== imageUrl) {
    await deleteStorageBannerImage(previousImageUrl);
  }

  return payload;
}

/**
 * Deletes an advertise banner document from `advertise_banners`
 * and removes its image from Firebase Storage if stored there.
 */
export async function deleteAdvertiseBanner(bannerOrId) {
  const bannerId = typeof bannerOrId === 'string' ? bannerOrId : bannerOrId?.id;
  if (!bannerId) return;

  let imageUrl = typeof bannerOrId === 'object' ? bannerOrId?.imageUrl : '';
  const bannerDocRef = doc(db, COLLECTIONS.ADVERTISE_BANNERS, bannerId);

  if (!imageUrl) {
    try {
      const snap = await getDoc(bannerDocRef);
      if (snap.exists()) {
        imageUrl = snap.data()?.imageUrl || '';
      }
    } catch {
      // Proceed with deleting the document even if pre-read fails
    }
  }

  await deleteDoc(bannerDocRef);

  if (imageUrl) {
    await deleteStorageBannerImage(imageUrl);
  }
}
