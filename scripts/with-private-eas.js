#!/usr/bin/env node
/**
 * Load private IDs from .env / GitHub Actions, inject them into eas.json
 * only for the duration of an EAS command, then restore the committed file.
 */
const { spawnSync } = require('child_process');
const fs = require('fs');
const path = require('path');
const { loadEnv } = require('./load-env');

loadEnv();

const root = path.join(__dirname, '..');
const easPath = path.join(root, 'eas.json');
const args = process.argv.slice(2);

if (args.length === 0) {
  console.error('Usage: node scripts/with-private-eas.js <eas-command>...');
  process.exit(1);
}

const needsSubmit = args.includes('submit') || args.includes('--auto-submit');
const platformFlag = args.indexOf('--platform');
const platform = platformFlag >= 0 ? args[platformFlag + 1] : '';
const needsIosSubmit = needsSubmit && platform !== 'android';
const original = fs.readFileSync(easPath);

function restore() {
  fs.writeFileSync(easPath, original);
}

if (needsIosSubmit) {
  const ascAppId = process.env.ASC_APP_ID;
  if (!ascAppId) {
    console.error('ASC_APP_ID is required for iOS submit (set in .env.local or GitHub Actions secrets).');
    process.exit(1);
  }
  const eas = JSON.parse(original.toString('utf8'));
  eas.submit = eas.submit || {};
  eas.submit.production = eas.submit.production || {};
  eas.submit.production.ios = {
    ...(eas.submit.production.ios || {}),
    ascAppId,
  };
  if (process.env.APPLE_TEAM_ID) {
    eas.submit.production.ios.appleTeamId = process.env.APPLE_TEAM_ID;
  }
  fs.writeFileSync(easPath, `${JSON.stringify(eas, null, 2)}\n`);
}

if (!process.env.EAS_PROJECT_ID) {
  console.error('EAS_PROJECT_ID is required (set in .env.local or GitHub Actions secrets).');
  restore();
  process.exit(1);
}

const result = spawnSync(args[0], args.slice(1), {
  stdio: 'inherit',
  env: process.env,
});

restore();
process.exit(result.status ?? 1);
