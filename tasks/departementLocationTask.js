import * as TaskManager from 'expo-task-manager';
import { DEPARTEMENT_LOCATION_TASK } from '../constants/locationConfig';
import { processLocationSample, resetGeofence } from '../utils/departementGeofence';
import { notifyDepartementChange } from '../utils/departementGeofenceNotifications';
import { getTrackingPolicy } from '../utils/geofenceTrackingPolicy';
import { handleVisitHistoryForLocationSample } from '../utils/visitHistory';

// The native background task also receives fixes while the app is open.
let listener;
export function subscribeToTracking(callback) {
  listener = callback;
  return () => {
    if (listener === callback) listener = null;
  };
}

async function processBatch(locations, fromTask) {
  const { alerts, history, backgroundTracking } = await getTrackingPolicy();
  if ((!alerts && !history) || (fromTask && !backgroundTracking)) return;

  const ordered = [...locations].sort((a, b) => a.timestamp - b.timestamp);
  for (const { coords, timestamp } of ordered) {
    if (!coords) continue;
    const sample = await processLocationSample(
      coords.latitude, coords.longitude, coords.accuracy, timestamp
    );
    if (!sample) continue;

    let recorded = false;
    if (history && (sample.currentDepartementCode || sample.previousDepartementCode)) {
      try {
        recorded = await handleVisitHistoryForLocationSample({ ...sample, timestamp });
      } catch (error) {
        console.warn('Visit history recording failed:', error);
      }
    }
    listener?.(sample.currentDepartementCode, recorded);
    if (alerts && sample.previousDepartementCode) {
      try {
        await notifyDepartementChange(sample.changedDepartementCode, {
          previousCode: sample.previousDepartementCode,
        });
      } catch (error) {
        console.warn('Department change notification failed:', error);
      }
    }
  }
}

// Serialize overlapping callbacks so two fixes cannot confirm the same crossing twice.
let pending = Promise.resolve();
function enqueue(work) {
  pending = pending.then(work)
    .catch(error => console.warn('Location processing failed:', error));
  return pending;
}

export const enqueueLocations = locations => enqueue(() => processBatch(locations, false));
export const clearTrackingState = () => enqueue(resetGeofence);

if (!TaskManager.isTaskDefined(DEPARTEMENT_LOCATION_TASK)) {
  TaskManager.defineTask(DEPARTEMENT_LOCATION_TASK, ({ data, error }) => {
    if (!error && data?.locations?.length) return enqueue(() => processBatch(data.locations, true));
  });
}
