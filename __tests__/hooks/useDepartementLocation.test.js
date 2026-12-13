import { act, renderHook } from '@testing-library/react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';
import * as TaskManager from 'expo-task-manager';
import { isRunningInExpoGo } from 'expo';
import { useDepartementLocation } from '../../hooks/useDepartementLocation';
import { saveNotificationSettings } from '../../utils/notificationStorage';
import { loadVisitSessions, saveVisitConsent } from '../../utils/visitHistory';
import { clearTrackingState } from '../../tasks/departementLocationTask';

jest.mock('../../utils/playDepartementMatchSound', () => ({
  playDepartementMatchSoundIfNeeded: jest.fn(),
}));
jest.mock('../../utils/departementMatchVibration', () => ({
  triggerDepartementMatchVibration: jest.fn(),
}));

const task = TaskManager.defineTask.mock.calls[0][1];
const deliver = (...locations) => task({ data: { locations } });
const fix = (timestamp, latitude, longitude, accuracy = 30) => ({
  timestamp, coords: { latitude, longitude, accuracy },
});
const paris = t => fix(t, 48.8566, 2.3522);
const lyon = t => fix(t, 45.764, 4.8357);
const outside = t => fix(t, 40.4168, -3.7038);
const alerts = { enabled: true, departementChanges: true };

beforeEach(async () => {
  jest.clearAllMocks();
  await AsyncStorage.clear();
  await clearTrackingState();
  isRunningInExpoGo.mockReturnValue(false);
  Location.hasStartedLocationUpdatesAsync.mockResolvedValue(false);
  await saveNotificationSettings(alerts);
});

it('confirms both legs of a batched round trip, ignoring duplicate and late fixes', async () => {
  await deliver(paris(1), paris(2), lyon(3), lyon(3), paris(1));
  expect(Notifications.scheduleNotificationAsync).not.toHaveBeenCalled();
  await deliver(lyon(4), paris(5), paris(6));
  const calls = Notifications.scheduleNotificationAsync.mock.calls;
  expect(calls).toHaveLength(2);
  expect(calls[0][0].content.body).toContain('75');
  expect(calls[0][0].content.title).toContain('69');
  expect(calls[1][0].content.body).toContain('69');
  expect(calls[1][0].content.title).toContain('75');
});

it('closes a visit only after two valid fixes outside the mapped area', async () => {
  await saveVisitConsent({ historyEnabled: true });
  await deliver(paris(1), paris(2), fix(3, null, null), fix(4, 40, -3, 900), outside(5));
  expect(Notifications.scheduleNotificationAsync).not.toHaveBeenCalled();
  expect((await loadVisitSessions())[0].exitedAt).toBeNull();
  await deliver(outside(6), outside(7));
  expect(Notifications.scheduleNotificationAsync).toHaveBeenCalledTimes(1);
  expect(Notifications.scheduleNotificationAsync.mock.calls[0][0].content.title).toContain('75');
  expect((await loadVisitSessions())[0]).toMatchObject({
    enteredAt: new Date(2).toISOString(),
    exitedAt: new Date(6).toISOString(),
  });
});

it('keeps only the native task, then stops it when background tracking is disabled', async () => {
  const { result } = renderHook(() => useDepartementLocation());
  await act(async () => { await result.current.refreshTracking(); });
  expect(Location.startLocationUpdatesAsync).toHaveBeenCalled();
  expect(Location.watchPositionAsync).not.toHaveBeenCalled();
  Location.hasStartedLocationUpdatesAsync.mockResolvedValue(true);
  await saveNotificationSettings({ ...alerts, backgroundTracking: false });
  await act(async () => { await result.current.refreshTracking(); });
  expect(Location.stopLocationUpdatesAsync).toHaveBeenCalled();
  expect(Location.watchPositionAsync).toHaveBeenCalledTimes(1);
  await deliver(paris(1), paris(2), lyon(3), lyon(4));
  expect(Notifications.scheduleNotificationAsync).not.toHaveBeenCalled();
});

it('keeps Expo Go foreground-only and removes the watcher when alerts stop', async () => {
  isRunningInExpoGo.mockReturnValue(true);
  const remove = jest.fn();
  Location.watchPositionAsync.mockResolvedValueOnce({ remove });
  const { result } = renderHook(() => useDepartementLocation());
  await act(async () => { await result.current.refreshTracking(); });
  expect(Location.watchPositionAsync).toHaveBeenCalledTimes(1);
  expect(Location.startLocationUpdatesAsync).not.toHaveBeenCalled();
  await saveNotificationSettings({ enabled: false });
  await act(async () => { await result.current.refreshTracking(); });
  expect(remove).toHaveBeenCalledTimes(1);
});

it('uses only a one-off position for an explicit lookup without tracking', async () => {
  await saveNotificationSettings({ enabled: false });
  const { result } = renderHook(() => useDepartementLocation());
  await act(async () => {
    await result.current.refreshTracking();
    await result.current.resolveCurrentDepartementCode({ passive: true });
    expect(Location.getCurrentPositionAsync).not.toHaveBeenCalled();
    expect(await result.current.resolveCurrentDepartementCode()).toBe('75');
  });
  expect(Location.watchPositionAsync).not.toHaveBeenCalled();
  expect(Location.startLocationUpdatesAsync).not.toHaveBeenCalled();
  expect(Location.getCurrentPositionAsync).toHaveBeenCalledTimes(1);
});
