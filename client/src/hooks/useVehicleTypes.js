import { useEffect, useState } from 'react';
import { api } from '../services/api';
import { DEFAULT_VEHICLE_TYPES } from '../constants/vehicles';

/**
 * Loads active (or all) vehicle types from Firestore `vehicles` merged
 * with the built-in catalog so newly launched admin vehicles appear live for drivers.
 */
export function useVehicleTypes({ enabled = true, activeOnly = true } = {}) {
  const [vehicles, setVehicles] = useState(() =>
    activeOnly ? DEFAULT_VEHICLE_TYPES.filter((v) => v.isActive !== false) : DEFAULT_VEHICLE_TYPES
  );
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!enabled) return;
    setLoading(true);
    const unsub = api.subscribeVehicleTypes(
      (list) => {
        setVehicles(list);
        setLoading(false);
      },
      () => {
        setLoading(false);
      },
      { activeOnly }
    );
    return () => {
      if (typeof unsub === 'function') unsub();
    };
  }, [enabled, activeOnly]);

  return { vehicles, loading };
}
