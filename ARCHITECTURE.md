# Architecture

```text
Android / Expo app
  | HTTPS or trusted-LAN HTTP + optional x-api-key
  v
Node.js Pager Bridge (Termux / PC / Linux host)
  | SSH, fixed allowlisted read-only commands
  v
Hak5 WiFi Pineapple Pager

Offline Marathi Copilot: runs locally in the Android app as a small rule-based helper.
Evidence Center: JSON report export on Android.
```

The bridge is required because the mobile app does not directly implement SSH. It must run on a device that can reach both the Android phone and the Pager. Configure routing so the bridge host can reach the Pager at its actual address.
