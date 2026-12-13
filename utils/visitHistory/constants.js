export const VISIT_SESSIONS_STORAGE_KEY = 'departement-visit-sessions';
export const VISIT_CONSENT_STORAGE_KEY = 'departement-visit-consent';
export const VISIT_SETTINGS_STORAGE_KEY = 'departement-visit-settings';

export const VISIT_CONSENT_VERSION = 1;
export const TOTAL_PROGRESS_SLOTS = 96;
export const MIN_VISIT_DURATION_MS = 2 * 60 * 1000;
export const TOP_DEPARTEMENTS_LIMIT = 10;

export const CLOSED_REASONS = {
  GEOFENCE: 'geofence',
  APP_BACKGROUND: 'app_background',
  PERMISSION_REVOKED: 'permission_revoked',
  TRACKING_DISABLED: 'tracking_disabled',
  STALE: 'stale',
};
