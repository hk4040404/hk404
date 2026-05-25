# ToolKit Pro — iOS-Style Mobile Tools Collection
### Final Product Requirements Document (Planning Locked ✅)

> Status: **Plan locked — awaiting user "go" to start design + build.**
> Platform: iOS-first (Expo SDK 54, React Native), Android-compatible.
> Theme: **Graphite Glass** (adaptive light/dark).

---

## 1. Vision

A single, beautifully-crafted utility app that replaces 20+ single-purpose tool apps. Every tool feels like a first-party Apple utility — no clutter, no ads, no forced upsells. Sensor-accurate, offline-first, with optional donation support.

**Tagline:** *"Every tool, one tap away."*

---

## 2. Tool Catalogue — Expanded MVP (20 tools)

Organized into 4 home-screen categories.

### 🧭 MEASURE
| Tool | Key features |
|---|---|
| **Compass** | True + magnetic north, declination, lat/lng/altitude, figure-8 calibration, tap-to-lock bearing, haptic tick every 15°, history |
| **Level (Spirit)** | 1D bubble + 2D crosshair, ±degree readout, "Zero" calibration, haptic + tone at perfect level, color states (red/amber/green) |
| **AR Distance / Ruler** | Camera-based AR measure, two-point + multi-point polyline, area, units toggle (cm/m/in/ft), snapshot annotations *(full ARKit = dev build)* |
| **Protractor** | Camera overlay + touch mode, 0–360° dial, reference angles overlay, save with photo |
| **Plumb Bob** | Vertical alignment with swinging weight animation, pitch/roll |
| **On-screen Ruler** | Calibrated against credit card / known reference |
| **Tape Measure (Pedometer)** | Distance walked, step count, calorie estimate |

### 📡 SENSE
| Tool | Key features |
|---|---|
| **GPS Speedometer** | Live speed (km/h, mph, knots), heading, altitude, accuracy, trip recorder with **map snapshot** |
| **Altimeter + Barometer** | Pressure (hPa), calibrated altitude, weather trend (rising/falling), 1h/6h/24h rolling chart |
| **Metal Detector** | Magnetometer μT readout, live needle + audio beep proportional to field, baseline zero |
| **Sound Meter (dB SPL)** | Live decibels, min/max/avg, waveform + 30s chart, noise classification labels, calibration offset |
| **Vibration / Seismometer** | 3-axis accelerometer plot, peak g-force, basic FFT frequency, threshold alert |
| **Heart-rate (Camera PPG)** | Index-finger-on-camera with torch, BPM + waveform, 30s reading |

### ⏱ TIME & COUNT
| Tool | Key features |
|---|---|
| **Stopwatch + Multi-Timer** | Lap times, up to 5 named parallel timers, Tabata/interval mode, fullscreen big-readout |
| **Counter / Tally** | Multi-counter, haptic on tap, +/- buttons, name labels |
| **Unit Converter** | 13 categories: Length, Area, Volume, Weight, Temperature, Speed, Time, Data, Pressure, Energy, Angle, Power, **Currency** (cached + online refresh) |

### 🔦 UTILITY
| Tool | Key features |
|---|---|
| **Flashlight** | Torch, brightness slider, SOS, strobe BPM, white-screen fallback |
| **Magnifier** | Camera zoom 1×–10×, freeze frame, brightness/contrast/invert, torch toggle |
| **Mirror** | Front camera, ring-light halo, pinch zoom, flip |
| **QR / Barcode Scanner** | Multi-format, history, "open URL / save / share" actions |

> **Total MVP: 20 tools.** Designed to fill the home grid beautifully (10 rows × 2 columns).

### Future additions (v1.1+)
Bike-tilt analyser • Slope calculator • Color picker (camera) • Bubble inclinometer • Wind speed (mic-based) • Light meter (lux estimate)

---

## 3. Visual Theme — **"Graphite Glass"** ✅ Locked

Hybrid of iOS 17 Compass (dark, mechanical) and Measure (minimal, instrument-grade).

### Color tokens
| Token | Dark | Light |
|---|---|---|
| `bg.base` | `#000000` w/ subtle `#0A0A0C` radial vignette | `#F2F2F7` |
| `bg.card` | `#15151A` | `#FFFFFF` |
| `border.hairline` | `#2A2A30` (1px) | `rgba(0,0,0,0.08)` |
| `text.primary` | `#FFFFFF` | `#000000` |
| `text.secondary` | `#8E8E93` | `#6C6C70` |
| `accent.primary` | `#FFCC00` (sys yellow) | `#007AFF` (sys blue) |
| `accent.success` | `#30D158` | `#34C759` |
| `accent.warning` | `#FF9F0A` | `#FF9500` |
| `accent.danger` | `#FF453A` | `#FF3B30` |

### Typography
- SF Pro Display family (system fallback: `SpaceMono` for monospace numerics)
- Instrument readouts: **monospaced tabular**, 64pt, kerning-tight
- Section headers: 28pt semibold, `-0.4` letter-spacing
- Body: 16pt regular

### Motion
- All transitions via `react-native-reanimated` worklets
- Needles use spring physics (`damping: 14, stiffness: 120`)
- Haptic-synced micro-bounces on lock/zero events
- Page transitions: shared-element where possible (tool icon → screen header)

### Home screen
- Vertical scroll with **4 category sections** (Measure, Sense, Time, Utility)
- 2-column grid of tool cards (120×120pt)
- Each card: large SF icon, label, **live mini-preview** where cheap (compass bearing, current dB, temperature)
- Top bar: search input + theme toggle
- Bottom tab bar: 4 tabs

---

## 4. Advanced Features (Cross-Cutting)

### 4.1 Calibration Center
- Settings → Calibrate, plus inline shortcuts in each tool
- Per-sensor flows with animated guides:
  - Compass → figure-8 motion prompt
  - Level → "place on flat surface → tap Zero"
  - Sound meter → reference-device offset slider
  - Barometer → enter local sea-level pressure OR auto-sync from GPS
  - Metal detector → ambient zero
  - Heart-rate → "place finger firmly over rear lens"
- Calibration values persisted locally per tool

### 4.2 Measurements History (offline-first)
- Every tool saves measurement with local UUID v4
- Fields: tool type, value, unit, ISO timestamp, optional GPS coords, photo (base64), note
- Storage: `@/src/utils/storage` (already shipped)
  - Keys: `history:compass`, `history:level`, `history:gps`, etc.
- Unified **History tab**: filter by tool, search note, sort, star
- Bulk actions: delete, star, export selected

### 4.3 Export
- Single → iOS Share Sheet via `expo-sharing` (text + PNG)
- Bulk → CSV via `expo-file-system` + share
- Photo annotations → PNG via `react-native-view-shot`

### 4.4 GPS Map Snapshots ✅
- Each completed trip auto-renders a route polyline on a **static map snapshot**
- Implementation: `react-native-maps` snapshot API (`takeSnapshot`) when online
- Cached as base64 PNG in trip history record
- Offline fallback: vector polyline drawn over a graphite-tinted plain canvas with coordinate grid
- Snapshot stored locally; never uploaded

### 4.5 Haptics & Sound
- `expo-haptics` everywhere — light on UI, medium on lock, success on calibration done
- Optional UI sounds via `expo-audio` (toggle in Settings)
- Level "ding" at perfect zero, compass "tick" at cardinal crossings
- Metal detector audio beep frequency proportional to field strength

### 4.6 Widgets (deferred to dev build)
- iOS Home & Lock Screen via Expo's WidgetKit workflow
- Planned: Compass mini, Quick-launch favorites grid, Last measurement
- Code structure planned now; widget extension built post-MVP

### 4.7 Donation Page — **Plan Now, Wire Later** 🟡
- Full UI built: Settings → "Support development"
- Tier cards: ☕ $3 · 🍕 $5 · ❤️ $10 · 🎁 Custom
- **Status in MVP**: button shows graceful "Donations coming soon — thank you for your support!" toast
- When user provides Stripe (or PayPal/Razorpay) keys later, we call `integration_playbook_expert_v2` and wire Checkout in a small follow-up
- Post-donation: thank-you screen + local "Donor" badge — also stubbed for now

### 4.8 Settings
- Theme override (Auto / Light / Dark)
- Default units (Metric / Imperial)
- Haptics on/off, Sound on/off
- Reset calibration (per tool or all)
- Export all data (single ZIP via share sheet)
- About · Donate · Privacy · Open-source licenses

---

## 5. Online Connectivity

App is **100% offline-first**. Online used only for:

| Feature | Online behavior | Offline fallback |
|---|---|---|
| Currency rates | Auto-refresh on app open if online; cache 24h | Cached last-known rates with "updated X ago" |
| GPS map snapshot | Fetch map tile snapshot | Vector route on plain graphite canvas |
| Reverse-geocode trip start/end | Show city name | Show raw lat/lng |
| Donations (later) | Required when wired | Hidden button |

---

## 6. Tech Stack

| Layer | Choice |
|---|---|
| Framework | Expo SDK 54 + Expo Router |
| State | React Context + hooks (no Redux) |
| Storage | `@/src/utils/storage` |
| Sensors | `expo-sensors` (accel, gyro, magnetometer, barometer, pedometer) |
| Location | `expo-location` |
| Camera | `expo-camera` |
| Audio | `expo-audio` |
| Haptics | `expo-haptics` |
| Sharing | `expo-sharing`, `expo-file-system` |
| Maps | `react-native-maps` (snapshot API) |
| QR | `expo-camera` BarCodeScanner |
| View capture | `react-native-view-shot` |
| Animation | `react-native-reanimated` |
| Charts | `react-native-svg` (custom, lean) |
| Currency rates | `exchangerate.host` free API (cached) |
| Backend | FastAPI (minimal — health + future sync) |
| DB | MongoDB (dormant until donations / sync) |

---

## 7. Information Architecture

```
Root Tab Bar:
├── 🏠 Tools          → categorized grid, search
├── 📊 History        → unified measurements, filters, export
├── 🎯 Calibrate      → per-sensor flows
└── ⚙️ Settings       → theme, units, haptics, donate, about

Stack routes (push from Tools tab):
  /tools/compass         /tools/level             /tools/distance
  /tools/protractor      /tools/plumb             /tools/screen-ruler
  /tools/pedometer       /tools/gps               /tools/altimeter
  /tools/metal-detector  /tools/sound-meter       /tools/vibration
  /tools/heart-rate      /tools/stopwatch         /tools/counter
  /tools/converter       /tools/flashlight        /tools/magnifier
  /tools/mirror          /tools/qr

  /history/[id]
  /donate                /donate/success
  /calibrate/[sensor]
```

---

## 8. Performance & Optimization

- Lazy-load tool screens (Expo Router code-splitting)
- Throttle sensor subscriptions: 60 Hz UI, 30 Hz charts, 10 Hz logs
- Memoize all needle/bubble components (`React.memo` + `useDerivedValue`)
- Reanimated **worklets** for all sensor→UI transforms (zero JS-thread blocking)
- SVG icons only on home screen (no raster images → smaller bundle)
- AsyncStorage writes debounced 500ms
- Sensor cleanup on `useFocusEffect` blur
- **Targets**: cold start < 1.2s · tool screen transition < 150ms · 60fps sustained on all sensor screens

---

## 9. Roadmap

### MVP (v1.0) — what we build first
- All 20 tools above
- Graphite Glass adaptive theme
- Calibration center
- Offline history + CSV/PNG export
- GPS map snapshots
- Haptics + sound
- Donation page UI (button stubbed)
- Settings

### v1.1
- Wire donations (after user provides payment keys)
- Real ARKit (dev build)
- iOS Widgets (dev build)
- Background audio for timers
- Trip recorder export to GPX

### v1.2
- Optional cloud sync (Emergent Google Auth)
- Apple Watch companion
- Localization (ES, FR, DE, JA)

---

## 10. Permissions (declared in `app.json`)

| Permission | Used by | iOS usage string |
|---|---|---|
| Camera | AR Distance, Magnifier, Mirror, QR, Heart-rate, Protractor | "Measure distances and scan codes with your camera" |
| Microphone | Sound Meter | "Measure ambient noise levels" |
| Location (when in use) | Compass, GPS, Altimeter | "Show direction, speed, and altitude" |
| Motion & Fitness | Pedometer | "Count your steps and walked distance" |

All permissions requested **contextually** with pre-prompt explanation, per `<handle_permissions_contract>`.

---

## 11. Risks / Notes

1. **AR Distance + Widgets + background audio** need a dev build (not Expo Go). Plan now, build later via Emergent publish.
2. **react-native-maps** in Expo Go shows a placeholder on iOS — works fully in dev build. Offline fallback canvas covers this gap during preview.
3. **Donations**: UI built, payment wiring deferred until user provides Stripe/PayPal/Razorpay keys.
4. **Currency converter** uses free public API; cached for 24h offline.

---

## 12. Locked Decisions ✅

- ✅ Theme: **Graphite Glass** adaptive
- ✅ Tool count: **20 tools** in MVP
- ✅ Currency converter: **included** with offline cache
- ✅ GPS map snapshots: **included** (with offline fallback)
- 🟡 Donations: **UI only** for now (wire later when keys provided)
- ✅ No login / no account required in MVP — all data local

---

## 13. Next Steps (when user says "build")

1. `design_agent_full_stack` → lock visual guidelines for Graphite Glass + 20 tool screens
2. Implement frontend (Expo Router routes + tool screens + storage)
3. Implement backend (minimal — health check + structure for future)
4. `testing_agent_v3_expo` → end-to-end validation
5. `finish` with summary + next-action items
