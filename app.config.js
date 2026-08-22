/**
 * Bare workflow: ios/ and android/ are the source of truth for native config.
 * app.json holds the full Expo manifest; this file forwards only JS/tooling fields
 * so expo-doctor does not flag unsynced native properties.
 *
 * EAS project ID comes from EAS_PROJECT_ID (.env.local or GitHub Actions secrets).
 */
const { loadEnv } = require('./scripts/load-env');

loadEnv();

const NATIVE_MANAGED_KEYS = [
  'ios',
  'android',
  'plugins',
  'icon',
  'scheme',
  'userInterfaceStyle',
  'splash',
  'orientation',
  'backgroundColor',
  'primaryColor',
  'notification',
  'androidStatusBar',
  'androidNavigationBar',
  'locales',
];

module.exports = ({ config }) => {
  const result = { ...config };
  for (const key of NATIVE_MANAGED_KEYS) {
    delete result[key];
  }
  const projectId = process.env.EAS_PROJECT_ID;
  result.extra = {
    ...(result.extra || {}),
    eas: {
      ...(result.extra?.eas || {}),
      ...(projectId ? { projectId } : {}),
    },
  };
  return result;
};
