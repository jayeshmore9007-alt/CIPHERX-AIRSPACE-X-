# CIPHERX AIRSPACE X

**Version:** 1.0.0 (starter build)  
**Platform:** Android app (Expo / React Native / TypeScript) + optional LAN bridge (Node.js)  
**Purpose:** Defensive network inventory, authorized device checks, Pager connectivity diagnostics, evidence reports, and a Marathi offline copilot.

## Safety and scope
This starter is intentionally defensive and read-only. It does not implement deauthentication, credential capture, handshake capture/cracking, Evil Portal, interception, exploit execution, or unauthorized remote access. Pager integration uses an optional SSH bridge and a strict allowlist of read-only diagnostic commands. Use only on equipment and networks you own or are explicitly authorized to assess.

## Project layout
- `apps/mobile/` — Android application.
- `services/pager-bridge/` — optional Node.js bridge that connects to the Pager over SSH from a trusted machine on the same LAN.
- `.github/workflows/android-apk.yml` — builds a preview APK with EAS when repository secrets are configured.
- `docs/` — setup, architecture, and security notes.

## 1. Requirements
- Node.js 20 LTS or newer
- npm
- Expo account for cloud APK builds (free account is sufficient within its current limits)
- Hak5 WiFi Pineapple Pager connected to the same LAN as the bridge host
- SSH access to the Pager for the bridge

## 2. Run the Android app
```bash
cd apps/mobile
npm install
npx expo start
```
Open the project in Expo Go for development. For a standalone APK, use the EAS workflow below.

## 3. Run the Pager bridge (Termux / Linux / macOS / Windows)
```bash
cd services/pager-bridge
cp .env.example .env
npm install
npm start
```
Edit `.env` and set `PAGER_HOST`, `PAGER_USER`, and `PAGER_PASSWORD` or `PAGER_KEY_PATH`.
Keep the bridge bound to your trusted LAN only. Do not expose it to the public internet.

The bridge defaults to `http://127.0.0.1:8787`. For Android to reach it, set the mobile app's API URL in Settings to the bridge host's LAN address, e.g. `http://192.168.1.20:8787`. The Pager itself may be reachable at `172.16.52.1`; that address belongs in the bridge's `PAGER_HOST` setting when the bridge host can route to it.

## 4. Build an APK
Install and configure EAS CLI:
```bash
npm install -g eas-cli
cd apps/mobile
eas login
eas build:configure
eas build --platform android --profile preview
```
The `preview` profile is configured to produce an installable APK.

## 5. GitHub Actions APK build (no Expo account needed)
1. Push this project to a GitHub repository (branch `main`). The build starts automatically.
2. Or open Actions -> **CIPHERX Android APK Build** -> Run workflow.
3. When it finishes (about 10-20 minutes), open the run and download the `CIPHERX-AIRSPACE-X-APK` artifact. It contains `app-release.apk`.
4. The APK is signed with the Expo debug key. It installs on any phone, but is not for Play Store upload.

## 6. Current integration status
This is a complete starter source project, not a prebuilt APK. The APK must be built with EAS or the supplied GitHub Actions workflow. The Pager bridge exposes health, connection test, and a small allowlist of read-only diagnostics. It does not assume undocumented Pager HTTP endpoints.

## 7. Security
- Change the bridge API key before use.
- Do not commit `.env`.
- Prefer SSH keys over passwords.
- Use a dedicated Pager account if supported by your firmware.
- Keep the bridge on a trusted local network.
- Reports can contain network identifiers; protect exported files.
