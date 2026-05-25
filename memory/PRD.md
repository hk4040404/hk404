# ToolKit Pro — iOS-Style Mobile Tools Collection
### Product Requirements Document (Planning Phase)

> Status: **Planning only — no implementation yet.**
> Platform: iOS-first (Expo SDK 54, React Native), Android-compatible.
> Theme target: Apple's native *Measure*, *Compass*, and *Level* apps — clean, monochrome, sensor-driven UI with crisp typography and tactile feedback.

---

## 1. Vision

A single, beautifully-crafted utility app that replaces 15+ single-purpose tool apps. Every tool feels like a first-party Apple utility — no clutter, no ads, no upsells. Sensor-accurate, offline-first, with optional donation support.

**Tagline:** *"Every tool, one tap away."*

---

## 2. Tool Catalogue & Feature Spec

Each tool is a standalone screen with its own iconography, calibration flow, history, and share/export hooks.

### 2.1 Compass
- True North + Magnetic North toggle (uses `expo-location` heading + declination)
- Live bearing readout in degrees + cardinal (N, NE, NNE...)
- Coordinates (lat/lng), altitude, accuracy radius
- **Calibration screen**: figure-8 motion prompt animation
- Tap-to-lock bearing → shows deviation arc
- Background image: full-screen radial dial, monochrome, subtle bevel
- Haptic tick every 15° rotation
- History: save bearing snapshots with timestamp + location label

### 2.2 Level (Spirit Level)
- **1D mode**: long bubble for surfaces, ±degree readout
- **2D mode**: floating bubble for tabletops with crosshair
- Auto-rotate based on device orientation
- "Zero" button to calibrate against current surface
- Haptic pop when within ±0.2° of level
- Soft tone (optional) at perfect level
- Color states: red (>3°), amber (1–3°), green (<1°)

### 2.3 AR Distance / Ruler
- **Camera-based AR measure** using `expo-camera` + manual point placement (full ARKit requires dev build — noted)
- Two-point line measure with anchor pins
- Multi-point polyline + total perimeter
- Rectangle auto-detect for area
- Unit toggle: cm / m / inch / ft
- Save snapshot with overlay annotations to history
- ⚠️ *Requires dev build for ARKit — Expo Go shows fallback "manual mode"*

### 2.4 Protractor
- Two modes: **Camera overlay** (measure real-world angles) and **Touch mode** (place 3 fingers)
- 0–360° dial with degree + radian
- Lock angle → save to history with optional photo
- Reference angles overlay (30°, 45°, 60°, 90°)

### 2.5 Plumb Bob
- Vertical alignment tool using accelerometer
- Hanging weight animation, swings physically based on tilt
- Pitch/roll readout
- Auto-pair with Level for full surface diagnosis

### 2.6 Flashlight
- Torch toggle (`expo-camera` torch API)
- Brightness slider (where supported)
- SOS mode (Morse pattern)
- Strobe with BPM slider (1–20 Hz)
- Screen-light fallback (white screen, full brightness)

### 2.7 Decibel / Sound Meter
- Live dB SPL via `expo-audio` recorder input
- Min / max / average over session
- Calibration offset (slider ±10 dB vs. reference device)
- Waveform + 30s rolling chart
- Noise classification labels (Quiet office, Conversation, Traffic, etc.)
- ⚠️ *Requires microphone permission — contextual pre-prompt*

### 2.8 Stopwatch & Timer
- Stopwatch with lap times (CSV export)
- Multi-timer (run up to 5 named timers in parallel)
- Interval / Tabata mode (work/rest cycles)
- Big-readout fullscreen mode
- Background audio cue + haptic on completion (dev build only for true background)

### 2.9 Unit Converter
- Categories: Length, Area, Volume, Weight, Temperature, Speed, Time, Data, Pressure, Energy, Angle, Currency*
- Bi-directional live input
- Recents + pinned favorites
- *Currency uses cached rates; refresh requires online* — see §5

### 2.10 Magnifier
- Live camera zoom 1x–10x via `expo-camera`
- Tap-to-freeze frame
- Brightness / contrast / invert filters
- Built-in torch toggle
- Save zoomed snapshot to history

### 2.11 Mirror
- Front camera full-screen
- Soft ring-light overlay (adjustable white screen halo)
- Pinch zoom, flip horizontal

### 2.12 GPS / Speedometer
- Live speed (km/h, mph, knots)
- Compass-linked heading
- Altitude, accuracy, satellite count*
- Trip recorder: distance, max speed, avg speed, duration
- Tracks saved to local history with map snapshot (static OSM tile cache)

### 2.13 Altimeter & Barometer
- Pressure via `expo-sensors` Barometer
- Calibrated altitude (set sea-level pressure manually or auto from last GPS fix)
- Weather trend: rising/falling pressure indicator
- 1h / 6h / 24h rolling chart

### 2.14 Metal Detector
- Magnetometer-based μT readout
- Live needle + audio beep frequency proportional to field strength
- Baseline calibration ("zero" to ambient)
- Visual heatmap circle pulsing on spikes

### 2.15 Vibration / Seismometer
- 3-axis accelerometer plot
- Peak g-force, frequency analysis (basic FFT)
- Earthquake-style waveform chart
- Threshold alert with haptic

### 2.16 Recommended Additions (beyond your asks)
| Tool | Why it fits |
|------|-------------|
| **Bubble + Slope Calculator** | Pairs with Level for construction use |
| **Counter / Tally** | Universal utility, haptic on tap |
| **QR / Barcode Scanner** | Expected in any "tools" app |
| **Ruler (on-screen)** | Calibrated to known object size |
| **Heart-rate (camera PPG)** | Uses torch + camera, "wow" demo |
| **Tape Measure** | Distance walked via pedometer |
| **Spirit Bubble for Bikes** | Tilt analyser for cyclists |

> **Recommendation**: ship MVP with 12 core tools (Compass, Level, AR Distance, Protractor, Flashlight, Sound Meter, Stopwatch, Unit Converter, Magnifier, GPS, Altimeter, Metal Detector) + Counter + QR. Defer Vibration, Mirror, Plumb Bob, Heart-rate to v1.1.

---

## 3. Visual Theme — Proposed (please confirm)

### Concept: **"Graphite Glass"**
A blend of iOS 17 Compass (dark, mechanical) and iOS Measure (minimal, instrument-grade).

- **Mode**: Adaptive — auto switches with system light/dark
- **Dark (primary)**:
  - Background: pure `#000000` with subtle radial `#0A0A0C` vignette
  - Cards: `#15151A` with 1px `#2A2A30` hairline
  - Accents: SF-style **system yellow `#FFCC00`** for active state, **system green `#30D158`** for "locked / level", **system red `#FF453A`** for warnings
  - Text: `#FFFFFF` primary, `#8E8E93` secondary
- **Light**:
  - Background: `#F2F2F7` (iOS systemGroupedBackground)
  - Cards: pure white with shadow `0 1px 2px rgba(0,0,0,0.06)`
  - Accents: system blue `#007AFF`
- **Typography**: SF Pro Display (Expo's `SpaceMono` fallback) — instrument-readouts use **monospaced tabular figures** (large 64pt for live values)
- **Iconography**: `@expo/vector-icons` SF Symbols set + custom dial SVGs
- **Motion**: 60fps `react-native-reanimated` everywhere — needle spring physics, bubble float, haptic-synced bounces
- **Home screen layout**: vertical scroll, large category headers ("Measure", "Sense", "Time", "Utility"), 2-column tool cards with live mini-preview where possible (e.g. compass card shows current bearing)

> If you'd like a different feel (e.g., neumorphic / brushed metal / strict Measure-app monochrome only), say the word and I'll pivot before we lock the design agent brief.

---

## 4. Advanced Features (Cross-Cutting)

### 4.1 Calibration Center
- Dedicated screen accessible from Settings + inline in each tool
- Per-sensor flows:
  - Compass → figure-8 animation
  - Level → "place on known flat surface → tap Zero"
  - Sound meter → reference-device offset
  - Barometer → enter local sea-level pressure or sync GPS altitude
  - Metal detector → ambient zero
- Calibration values persisted locally (per tool)

### 4.2 Measurements History (offline-first)
- Every tool can save a measurement with:
  - Local UUID (uuid v4, generated on-device)
  - Tool type, value, unit, timestamp
  - Optional: GPS coords, photo thumbnail (base64), note
- Storage: **`@/src/utils/storage`** (already shipped) — namespaced keys like `history:compass`, `history:level`
- Unified History tab: filter by tool, search by note, sort by date
- Bulk actions: delete, star, export

### 4.3 Export
- Single measurement → iOS Share Sheet (`expo-sharing`) as text or PNG snapshot
- Bulk → CSV file via `expo-file-system` + `expo-sharing`
- Photo annotations → PNG with overlay rendered through `react-native-view-shot`

### 4.4 Haptics & Sound
- `expo-haptics` everywhere: light tap on UI, medium on lock, success notification on calibration done
- Optional UI sounds via `expo-audio` (toggle in settings)
- Level "ding" at perfect zero, compass "tick" at cardinal crossings

### 4.5 Widgets
- iOS Home & Lock Screen widgets via Expo's `react-native-widgetkit` workflow (requires dev build + native code)
- Planned widgets:
  - Compass mini (live heading)
  - Quick-launch grid (4 favorite tools)
  - Last measurement
- ⚠️ *Widgets need a dev build — Expo Go cannot preview them. Will plan structure now, build after MVP.*

### 4.6 Donation Page
- Settings → "Support development"
- Multiple tiers shown as cards: ☕ $3 / 🍕 $5 / ❤️ $10 / 🎁 Custom
- **Integration**: Stripe Checkout (one-time payment links) — uses the pre-shipped test Stripe key in pod env
- Post-donation: thank-you screen, optional "Donor" badge stored locally
- No backend account required — donation receipt emailed by Stripe directly

### 4.7 Settings
- Theme override (Auto / Light / Dark)
- Units default (Metric / Imperial)
- Haptics on/off, Sound on/off
- Reset calibration
- Export all data
- About / Donate / Privacy

---

## 5. Online Connectivity — Is it required?

Short answer: **No — the app is fully offline-first.** But two optional features benefit from connectivity:

| Feature | Online needed? | Fallback |
|---|---|---|
| All sensor tools | ❌ No | — |
| Local history + export | ❌ No | — |
| **Currency converter rates** | ✅ Refresh only | Cached last-known rates |
| **Donations (Stripe)** | ✅ Required | Hidden if offline |
| **Map snapshot for GPS trip** | ✅ For tile download | Coords + line drawing offline |
| **Reverse-geocode location labels** | ✅ Optional | Show raw lat/lng |

**Recommendation**: Keep MVP **100% offline-capable**. Connectivity is opportunistic — currency rates auto-refresh when online and cache; donations are the only hard-online feature, gated behind the donation screen itself.

> Decision needed: should I include the **currency converter** (needs occasional online refresh) or strip it from MVP? Default: include it with offline cache.

---

## 6. Tech Stack

| Layer | Choice | Why |
|---|---|---|
| Framework | Expo SDK 54 + Expo Router (file-based) | Already provisioned |
| State | React Context + hooks (no Redux) | Lean, per-tool isolation |
| Storage | `@/src/utils/storage` (shipped) | Namespaced KV for history & calibration |
| Sensors | `expo-sensors` (accel, gyro, magnetometer, barometer, pedometer) | First-party |
| Location | `expo-location` | Compass heading, GPS |
| Camera | `expo-camera` | Magnifier, AR Distance, Mirror, Protractor |
| Audio | `expo-audio` | Sound meter, alerts |
| Haptics | `expo-haptics` | Universal feedback |
| Sharing | `expo-sharing`, `expo-file-system` | Export CSV/PNG |
| View capture | `react-native-view-shot` | Snapshot tool screens |
| Charts | `react-native-svg` + custom | Lean, no chart-lib bloat |
| Animation | `react-native-reanimated` (preinstalled) | Needles, bubbles, transitions |
| Donations | **Stripe Checkout** (via `integration_playbook_expert_v2`) | One-time payments |
| Backend | FastAPI (minimal) | Only for: optional donation logging, future cloud sync |
| DB | MongoDB | Only for donation receipts (optional) |

> Note: For MVP, backend can stay **dormant** — only health endpoint. We light it up when donations go live.

---

## 7. Information Architecture

```
Root Tab Bar (4 tabs):
├── 🏠 Tools          → home grid, categories, search
├── 📊 History        → unified measurements list, filters, export
├── 🎯 Calibrate      → per-sensor calibration flows
└── ⚙️ Settings       → theme, units, haptics, donate, about

Stack screens (modal/push from Tools):
  /tools/compass
  /tools/level
  /tools/distance
  /tools/protractor
  /tools/flashlight
  /tools/sound-meter
  /tools/stopwatch
  /tools/converter
  /tools/magnifier
  /tools/gps
  /tools/altimeter
  /tools/metal-detector
  /tools/counter
  /tools/qr
  /history/[id]
  /donate
  /donate/success
  /calibrate/[sensor]
```

---

## 8. Performance & Optimization Plan

- **Lazy-load tool screens** via Expo Router file-based code-splitting
- **Throttle sensor subscriptions** to 60 Hz max; 30 Hz for charts
- **Memoize** every needle/bubble component (`React.memo` + `useDerivedValue` from Reanimated)
- **Worklets** for sensor-to-UI transforms — keep JS thread idle
- **Image-free home screen** — use SVG icons only (reduces bundle)
- **AsyncStorage batched writes** for history (debounced 500ms)
- Background sensor cleanup on screen blur (`useFocusEffect`)
- Target: cold start < 1.2s, tool screen transition < 150ms

---

## 9. Roadmap & Milestones

### MVP (v1.0) — proposed scope
- 12 core tools (see §2.16)
- Adaptive Graphite Glass theme
- Calibration center for Compass, Level, Sound, Barometer
- Offline history + CSV/PNG export
- Haptics + optional sound
- Donation page (Stripe Checkout)
- Settings

### v1.1
- AR Distance with full ARKit (dev build)
- iOS Widgets (dev build)
- Vibration, Mirror, Plumb Bob, Heart-rate
- Trip recorder map snapshot

### v1.2
- iCloud-style optional sync (Emergent Google Auth)
- Apple Watch companion
- Localization (ES, FR, DE, JA)

---

## 10. Risks & Notes for the User

1. **AR Distance & Widgets** truly need a **development build** (not Expo Go). I'll plan the code structure now and mark these features as "dev-build-only" — fully testable after you trigger an Emergent build.
2. **iOS sensor permissions** must be declared in `app.json` with friendly descriptions — already in the plan.
3. **Background audio for timers/sound-meter on lock screen** also needs dev build.
4. **Donations** require pulling Stripe playbook via `integration_playbook_expert_v2` before code is written.
5. **No login/account** in MVP — every measurement uses a local UUID stored on-device only.

---

## 11. Open Questions for You

Before I move from plan → design agent → implementation, please confirm:

1. ✅ **Theme**: lock in **"Graphite Glass" adaptive** (light + dark)? Or push fully dark/monochrome like the Compass app only?
2. ✅ **MVP tool set**: 12 tools as listed, or add/remove any?
3. ✅ **Currency converter**: include with offline cache + occasional online refresh? Or drop?
4. ✅ **Donations**: confirm **Stripe Checkout** (uses pre-shipped test key) — or prefer a different processor (PayPal, Razorpay)?
5. ✅ **Map snapshot for GPS trips**: include (needs occasional online) or skip for MVP?

Once you confirm, I'll:
1. Call `design_agent_full_stack` to lock visual guidelines
2. Call `integration_playbook_expert_v2` for Stripe Checkout
3. Build the MVP end-to-end, then run `testing_agent_v3_expo`
