# Electric Feel — gethomepage Theme

An electric, minimalist dark wireframe HUD theme engineered for [gethomepage](https://gethomepage.dev/) (`v2.x`) — designed as a pixel-consistent companion to [forgejo-theme-electric-feel](https://github.com/Kordight/forgejo-theme-electric-feel).

> **Design Inspiration:** Styled after the **Kerbal Space Program 2 (KSP2)** UI and a retro-electric, Cold-War-meets-NASApunk telemetry aesthetic — pairing an **anti-ghosting deep space-navy palette** (`#060911`–`#141824`) with crisp `1px` double-frames, bright `#78b4ff` corner ticks, **stepped pixel-dotted resource bars**, cobalt dot-matrix headers, full-width `// SECTION --------/` leaders with `= = = =` double-dashed dividers, diagonal caution/abort hazard bands, 2-row pixel checkerboard bottom strips, and self-hosted `Departure Mono` & `JetBrains Mono` typography.

---

## Screenshots

### Desktop (`1440px` — Corner-Ticked Telemetry Deck, Stepped Pixel Bars, Amber LCD Metrics & Expanded `HUD.LEGEND`)
![gethomepage Desktop](screenshots/desktop.png)

### Quicklaunch Command Palette (Framed HUD Modal, Dot-Matrix Header & Neon-Green Active Capsule)
![gethomepage Quicklaunch](screenshots/quicklaunch.png)

### Multi-Tab Navigation, Critical Thresholds & API Error Hazard Framing
![gethomepage Tabs and Alerts](screenshots/tabs_alerts.png)

### Portrait Monitor (`1080px` — Balanced 3-Column Storage Row & Bottom-Docked HUD Footer)
![gethomepage Portrait](screenshots/portrait.png)

### Mobile (`390px` — Full-Width Stacked Responsive Layout)
![gethomepage Mobile](screenshots/mobile.png)

---

## Features

- **100% Visual Cohesion with Forgejo Electric Feel & WCAG 2.1 AA Verified:** Shares the exact `--ef-*` color ramp, typography, corner ticks (`#78b4ff`), double-dashed `= = = =` dividers, cobalt dot-matrix textures, right-edge vertical status capsules, diagonal `-45deg` hazard rails, and 2-row pixel checkerboard bottom strips — verified across Desktop, Portrait, Mobile, Quicklaunch, and Multi-Tab Alert views with zero WCAG AA contrast failures.
- **Zero-Gap Responsive Telemetry Deck (`#information-widgets`):** Groups `Telemetry` (`CPU | RAM | TEMP | UP`) + disk widgets seamlessly across Row 1 on desktop, automatically pivots to full-width Telemetry + balanced 3-column storage row on `768px–1359px` portrait monitors, and stacks cleanly to `100%` width on mobile (`< 768px`), with `Datetime` + full-width `Search` below.
- **Dynamic CPU Temperature Bar Fix (`0–100°C` / `°F`):** Fixes `systeminformation.cpuTemperature()` reporting `max == main` (which normally locks gethomepage's temperature bar at 100%) by computing real fill percentage against a `0–100°C` thermal scale and dynamically coloring both the stepped pixel bar and thermometer icon:
  - `< 55°C` → Signal Green (`#12e064`)
  - `55–69°C` → Caution Yellow (`#c8d65a`)
  - `70–81°C` → Telemetry Amber (`#e09a4b`, plus amber hazard top rail)
  - `≥ 82°C` → Alert Crimson (`#f05252`, plus crimson hazard top rail)
- **Deterministic Metric Detection & `T+` Elapsed Uptime:** Identifies CPU, RAM, Temperature, Uptime, and Disks via icon geometry and label fallbacks (works across languages and custom disk labels in gethomepage `v2.x`), formats uptime in `T+` elapsed notation (e.g., `T+19d,19h`), and shifts CPU/RAM/Disk bars across `<65%` / `65–79%` / `80–89%` / `≥90%`.
- **Full gethomepage UI Coverage:** Styles double-frame `.service-card` and `.bookmark` tiles with status-aware right-edge vertical capsules, recessed `#080c15` `.service-block` LCD metric wells with warm amber (`#e09a4b`) counters, multi-tab `#myTab` navigation, Quicklaunch command palette `<dialog>` (with blurred dark backdrop & high-contrast type pills), dark anti-ghosting API Error hazard panels (fixing unreadable default light error boxes), collapsible `#ef-hud-legend`, framed `#footer`, dashed `:focus-visible` keyboard rings, dark autofill fix, and thin cobalt scrollbars (Chromium + Firefox).
- **Self-Hosted Fonts & HDD Standby Safe:** Bundled `Departure Mono` and `JetBrains Mono` (zero external CDN requests). Read-only (`:ro`) disk bind mounts only read kernel filesystem stats from RAM cache and do not spin up sleeping `ext4` backup drives.

---

## Installation

1. **Copy the theme files and fonts** into your `gethomepage` directory:
   ```bash
   HOMEPAGE_DIR="/path/to/gethomepage"
   cp config/custom.css "${HOMEPAGE_DIR}/config/custom.css"
   cp config/custom.js  "${HOMEPAGE_DIR}/config/custom.js"
   mkdir -p "${HOMEPAGE_DIR}/fonts"
   cp fonts/* "${HOMEPAGE_DIR}/fonts/"
   ```

2. **Mount the self-hosted fonts** (and optional `:ro` disks) in your `docker-compose.yml` — see [`examples/docker-compose.yml`](examples/docker-compose.yml):
   ```yaml
   volumes:
     - ./config:/app/config
     - ./fonts:/app/public/fonts:ro
     - /var/run/docker.sock:/var/run/docker.sock:ro
     # Optional read-only HDD mounts for storage widgets:
     # - /mnt/data:/mnt/data:ro
   ```

3. **Configure `settings.yaml` and `widgets.yaml`** using [`examples/settings.yaml`](examples/settings.yaml) and [`examples/widgets.yaml`](examples/widgets.yaml) as a template (recommended: `theme: dark`, `color: slate`, `headerStyle: boxedWidgets`, `statusStyle: dot`, `language: en`).

4. **Recreate the container** and hard-refresh (`Ctrl+Shift+R`):
   ```bash
   docker compose up -d
   ```

---

## Color Palette Summary

| Role | Token | Hex |
| :--- | :--- | :--- |
| Deepest Recessed Well | `--ef-void` | `#060911` |
| Main Canvas | `--ef-view` | `#0c1019` |
| Recessed LCD Metric Well | `--ef-code` | `#080c15` |
| Card / Window Chassis | `--ef-window` | `#141824` |
| Outer Structural Frame | `--ef-border-outer` | `#5266a8` |
| Inner Recessed Divider | `--ef-border-inner` | `#2c3757` |
| Double-Dashed Divider (`====`) | `--ef-double-dash` | `#3f5594` |
| Pixel Checker Strip | `--ef-checker` | `#3d5ba8` |
| Corner Ticks & Focus | `--ef-corner-tick` | `#78b4ff` |
| Primary Cobalt Accent | `--ef-cobalt` | `#5a72f2` |
| Signal Green (Nominal / Healthy / Active) | `--ef-green` | `#2ce86e` |
| Caution Yellow (Warm / Storage) | `--ef-yellow` | `#c8d65a` |
| Telemetry Amber (Counters / Warn) | `--ef-amber` | `#e09a4b` |
| Accent Magenta (Memory) | `--ef-magenta` | `#d95cc6` |
| Alert Crimson (Critical / API Error) | `--ef-red` | `#f05252` |
| Primary Text | `--ef-text` | `#e6eefc` |
| Muted Metadata (WCAG AA) | `--ef-text-muted` | `#7d94bc` |

---

## Customization

- **Thermal thresholds:** Edit the temperature cutoffs (`55`, `70`, `82`) in [`config/custom.js`](config/custom.js).
- **Load/Disk thresholds:** Edit the percentage cutoffs (`65`, `80`, `90`) in [`config/custom.js`](config/custom.js).
- **Palette:** All surface, border, and semantic HUD tokens are centralized under `:root` (`--ef-*`) in [`config/custom.css`](config/custom.css).

---

## License

MIT License — see [LICENSE](LICENSE). Bundled fonts (`Departure Mono`, `JetBrains Mono`) remain under their respective open-source font licenses (SIL OFL 1.1).
