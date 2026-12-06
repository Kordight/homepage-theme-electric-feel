# Electric Feel — gethomepage Theme

A responsive, electric, minimalist dark HUD theme for [gethomepage](https://gethomepage.dev/).

> **Design Inspiration:** Styled after the **Kerbal Space Program 2 (KSP2) Flight HUD** and an electric, minimalist dark wireframe UI — featuring an **anti-ghosting deep space-navy canvas**, double-frame service cards, full-width `// SECTION --------/` headers, a zero-gap responsive telemetry + storage bar (desktop, 24" portrait monitor, and mobile), **dynamic CPU thermal bar scaling (`0–100°C`) with color-coded thresholds**, Navball metric icons, `T+` mission-elapsed uptime formatting, and a **collapsible `HUD.LEGEND`** drawer.

---

## Screenshots

### Desktop (`1440px`)
![gethomepage Desktop](screenshots/desktop.png)

### Mobile (`390px`)
![gethomepage Mobile](screenshots/mobile.png)

---

## Features

- **Zero-Gap Responsive Telemetry Bar:** Groups `Telemetry` (`CPU | RAM | TEMP | UP`) + disk widgets evenly across Row 1, with `Datetime` + full-width `Search` on Row 2 (stacking cleanly to `100%` width on mobile `< 768px`).
- **Dynamic CPU Temperature Bar Fix (`0–100°C`):** Fixes `systeminformation.cpuTemperature()` reporting `max == main` (which normally locks Homepage's temperature bar at 100%) by computing real fill percentage against a `0–100°C` thermal scale and dynamically coloring both the bar and thermometer icon:
  - `< 55°C` → Neon SAS Green (`#12e064`)
  - `55–69°C` → ORBIT Yellow (`#c8d65a`)
  - `70–81°C` → Horizon Amber (`#e09a4b`)
  - `≥ 82°C` → Abort Crimson (`#f05252`)
- **Dynamic Load & Storage Thresholds:** CPU, RAM, and disk bars automatically shift colors at `<65%` / `65–79%` / `80–89%` / `≥90%`.
- **Full-Width KSP2 Section Headers:** Hides Homepage's invisible collapse chevron (`svg.opacity-0.ml-auto`) so every `// SECTION --------/` header aligns pixel-exact with the cards below.
- **Collapsible `HUD.LEGEND`:** Injects a `<details>` color legend bar above the footer (collapsed by default, expands on click).
- **Self-Hosted Fonts:** Bundled `Departure Mono` and `JetBrains Mono` (zero external CDN requests).
- **HDD Standby Safe:** Read-only (`:ro`) disk bind mounts only invoke `statfs`/`df` from kernel RAM cache when the dashboard is viewed — does not spin up sleeping `ext4` backup drives.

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

## Customization

- **Thermal thresholds:** Edit the temperature cutoffs (`55`, `70`, `82`) in [`config/custom.js`](config/custom.js).
- **Load/Disk thresholds:** Edit the percentage cutoffs (`65`, `80`, `90`) in [`config/custom.js`](config/custom.js).
- **Palette:** All surface, border, and Navball accent colors are centralized under `:root` in [`config/custom.css`](config/custom.css).

---

## License

MIT License — see [LICENSE](LICENSE). Bundled fonts (`Departure Mono`, `JetBrains Mono`) remain under their respective open-source font licenses (SIL OFL 1.1).
