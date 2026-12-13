import AsyncStorage from '@react-native-async-storage/async-storage';
import { findDepartementCodeAt } from './departementGeo';
import { DEPARTEMENT_CHANGE_STABLE_READINGS } from '../constants/locationConfig';

const STORAGE_KEY = 'departement-geofence-state';

export const createGeofenceState = () => ({
  confirmedCode: null,
  pendingCode: null,
  pendingCount: 0,
});

export const loadGeofenceState = async () => {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return createGeofenceState();
    }
    return { ...createGeofenceState(), ...JSON.parse(raw) };
  } catch {
    return createGeofenceState();
  }
};

export const saveGeofenceState = async (state) => {
  await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
};

const validFix = (lat, lon, accuracy) =>
  Number.isFinite(lat) && Math.abs(lat) <= 90 &&
  Number.isFinite(lon) && Math.abs(lon) <= 180 &&
  (accuracy == null || (Number.isFinite(accuracy) && accuracy >= 0 && accuracy <= 500));

/**
 * Updates hysteresis state from a GPS reading.
 * Returns the newly confirmed department code when it changes, otherwise null.
 */
export const updateGeofenceState = (state, latitude, longitude, accuracy) => {
  if (!validFix(latitude, longitude, accuracy)) {
    return { state, changedCode: null, previousCode: null };
  }

  const detectedCode = findDepartementCodeAt(latitude, longitude);
  const next = { ...state };

  // A valid fix outside all mapped polygons is distinct from a missing GPS fix.
  if (!detectedCode && accuracy == null) {
    return { state, changedCode: null, previousCode: null };
  }

  if (detectedCode === next.confirmedCode) {
    next.pendingCode = null;
    next.pendingCount = 0;
    return { state: next, changedCode: null, previousCode: null };
  }

  if (detectedCode === next.pendingCode) {
    next.pendingCount += 1;
  } else {
    next.pendingCode = detectedCode;
    next.pendingCount = 1;
  }

  if (next.pendingCount < DEPARTEMENT_CHANGE_STABLE_READINGS) {
    return { state: next, changedCode: null, previousCode: null };
  }

  const previousCode = next.confirmedCode;
  next.confirmedCode = detectedCode;
  next.pendingCode = null;
  next.pendingCount = 0;
  return { state: next, changedCode: detectedCode, previousCode };
};

export const resetGeofence = () => {
  latestTimestamp = 0;
  return AsyncStorage.removeItem(STORAGE_KEY);
};

let latestTimestamp = 0;
export const processLocationSample = async (latitude, longitude, accuracy, timestamp) => {
  if (!validFix(latitude, longitude, accuracy)) return null;
  if (timestamp != null && !Number.isFinite(timestamp)) return null;
  if (timestamp && timestamp <= latestTimestamp) return null;
  const current = await loadGeofenceState();
  if (timestamp && timestamp <= current.timestamp) return null;
  if (timestamp) latestTimestamp = timestamp;
  const { state, changedCode, previousCode } = updateGeofenceState(
    current,
    latitude,
    longitude,
    accuracy
  );

  if (state.pendingCount !== current.pendingCount ||
      state.pendingCode !== current.pendingCode ||
      state.confirmedCode !== current.confirmedCode) {
    state.timestamp = timestamp;
    await saveGeofenceState(state);
  }

  return {
    currentDepartementCode: state.confirmedCode,
    changedDepartementCode: changedCode,
    previousDepartementCode: previousCode,
  };
};
