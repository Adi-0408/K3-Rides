import { collection, doc, onSnapshot, query } from 'firebase/firestore';
import { db } from '../../config/firebase';

export function subscribeCollection(collectionName, callback, onError, constraints = []) {
  const ref = collection(db, collectionName);
  const q = constraints.length > 0 ? query(ref, ...constraints) : ref;
  return onSnapshot(
    q,
    (snapshot) => {
      const items = snapshot.docs.map((d) => {
        const data = d.data() || {};
        return {
          ...data,
          id: d.id,
          uid: data.uid || d.id,
        };
      });
      callback(items);
    },
    (err) => {
      console.error(`[Firestore] Error subscribing to ${collectionName}:`, err);
      if (onError) onError(err);
    }
  );
}

export function subscribeDocument(collectionName, docId, callback, onError) {
  const ref = doc(db, collectionName, docId);
  return onSnapshot(
    ref,
    (snap) => {
      callback(snap.exists() ? { id: snap.id, ...snap.data() } : null);
    },
    (err) => {
      console.error(`[Firestore] Error subscribing to ${collectionName}/${docId}:`, err);
      if (onError) onError(err);
    }
  );
}
