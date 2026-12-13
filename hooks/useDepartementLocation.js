import { useCallback, useEffect, useRef, useState } from 'react';
import { AppState } from 'react-native';
import * as Location from 'expo-location';
import {
  BACKGROUND_LOCATION_OPTIONS,
  DEPARTEMENT_LOCATION_TASK,
  LOCATION_WATCH_OPTIONS,
} from '../constants/locationConfig';
import { canUseBackgroundLocationUpdates } from '../utils/backgroundLocationSupport';
import { getDepartementByCode } from '../data/departementCatalog';
import { findDepartementCodeAt } from '../utils/departementGeo';
import { getTrackingPolicy } from '../utils/geofenceTrackingPolicy';
import { clearTrackingState, enqueueLocations, subscribeToTracking } from '../tasks/departementLocationTask';
import { onAppBackgrounded, onPermissionRevoked } from '../utils/visitHistory';

const startBackgroundUpdates = async () => {
  const supported = await canUseBackgroundLocationUpdates();
  if (!supported) {
    return false;
  }

  try {
    const hasTask = await Location.hasStartedLocationUpdatesAsync(
      DEPARTEMENT_LOCATION_TASK
    );
    if (hasTask) {
      return true;
    }

    await Location.startLocationUpdatesAsync(DEPARTEMENT_LOCATION_TASK, {
      ...BACKGROUND_LOCATION_OPTIONS,
      accuracy: Location.Accuracy.Balanced,
    });
    return true;
  } catch (error) {
    console.warn('Background location updates could not start:', error);
    return false;
  }
};

const stopBackgroundUpdates = async () => {
  try {
    const hasTask = await Location.hasStartedLocationUpdatesAsync(
      DEPARTEMENT_LOCATION_TASK
    );
    if (hasTask) {
      await Location.stopLocationUpdatesAsync(DEPARTEMENT_LOCATION_TASK);
    }
  } catch (error) {
    console.warn('Background location updates could not stop:', error);
  }
};

export function useDepartementLocation({ onVisitHistoryUpdated } = {}) {
  const [currentDepartementCode, setCurrentDepartementCode] = useState(null);
  const [locationPermission, setLocationPermission] = useState('undetermined');
  const [matchCelebration, setMatchCelebration] = useState(null);
  const watchRef = useRef(null);
  const trackingQueue = useRef(Promise.resolve());
  const lookup = useRef(null);
  const lastCelebrationRef = useRef({ code: null, at: 0 });


  const triggerMatchCelebration = useCallback((code, { force = false } = {}) => {
    const departement = getDepartementByCode(code);
    if (!departement) {
      return;
    }

    const now = Date.now();
    if (
      !force &&
      lastCelebrationRef.current.code === code &&
      now - lastCelebrationRef.current.at < 5000
    ) {
      return;
    }

    lastCelebrationRef.current = { code, at: now };
    setMatchCelebration({
      number: departement.number,
      name: departement.name,
    });
  }, []);

  const clearMatchCelebration = useCallback(() => {
    setMatchCelebration(null);
  }, []);

  useEffect(() => subscribeToTracking((code, recorded) => {
    setCurrentDepartementCode(code);
    if (recorded) onVisitHistoryUpdated?.();
  }), [onVisitHistoryUpdated]);

  const stopForeground = useCallback(() => {
    watchRef.current?.remove();
    watchRef.current = null;
  }, []);

  const syncTracking = useCallback(() => {
    const sync = async () => {
      const foreground = await Location.getForegroundPermissionsAsync();
      setLocationPermission(foreground.status);
      const { alerts, history, backgroundTracking } = await getTrackingPolicy();
      if (foreground.status !== 'granted' || (!alerts && !history)) {
        stopForeground();
        await stopBackgroundUpdates();
        await clearTrackingState();
        setCurrentDepartementCode(null);
        if (foreground.status !== 'granted') await onPermissionRevoked();
        return;
      }

      const background = await Location.getBackgroundPermissionsAsync();
      if (backgroundTracking && background.status === 'granted' && await startBackgroundUpdates()) {
        stopForeground();
        return;
      }

      await stopBackgroundUpdates();
      if (!watchRef.current && AppState.currentState !== 'background') {
        watchRef.current = await Location.watchPositionAsync(
          { ...LOCATION_WATCH_OPTIONS, accuracy: Location.Accuracy.Balanced },
          location => enqueueLocations([location])
        );
      }
    };
    trackingQueue.current = trackingQueue.current.then(sync).catch(error => {
      console.warn('Location tracking could not sync:', error);
    });
    return trackingQueue.current;
  }, [stopForeground]);

  const requestForegroundPermission = useCallback(async () => {
    const current = await Location.getForegroundPermissionsAsync();
    if (current.status === 'granted') return current.status;
    const { status } = await Location.requestForegroundPermissionsAsync();
    setLocationPermission(status);
    if (status === 'granted') await syncTracking();
    return status;
  }, [syncTracking]);

  const requestBackgroundPermission = useCallback(async () => {
    const foreground = await requestForegroundPermission();
    const { backgroundTracking } = await getTrackingPolicy();
    if (foreground !== 'granted' || !backgroundTracking || !(await canUseBackgroundLocationUpdates())) {
      return foreground;
    }
    try {
      const { status } = await Location.requestBackgroundPermissionsAsync();
      await syncTracking();
      return status;
    } catch (error) {
      console.warn('Background permission request failed:', error);
      return 'denied';
    }
  }, [requestForegroundPermission, syncTracking]);

  useEffect(() => {
    syncTracking();
    const subscription = AppState.addEventListener('change', nextState => {
      if (nextState === 'active') {
        syncTracking();
      } else if (nextState === 'background' && watchRef.current) {
        stopForeground();
        onAppBackgrounded();
      }
    });
    return () => {
      subscription.remove();
      trackingQueue.current = trackingQueue.current.then(stopForeground);
    };
  }, [syncTracking, stopForeground]);

  // A map lookup never advances the two-fix crossing confirmation.
  const resolveCurrentDepartementCode = useCallback(async ({ passive = false } = {}) => {
    if (lookup.current) return lookup.current;
    const resolve = async () => {
      const status = passive
        ? (await Location.getForegroundPermissionsAsync()).status
        : await requestForegroundPermission();
      if (status !== 'granted') return null;
      let position = await Location.getLastKnownPositionAsync({
        maxAge: 30000, requiredAccuracy: 500,
      });
      if (!position && !passive) {
        position = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
      }
      const coords = position?.coords;
      const code = coords && !(coords.accuracy > 500)
        ? findDepartementCodeAt(coords.latitude, coords.longitude)
        : null;
      setCurrentDepartementCode(code);
      return code;
    };
    if (passive) return resolve().catch(() => null);
    lookup.current = resolve().catch(() => null).finally(() => {
      lookup.current = null;
    });
    return lookup.current;
  }, [requestForegroundPermission]);

  const isCurrentDepartement = useCallback(
    code => Boolean(code && code === currentDepartementCode),
    [currentDepartementCode]
  );

  return {
    currentDepartementCode,
    locationPermission,
    matchCelebration,
    isCurrentDepartement,
    resolveCurrentDepartementCode,
    requestForegroundPermission,
    requestBackgroundPermission,
    refreshTracking: syncTracking,
    celebrateMatch: (code) => triggerMatchCelebration(code, { force: true }),
    clearMatchCelebration,
  };
}
