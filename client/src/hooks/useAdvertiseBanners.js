import { useEffect, useState } from 'react';
import { api } from '../services/api';

/**
 * Subscribes live to Firestore `advertise_banners` filtered for `'customer'`, `'driver'`, or `'all'`.
 */
export function useAdvertiseBanners({
  audience = 'all',
  activeOnly = true,
  enabled = true,
} = {}) {
  const [banners, setBanners] = useState([]);
  const [loading, setLoading] = useState(Boolean(enabled));

  useEffect(() => {
    if (!enabled) {
      setBanners([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const unsub = api.subscribeAdvertiseBanners(
      (list) => {
        setBanners(list);
        setLoading(false);
      },
      () => {
        setLoading(false);
      },
      { audience, activeOnly }
    );

    return () => {
      if (typeof unsub === 'function') unsub();
    };
  }, [audience, activeOnly, enabled]);

  return { banners, loading };
}
