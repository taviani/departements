# Security

## Never commit

- Expo access tokens (`EXPO_TOKEN`)
- EAS project IDs (`EAS_PROJECT_ID`)
- App Store Connect app IDs (`ASC_APP_ID`)
- Apple Developer Team IDs (`APPLE_TEAM_ID`, `DEVELOPMENT_TEAM`)
- EAS/Expo account names or `owner` fields
- Apple ID passwords or App Store Connect API keys (`.p8`)
- Android keystores (`.jks`), certificates (`.p12`), provisioning profiles
- Google Play service account JSON
- Any `.env` file containing real credentials

## Where secrets belong

| Name | Storage |
|------|---------|
| `EXPO_TOKEN` | `.env.local` (local) · GitHub Actions secret (CI) |
| `EAS_PROJECT_ID` | `.env.local` (local) · GitHub Actions secret (CI) |
| `ASC_APP_ID` | `.env.local` (local) · GitHub Actions secret (CI) |
| `APPLE_TEAM_ID` | `.env.local` (local) · GitHub Actions secret (CI) |
| Apple signing | EAS servers (created during first interactive iOS build) |
| Android keystore | EAS servers |

Copy `.env.example` to `.env.local` and fill in values. CI must define the same names as repository secrets.

`scripts/with-private-eas.js` injects submit IDs into `eas.json` only while an EAS command runs, then restores the committed file.

## Safe to commit

- `.env.example` (variable names only, no values)
- GitHub workflow files referencing `${{ secrets.* }}`
- Bundle IDs (`com.departements.app`)

## Before committing

```bash
npm run check-secrets
git diff
```

## If a secret was committed

1. Revoke and rotate the credential immediately.
2. Remove it from git history if it reached GitHub.
3. Do not rely on deleting the file in a follow-up commit — the secret remains in history.

## CI

Every push and pull request runs `scripts/check-secrets.sh` via GitHub Actions.
