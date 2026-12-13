import { Platform } from 'react-native';
import * as Notifications from 'expo-notifications';
import { isRunningInExpoGo } from 'expo';
import {
  DEPARTEMENT_CHANGE_CHANNEL_ID,
  DEPARTEMENT_MATCH_SOUND,
} from '../constants/notificationConfig';
import { getDepartementByCode } from '../data/departementCatalog';
import { getDepartementChangeNotificationLines } from './departementCopy';
import { playDepartementMatchSoundIfNeeded } from './playDepartementMatchSound';
import { triggerDepartementMatchVibration } from './departementMatchVibration';

export const notifyDepartementChange = async (
  departementCode,
  { preview = false, previousCode = null } = {}
) => {
  const departement = getDepartementByCode(departementCode);
  const previous = previousCode && getDepartementByCode(previousCode);
  if (!departement && !previous) {
    return;
  }

  const lines = departement && getDepartementChangeNotificationLines(departement);
  const exit = previous && `Vous quittez le ${previous.number} · ${previous.name}`;
  const notificationSound =
    isRunningInExpoGo() || preview ? 'default' : DEPARTEMENT_MATCH_SOUND;

  triggerDepartementMatchVibration();

  await Notifications.scheduleNotificationAsync({
    content: {
      title: lines ? lines.title : exit,
      body: lines ? (exit || lines.subtitle) : 'Vous sortez de la zone couverte par la carte.',
      ...(Platform.OS === 'ios'
        ? {
            interruptionLevel: 'timeSensitive',
          }
        : {
            vibrate: [0, 120, 80, 120],
          }),
      sound: notificationSound,
    },
    trigger: Platform.OS === 'android' ? { channelId: DEPARTEMENT_CHANGE_CHANNEL_ID } : null,
  });

  try {
    await playDepartementMatchSoundIfNeeded();
  } catch (error) {
    console.warn('Departement match sound playback failed:', error);
  }
};
