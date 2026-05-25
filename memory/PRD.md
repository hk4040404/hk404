# ToolKit Pro — Implementation Status

## Status: ✅ MVP shipped

Mobile-first iOS-style utility app. Expo SDK 54, Expo Router, fully offline-first.

## What's built

### 20 tools across 4 categories
- **Measure** (7): Level (1D/2D bubble), AR Distance, Protractor, Plumb Bob, On-screen Ruler, Pedometer, *(compass moved to Sense)*
- **Sense** (6): Compass, GPS Speedometer, Altimeter+Barometer, Metal Detector, Sound Meter (dB SPL), Vibration/Seismometer
- **Time & Count** (3): Stopwatch, Counter/Tally, Heart-rate
- **Utility** (4): Unit Converter (13 categories incl. Currency), Flashlight (On/SOS/Strobe/Screen), Magnifier, Mirror, QR Scanner

### 4 main tabs
- **Tools** — categorized 2-column grid with live search
- **History** — unified measurement list with star/delete/CSV export
- **Calibrate** — 5 sensors with status pills (Compass/Level/Sound/Barometer/Metal)
- **Settings** — theme (Auto/Light/Dark), units, haptics, sound, donate

### Cross-cutting
- **Graphite Glass** adaptive theme — pure black + system yellow accents (dark) / `#F2F2F7` + system blue (light)
- **Offline history** — all measurements saved locally via `@/src/utils/storage` with UUID v4
- **Haptics** via `expo-haptics` everywhere (toggleable)
- **GPS map snapshots** — offline vector polyline on graphite canvas
- **CSV export** via `expo-file-system` + `expo-sharing`
- **Donation page** — 4 tier cards with "coming soon" stub (Stripe wiring deferred)
- **Calibration values** persisted per sensor

## Stack
Expo SDK 54 · Expo Router · expo-sensors · expo-location · expo-camera · expo-audio · expo-haptics · react-native-svg · @react-native-community/slider · expo-sharing/file-system · FastAPI backend (minimal, health only)

## Dev-build-only features (Expo Go limitations noted)
- True ARKit for AR Distance — currently shows manual 2-point picker with disclaimer
- iOS Home/Lock Screen Widgets — planned, needs dev build
- Real PPG heart-rate analysis — currently demo random BPM
- Background audio for timers on lock

## No backend dependencies
Pure on-device. No login. No data leaves the device.

## Test credentials
None — no auth in MVP.
