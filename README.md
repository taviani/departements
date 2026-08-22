# Départements

A React Native (Expo) app to explore the 96 metropolitan French départements — interactive map, search, geolocation, and visit tracking.

## Features

- **Interactive SVG map** — tap-to-select; tap the detail strip to zoom on a département
- **Prefecture** — city dot on overview; readable label when zoomed
- **Search & random** — swipe right for search overlay; **swipe left** for a random département
- **Detail strip** — name, number, and region for the selected département
- **Geolocation** — current département on the map and in search; swipe down to focus on where you are
- **Match celebration** — splash + sound when you discover a département (hasard, search, or GPS)
- **Notifications** — optional alerts when you enter a new département (background location required)
- **Mon parcours** — visit history with **X / 96** progress, map tints, and session log (GPS only, opt-in)
- **Animated splash** — logo reveal on launch

The list and map cover metropolitan France (96 départements, including Corsica 2A/2B as one progress slot).

Visit history rules: GPS-confirmed sessions only (not tap/search/random), Corse 2A+2B = 1/96, open session counts immediately in progress, validated passages require ≥ 2 min. See [docs/visit-history-spec.md](docs/visit-history-spec.md).

## Design principles

- **Expo Go first** — `npm start` + QR code is the default dev flow. No Xcode or custom dev client required for day-to-day work.
- **Expo Go–compatible stack** — SDK 54 (`react-native-svg`, Reanimated for detail-strip zoom).
- **Small and simple** — one map asset, minimal dependencies, smallest correct change.

## Requirements

- Node.js 20+
- npm
- **[Expo Go](https://apps.apple.com/app/expo-go/id982107779)** on your phone (**SDK 54** from the App Store) — or press **`i`** for the iOS simulator

> Expo Go on the App Store is still on SDK 54. For SDK 55+ dev or TestFlight Expo Go, see [DEPLOY-IPHONE.md](DEPLOY-IPHONE.md).

## Setup

```bash
git clone https://github.com/taviani/departements.git
cd departements
npm install
```

Map geometry is shipped as compressed SVG data. To regenerate it from GeoJSON:

```bash
npm run build:map-data
```

## Development

**→ [Run on your iPhone](DEPLOY-IPHONE.md)** — Expo Go, one command + QR code.

```bash
npm start
```

- **iPhone:** scan the QR code → opens in **Expo Go**
- **Simulator:** press **`i`**

Edit and save → hot reload. Press **`r`** in the terminal to reload.

### Optional: custom dev client

For native builds on device without Expo Go: [DEPLOY-DEV-CLIENT.md](DEPLOY-DEV-CLIENT.md) (`npm run dev:client`, `npm run ios`).

## Testing

```bash
npm test
npm run test:watch
```

`npm test` runs the **Expo Go policy check** first (`check:expo-go`) — scripts, dependencies, map patterns, and docs must stay Expo Go–compatible.

Tests run on every push and pull request to `main` via [GitHub Actions](.github/workflows/ci.yml).

## Production builds

Store builds use [EAS](https://docs.expo.dev/build/introduction/):

```bash
npm run build:ios
npm run build:android
npm run build:all
```

### GitHub Actions

| Workflow | Trigger | Action |
|----------|---------|--------|
| [ci.yml](.github/workflows/ci.yml) | Push / PR on `main` | Tests + Expo Go policy + secret scan |
| [mobile.yml](.github/workflows/mobile.yml) | **Manual only** (`Actions → Mobile → Run workflow`) | EAS iOS/Android build, optional TestFlight / Play Internal submit |

Merges to `main` do **not** start an EAS build (saves free-plan quota). Local daily work stays `npm start` → Expo Go.

**Run a store build**

1. GitHub → **Actions** → **Mobile** → **Run workflow**
2. Check **iOS** to build and submit to TestFlight
3. Check **Android** to build and submit to Play Internal
4. Leave both unchecked for an iOS **build only** (no submit)
5. Open the job for the EAS dashboard link. Apple/Play processing usually takes 10–15 minutes after submit.

#### Required secrets

Add these in the repo settings under **Settings → Secrets and variables → Actions**. Locally, copy `.env.example` to `.env.local`.

| Name | Description |
|------|-------------|
| `EXPO_TOKEN` | [Expo access token](https://expo.dev/accounts/[account]/settings/access-tokens) |
| `EAS_PROJECT_ID` | EAS project UUID (project settings on expo.dev) |
| `ASC_APP_ID` | App Store Connect Apple ID (numeric) — required for TestFlight submit |
| `APPLE_TEAM_ID` | Apple Developer Team ID |

Do not put these values in `app.json`, `eas.json`, or Xcode project files. Play / signing credentials live on EAS, not in git.

#### iOS credentials (one-time setup)

CI is non-interactive. Before the first **production** iOS build from GitHub Actions, run one interactive build locally so EAS can store App Store credentials:

```bash
npx eas login
npm run build:ios
```

Sign in with your Apple Developer account when prompted. After that, the **Mobile** workflow can build iOS and (if the **iOS** checkbox is checked) upload to TestFlight.

#### Android / Play (new app)

Package name: `com.departements.app` (`app.json` + `applicationId`).

1. Play Console → **Create app** with that package.
2. Create a Google Cloud service account JSON, invite it in Play Console (Release → Setup → API access).
3. Link the key to EAS (not git):

   ```bash
   npx eas-cli@latest credentials -p android
   ```

4. Then **Actions → Mobile → Run workflow** and check **Android** (Play Internal). Use `npm run build:android` locally first if you want a build without submit.

## Security

Secrets must never be committed. See [SECURITY.md](SECURITY.md).

- **Gitignored:** `.env`, `.env.local`, `*.p8`, `*.jks`, keystores, service account JSON
- **GitHub Actions:** `EXPO_TOKEN`, `EAS_PROJECT_ID`, `ASC_APP_ID`, `APPLE_TEAM_ID` (via `${{ secrets.* }}`)
- **Signing:** iOS/Android credentials live on EAS, not in the repository

Before committing:

```bash
npm run check-secrets
```

Every push/PR runs the same scan in CI.

## Project structure

```
departements/
├── App.js                      # Composition root
├── hooks/                      # Map explorer, geolocation, visit history
├── components/
│   ├── FranceMap.js            # SVG map, detail-strip zoom, visit tints
│   ├── VisitJourneyScreen.js   # Mon parcours (progress, consent, sessions)
│   └── ...
├── utils/
│   ├── visitHistory/           # Sessions, stats, GPS engine
│   └── ...                     # Map math, geofence, notifications
├── data/
│   ├── departements.js         # List of 96 metropolitan départements
│   ├── prefectures.json        # Prefecture coordinates (source)
│   └── departements-map.compressed.js  # Gzip-compressed SVG overview
├── docs/
│   └── visit-history-spec.md   # Visit history product spec (P1)
├── scripts/
│   ├── build-map-data.js       # GeoJSON → compressed overview map
│   └── ensure-map-data.js      # Auto-build map data if missing
├── __tests__/
└── .github/workflows/
```

See also: [DEPLOY-IPHONE.md](DEPLOY-IPHONE.md) · [DEPLOY-DEV-CLIENT.md](DEPLOY-DEV-CLIENT.md) · [SECURITY.md](SECURITY.md)

## Map data

The app ships a single gzip-compressed SVG overview (96 départements, ~340 KB in the bundle). Detail-strip zoom animates the camera over this path — no second geometry tier.

| File | Purpose |
|------|---------|
| `departements-map.compressed.js` | Overview paths + centroids + prefecture coords |

Raw `departements.geojson` is gitignored; run `npm run build:map-data` to fetch and rebuild.

## Technologies

- **Expo 54** + **React Native 0.81**
- **react-native-svg** — vector map
- **react-native-reanimated** — detail-strip zoom
- **expo-location** / **expo-notifications** / **expo-av** — geofence, alerts, match sound
- **Jest** + **Testing Library** — unit and component tests

## License

MIT
