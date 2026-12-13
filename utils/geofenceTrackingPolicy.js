import * as Notifications from 'expo-notifications';
import { loadNotificationSettings } from './notificationStorage';
import { loadVisitConsent } from './visitHistory';

export const getTrackingPolicy = async () => {
  const [settings, consent] = await Promise.all([
    loadNotificationSettings(),
    loadVisitConsent(),
  ]);
  const alerts = settings.enabled && settings.departementChanges &&
    (await Notifications.getPermissionsAsync()).status === 'granted';
  return { alerts, history: consent.historyEnabled, backgroundTracking: settings.backgroundTracking };
};
