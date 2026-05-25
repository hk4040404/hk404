# ToolKit Pro — Implementation Status

## Status: ✅ v1.0 + v1.1 expansion shipped

Mobile-first iOS-style utility app. Expo SDK 54, Expo Router, offline-first.

## 24 tools across 5 categories

### Measure (7)
Level (1D/2D bubble) · AR Distance · Protractor · Plumb Bob · On-screen Ruler · Pedometer

### Sense (6)
Compass · GPS Speedometer (with map snapshot) · Altimeter+Barometer · Metal Detector · Sound Meter (dB SPL) · Vibration/Seismometer

### Time & Count (3)
Stopwatch+Multi-Timer · Counter/Tally · Heart-rate (camera PPG)

### Utility (7)
Unit Converter (13 categories incl. Currency) · Flashlight (On/SOS/Strobe/Screen) · Magnifier · Mirror · QR Scanner · **Color Picker (wheel + camera)** · **Lux Meter**

### Pro (2)
**Bike Tilt (lean analyser)** · **Slope (gradient %)**

## Cross-cutting
- 4-tab navigation (Tools · History · Calibrate · Settings) + Donate page
- **Graphite Glass** adaptive theme (pure black + system yellow / `#F2F2F7` + system blue)
- Offline history with local UUIDs via `@/src/utils/storage` + CSV export
- Haptics + sound (toggleable), per-sensor calibration persistence
- GPS map snapshots as offline vector polyline
- Donation page UI with "coming soon" stub

## Dev-build-only (Expo Go limitations)
- True ARKit precision for AR Distance
- iOS Home/Lock Screen Widgets
- Real frame-processed camera PPG heart-rate
- Real frame luminance for Lux Meter
- Background audio for timers

## No backend dependencies
Pure on-device. No login. No data leaves the device.
