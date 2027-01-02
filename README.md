<div align="center">

<img src="htdocs/luci-static/carbon-edge/logo.svg" width="88" height="88" alt="Carbon Edge Logo">

# Carbon Edge (`luci-theme-carbon-edge`)

**Turn OpenWrt into flagship-grade router software — without giving up a single native setting.**

*Zero-compromise OLED glassmorphism · `302.7 KiB` compact `.apk` (`956.3 KiB` unpacked · `0%` idle router CPU) · Live `rtnl` Online Parity · Typo-Tolerant Quick Search (`Ctrl+K`) · 1-Click Privacy Mask · **177 Brands / 12,491 IEEE OUIs** · Phone-First Wi-Fi Walk Test · 5-Year+ Flash-Safe Architecture · Instant zero-risk rollback.*

[![Release](https://img.shields.io/github/v/release/Biraj2004/luci-theme-carbon-edge?label=release&color=3b82f6)](https://github.com/Biraj2004/luci-theme-carbon-edge/releases/latest)
[![Build](https://github.com/Biraj2004/luci-theme-carbon-edge/actions/workflows/build.yml/badge.svg)](https://github.com/Biraj2004/luci-theme-carbon-edge/actions/workflows/build.yml)
[![Pages Demo](https://img.shields.io/github/actions/workflow/status/Biraj2004/luci-theme-carbon-edge/pages.yml?label=live%20demo)](https://biraj2004.github.io/luci-theme-carbon-edge/)
[![OpenWrt](https://img.shields.io/badge/OpenWrt-23.05%20%7C%2024.10%20%7C%2025.12-00b5e2)](https://openwrt.org/)
[![Longevity](https://img.shields.io/badge/5--Year%20Stability-0%20Idle%20CPU%20%7C%200%20Flash%20Wear-10b981)](#5-year-unattended-longevity--zero-drain-audit)
[![License](https://img.shields.io/badge/License-Apache--2.0-green)](LICENSE)

[**Launch Interactive Live Demo**](https://biraj2004.github.io/luci-theme-carbon-edge/) · [**Download Latest Release (`v1.0.0-r32`)**](https://github.com/Biraj2004/luci-theme-carbon-edge/releases/latest) · [**Hardware Specs & Real Cost**](#carbon-edge-vs-stock-luci--minimum-router-requirements) · [**Size & Live Metrics**](#size-resource-costing--footprint) · [**Install & Rollback**](#download--step-by-step-installation-guide) · [**Contribute**](CONTRIBUTING.md) · [**Security & Privacy**](SECURITY.md)

</div>

---

> **Upstream Credit & Safe Isolation:** All core glassmorphism aesthetics, `Simple | Pro` navigation, live SVG/Canvas `Network topology`, custom client naming, and online updater plumbing originate from **[`mrjoechen/luci-theme-carbon`](https://github.com/mrjoechen/luci-theme-carbon)** under **Apache License 2.0**.  
> **Carbon Edge** runs inside its own isolated namespace (`/luci-static/carbon-edge`, `/etc/config/carbon_edge`, `CarbonEdge`), so **Default LuCI (`Bootstrap`)**, **Official `Carbon`**, and **`Carbon Edge`** stay side-by-side on your router and can be switched or removed in seconds without touching your firewall, Wi-Fi, or VPN settings.

---

## Why Upgrade to Carbon Edge?

Stock OpenWrt gives you carrier-grade networking power inside a dated 2008 table UI — while simplified consumer skins lock half your settings away. **Carbon Edge gives you the modern router experience without sacrificing any OpenWrt control:**

- **100% Native LuCI Control — Zero Settings Hidden (`43 / 43` Routes Verified):** Stay in clean **Simple** mode for everyday monitoring, or flip to **Pro** anytime for every OpenWrt page, plugin, and modal (`Interfaces`, `Wireless`, `DHCP/DNS`, `Firewall`, `SQM QoS`, `PBR Policy Routing`, `Bandwidth Monitor`, `WireGuard`, `Software`, `Attended Sysupgrade`).
- **Tiny Footprint, Zero Background Load (`0%` Idle Router CPU):** Ships as a **`302.7 KiB` `.apk`** (`309.1 KiB` `.ipk`), adds zero resident daemons or cron jobs, and never writes continuously to router flash or syslog — engineered for **5+ years** of unattended stability.
- **Interactive Discovery Filtering & Persistent Preferences (`r25–r32`):** Filter **Discovered devices** directly in rule-based order (**`All`** → **`Online`** (live `rtnl` reachability + Wi-Fi/FDB parity, excluding `STALE` ARP ghosts) → **`Wired`** → Regular **Wi-Fi SSIDs** grouped by family with `5 GHz`/`6 GHz` before `2.4 GHz` → VPN SSIDs → custom VLANs → **`VPNLAN`**), synchronized bidirectionally with **Network topology** with crisp zero-peek auto-scroll (`--cb-scroll-gap`), persistent sort (`localStorage`), self-healing session filters (`sessionStorage`), `12` device icons (including **Router**), and **177 brands / 79 SVG icons / 12,491 IEEE OUIs** (Smart TVs, consoles, controllers, appliances & grooming).
- **Built-In Privacy Protection & Zero-Jitter UI:** One tap on **Privacy** blurs WAN/LAN IPs, MACs, and WireGuard endpoints before taking screenshots. Associated Stations tables hold `0px` poll-to-poll layout shift across screen sizes (`390px` to `1920px+`), and password fields use animated **Eye / Crossed-Eye** toggles everywhere.
- **Fast Typo-Tolerant Search (`Ctrl+K`) & Accidental-Click Safety:** Jump straight to any route even with typos (`wireles`, `wirguard`), protect destructive actions (**Log out**, **Walk Test → Clear**) with **`650 ms` hold-to-confirm**, and inspect hardware with multi-sensor thermals (`Wi-Fi 1`, `Wi-Fi 0`, `CPU`) + phone-first **Wi-Fi Walk Test**.

---

## Visual Preview (`v1.0.0-r32`)

| Carbon Edge OLED Black (Live `25.12.7`, Privacy Mask ON) | Carbon Edge Light (Live `25.12.7`, Privacy Mask ON) |
|---|---|
| ![Carbon Edge OLED Overview](.github/screenshots/edge-overview-oled.png) | ![Carbon Edge Light Overview](.github/screenshots/edge-overview-light.png) |

| Discovered Devices (Filter Pills, Persistent Sort & 10k+ OUIs) | Single-Screen `100dvh` Login Card (`OpenWrt 25.12.7`) |
|---|---|
| ![Carbon Edge Discovered Devices](.github/screenshots/edge-devices-oled.png) | ![Carbon Edge Login](.github/screenshots/edge-login.png) |

| Typo-Tolerant Quick Search (`Ctrl+K` → `wirguard`) | |
|---|---|
| ![Carbon Edge Quick Search](.github/screenshots/edge-search.png) | *Every drawer (`Search`, `Customize menu`, `Customize dashboard`, `Device names`, `Walk Test`) uses crisp thin scrollbars with `0px` horizontal overflow across mobile, tablet, laptop & desktop.* |

---

## How We Built & Verified Carbon Edge (`r1 → r32`)

Carbon Edge was crafted across **32 releases** into this stable baseline, verified both in headless CI and live against a real two-router OpenWrt AX6000 mesh (`192.168.0.1` primary gateway + `192.168.0.2` wireless backhaul node):

<p align="center">
  <img src=".github/diagrams/verification-pipeline.svg" alt="Carbon Edge Verification and Release Engineering Pipeline" width="100%">
</p>

1. **Deterministic Layered Build System:** Source stylesheets live under modular layers (`styles/00-tokens.css` → `styles/20-carbon-edge.css`) compiled cleanly by `scripts/build-css.py` into `carbon.css`. Twelve bundled i18n catalogues validate against `scripts/gen-i18n.py --check`, and release assets minify reproducibly via `esbuild`.
2. **Non-Destructive Core LuCI Extensions (`edge.js` + `topology.js` + `carbon.js`):** Rather than patching or forking OpenWrt's core `luci-base` files, Carbon Edge enhances the standard DOM cleanly in-browser (`L.cbi` forms, `ui.Dropdown`, native `luci.sauth` auth, SVG Eye password toggles via `MutationObserver`, viewport-clamped tooltips, `8px` modal blur, and `Standard` / `Full` width parity).
3. **Real-Hardware Edge Cases Fixed & Locked With Regression Tests (`r17 → r28`):**
   - **`r17–r18`:** Fixed `nlbwmon` unreadable selection contrast, eliminated `Save & Apply ▾` popover close flicker, surfaced all hardware thermal sensors side-by-side (`Wi-Fi 1`, `Wi-Fi 0`, `CPU`), and added the phone-first `iwinfo` **Wi-Fi Walk Test**.
   - **`r19–r24`:** Clamped hover tooltips inside viewports, eliminated scrollbar layout shifts (`scrollbar-gutter: stable`), leveled multi-sensor dashboard tiles, added full-parity updater alert spacing & mirror helptips.
   - **`r25–r27`:** Added the missing **Router** icon (`12` device icon cards total), expanded vendor/OUI coverage (`62+` India & global brands), showed custom device aliases & icons inside Wi-Fi **Associated Stations**, eliminated polling rate layout shift (`0px`), kept `Disconnect` buttons cleanly aligned (`16px` right gap, `0` clipping across screens), wired bidirectional **Topology ↔ Discovered Devices** filter pills with clean multi-line wrapping, upgraded password reveal toggles to animated **Eye / Crossed-Eye** SVGs everywhere, and made the `Device names` drawer (`256`-entry cap) cleanly scrollable.
   - **`r28`:** Added permanent Device Sort persistence (`localStorage`: `carbon.clientSort` with async traffic-rate recovery), in-session Interface/SSID Filter persistence (`sessionStorage`: `carbon.clientFilter` with self-healing removal of extinct SSIDs), unified visible `thin` (`6px`) scrollbars across `Search`, drawers & `overflow-y: auto` page-action dropdowns, and cushioned **Associated Stations** signal badges (`min-width: 84px`).
   - **`r29–r30`:** Enabled first-party persistent ECDSA P-256 **`.apk` signing (`APK_SIGNING_KEY`)** with `carbon-edge-apk.pem` (`SHA-256: 161cfcc1795cbd30fc8e9e80617ece32f5505e6a6e7a641635a8b885070733fa`) and `carbon-edge-empty.adb`, added the top-right login GitHub pill & Settings Releases quick link, and fixed revisioned release tag parsing (`vX.Y.Z-rN`) in `luci.carbon_edge_update` so 1-click browser updates work end-to-end across OpenWrt `25.12` (`apk`) and `23.05 / 24.10` (`opkg`).
   - **`r31`:** Added netlink neighbor state parity (`NUD_REACHABLE | NUD_DELAY | NUD_PROBE`) via `luci.carbon_edge_topology/neigh` so `STALE` ARP ghosts no longer inflate `Online` counts; standardized **Discovered devices** filter ordering (`All → Online → Wired → Regular SSIDs (5/6 GHz before 2.4 GHz) → VPN SSIDs → Custom VLANs → VPNLAN`); and fixed Topology auto-scroll landing clearance (`--cb-scroll-gap` `12px` desktop / `9px` mobile + pre-scroll toolbar height sync).
   - **`r32` (Current Baseline):** Enabled case-insensitive IEEE OUI matching (`SONY Visual Products Inc.`, `HISENSE`, `SHARP`, `TOSHIBA`, `TCL`, `PANASONIC`) and expanded recognition to **177 brands / 79 SVG icons / 12,491 IEEE OUIs** covering **Smart TVs** (`Sony Bravia`, `Fire TV`, `Google TV`, `Samsung Tizen`, `LG webOS`, `Mi TV/Box`, `OnePlus/realme TV`, `Toshiba`, `Sharp`, `VIZIO`, `Kodi`), **gaming consoles & controllers** (`PS5/DualSense`, `Xbox`, `Nintendo Switch`, `Steam Deck`, `ROG Ally`, `Legion Go`, `Razer`, `Meta Quest`, `Logitech G`), and **appliances, ACs & trimmers** (`Philips OneBlade/Sonicare`, `Braun`, `LG ThinQ`, `Samsung SmartThings`, `Whirlpool`, `Daikin`, `IFB`, `Voltas`, `Blue Star`, `Dyson`, `Godrej`, `Aquaguard`); switched unnamed `*` private-MAC fallback to a neutral device square; and moved login/toolbar GitHub links cleanly inward with higher contrast.

---

## Architecture & Isolation Model

<p align="center">
  <img src=".github/diagrams/architecture.svg" alt="Carbon Edge Zero-Daemon Isolated Architecture" width="100%">
</p>

```text
luci-theme-carbon-edge/
├── styles/                     # Modular CSS layers (tokens -> layout -> responsive -> 20-carbon-edge overrides)
├── htdocs/luci-static/
│   ├── carbon-edge/            # Built CSS (carbon.css), UI (carbon.js, edge.js, topology.js, brands.js), 12 i18n locales, SVG
│   └── resources/              # Simple/Pro menu adapter (menu-carbon-edge.js) & Settings view
├── ucode/template/themes/      # OpenWrt LuCI ucode header/footer/sysauth templates (isolated namespace)
├── root/                       # UCI defaults, upgrade keep.d, rpcd scripts & least-privilege ACLs
├── scripts/                    # Deterministic build-css.py, gen-i18n.py, check-version.sh, minify.mjs & installers
├── docs/                       # English install, APK signing, device-traffic, online-update & per-release docs
├── preview/                    # Interactive GitHub Pages static demo (deployed via pages.yml)
├── tests/                      # 143 JS/ucode unit checks + Linux container/SDK harnesses + 64 Playwright browser tests
CONTRIBUTING.md             # Guide for bug reports, local builds, tests & community pull requests
└── SECURITY.md             # Zero-telemetry audit, rpcd ACL scope & SHA-256 verification guide
```

```mermaid
flowchart LR
    B["OpenWrt LuCI Core (/cgi-bin/luci/)"] --> T1["Bootstrap Default\n/luci-static/bootstrap"]
    B --> T2["Official Carbon\n/luci-static/carbon"]
    B --> T3["Carbon Edge (Isolated)\n/luci-static/carbon-edge"]
    T3 --> U["ucode Templates\nheader.ut / footer.ut / sysauth"]
    T3 --> JS["Browser Runtime\ncarbon.js + topology.js + edge.js + brands.js"]
    T3 --> RPC["On-Demand rpcd Services\nluci.carbon_edge_topology / names / update"]
```

---

## Size, Resource Costing & Footprint

Every runtime metric below was measured directly on live hardware (**`JioRouter AX6000 JIDU-6J01`**, official **[OpenWrt `25.12.7` `r33553-be3d18fc70`](https://github.com/openwrt/openwrt/releases/tag/v25.12.7)**, Kernel `6.12.122`, LuCI `26.351.65177`) running **`v1.0.0-r32`**:

### Stock LuCI Default (`Bootstrap`) vs `Carbon Edge` (`v1.0.0-r32`)

| Footprint Metric | Stock LuCI Default (`Bootstrap 26.351`) | `Carbon Edge` `.apk` / `.ipk` (GitHub Release Asset) | `Carbon Edge` Installed Files (`v1.0.0-r32` Live) |
|---|---|---|---|
| **Download Asset Size** | Built into OpenWrt image (`luci-theme-bootstrap`) | **`309,922 B` (`302.7 KiB`)** `.apk` · **`316,511 B` (`309.1 KiB`)** `.ipk` | **`954,389 B` (`932.0 KiB`)** universal `carbon-edge-install.sh` |
| **Static Web Assets (`/www/luci-static/`)** | Included in `Bootstrap` (`10` files total) | Packaged in APK/IPK | **`carbon.css` `179.1 KiB`, `brands.js` `173.5 KiB`, `carbon.js` `173.5 KiB`, `topology.js` `53.3 KiB`, `edge.js` `35.5 KiB`, `12` locales `208.0 KiB`, `logo.svg` `4.0 KiB`** |
| **Total Theme-Only Unpacked Footprint** | **`63,434 B` (`61.9 KiB`)** (`10` files) | **`~303–309 KiB` compressed** | **`979,247 B` (`956.3 KiB`)** (`36` files total · **`< 0.88%`** of `108.9 MiB` flash) |
| **Shared Core LuCI Base (`luci-base`)** | **`742,816 B` (`725.4 KiB`)** (`79` files) | Shared (zero core duplication) | Shared (zero core duplication) |
| **Router Overlay Flash (`/overlay`)** | `~1.3 MiB` clean base | Same as installed | **`12.5 MiB` (`12%` of `108.9 MiB`; `91.6 MiB` free)** on `r1` · **`10.9 MiB` (`10%`; `93.3 MiB` free)** on `r2` |
| **Router RAM & Idle CPU (`free`)** | `~92 MiB` base RAM, `0%` daemon CPU | **`0` daemons (`0%` idle CPU)** | **`~103.9 MiB` used / `~333.4 MiB` avail** (`r1`) · **`~89.9 MiB` used / `~351.4 MiB` avail** (`r2`) · **Load `0.00` (15m avg)** |

---

## Carbon Edge vs Stock LuCI & Minimum Router Requirements

From an everyday user's perspective, here is how **Carbon Edge** compares honestly with OpenWrt's built-in **Bootstrap** UI and what router hardware you need:

- **What Changes for the User:** Stock LuCI shows raw text tables, requires knowing deep `Network` / `Status` submenus, offers light-only styling, and mixes `STALE` ARP entries into basic tables. Carbon Edge layers **OLED/Light/Auto themes**, **visual network topology**, **1-click Privacy Mask**, **live `Online`/SSID/Wired device filtering**, **129-brand icons**, **Ctrl+K Quick Search**, and **Simple | Pro** navigation on top — while keeping **every single native OpenWrt page** intact in `Pro` mode.
- **What It Actually Costs Your Router (Maximum Resource Impact):** At most **`956.3 KiB` (`< 1 MiB`) of flash storage** once at install time and zero background RAM/CPU when closed (`0%` idle CPU, `0 B/s` flash writes). Only while an active browser tab is open does it ask LuCI's lightweight ubus endpoints for status JSON, using standard browser memory (~20–40 MB inside your phone/PC browser, not the router).

| Router Flash / RAM Class | Examples | Verdict with Carbon Edge | Notes |
|---|---|---|---|
| **Tight `16 MB` SPI-NOR Flash** (`< 2 MiB` free `/overlay`, `64–128 MB` RAM) | Entry-level `ath79` / `ramips` routers | **Tight / Optional** | Fits only if you have **`>= 1.2 MiB` free `/overlay`**. Otherwise stick with lightweight stock `Bootstrap` (`61.9 KiB`) so package upgrades never run out of flash space. |
| **`32 MB–64 MB` Flash, `128–256 MB` RAM** | Mid-range AC/AX routers (`mt7621`, `ipq40xx`, `bcm`) | **Smooth (Recommended)** | Leaves generous headroom alongside `WireGuard`, `SQM`, and adblock. |
| **`128 MB+` NAND Flash, `512 MB+` RAM / x86** | **`JioRouter AX6000 JIDU-6J01`**, **`JIDU-6J11`**, `Filogic 830`, NanoPi, x86 | **Effortless (`< 0.88%` flash)** | Tested across both **`JIDU-6J01`** nodes (`108.9 MiB` `/overlay`, `~484 MiB` usable RAM): leaves **`91.6 MiB`–`93.3 MiB` free flash** and **`333–351 MiB+` avail RAM** with `0.00` 15m idle load. |

- **Software Requirements:** OpenWrt / ImmortalWrt **`23.05+`**, **`24.10+`**, or **`25.12+`** with `luci-base`, `curl`, `ca-bundle`, and `rpcd-mod-ucode` (pre-installed on standard LuCI builds).

---

## 5-Year+ Unattended Longevity & Zero-Drain Audit

Audited directly across both `Carbon Edge` source code (`root/`, `htdocs/`, `ucode/`) and multi-hour live router telemetry on `192.168.0.1` (up `22h 35m`, `0.00` load) and `192.168.0.2`:

- **Zero Flash Wear (`0 B/s` Idle Writes):** `/etc/config/carbon_edge` (`884 B` on `r1`, `701 B` on `r2`, capped at `256` custom devices by `luci.carbon_edge_names`) only writes when you explicitly press Save or Reset in the UI. Never written by timers, polls, or page views.
- **Zero Syslog / Disk Log Growth:** Backend `rpcd` handlers (`luci.carbon_edge_names`, `luci.carbon_edge_topology`, `luci.carbon_edge_update`) perform zero continuous `logger` or syslog writes; transient updater state (`/tmp/carbon-edge-update`) holds a `0 B` `lock` file strictly in RAM (`tmpfs`).
- **Zero Background Daemons or Cron Jobs:** Nothing runs when the Web UI is closed. Traffic stats (`nlbwmon`) store in `/var/lib/nlbwmon` (`/var -> tmp` RAM on OpenWrt), keeping NAND flash untouched.
- **Tab-Aware Browser Cleanup:** Poll loops pause automatically when tabs go inactive (`document.hidden` / `visibilitychange`), ephemeral `Map`/`Set` rate tables overwrite per sample rather than accumulating history arrays, and Web/local storage stays fixed to constant-size keys.

---

## Feature & Quality Matrix: Default LuCI vs Official `Carbon` vs `Carbon Edge`

| Capability | Default `Bootstrap` | Official `Carbon` | `Carbon Edge` (`v1.0.0-r32`) |
|---|---|---|---|
| **Native LuCI Settings & Plugins (`Interfaces`, `Wireless`, `Firewall`, `PBR`, `SQM`, `Sysupgrade`)** | Yes (`43/43`) | Yes | **Yes (`43/43` verified in `Pro` mode on `25.12.7`; `Simple` + `Ctrl+K` Search)** |
| **Isolated Coexistence (`/luci-static/carbon-edge`, `/etc/config/carbon_edge`)** | N/A | `/luci-static/carbon` | **Yes — coexists side-by-side with `Bootstrap` & `Carbon`** |
| **Theme Appearance & Content Width** | Light only, fixed | Light / Dark / Auto | **OLED Black default + Light/Dark/Auto + `Standard` (default) / `Full` width (`1920×1080` parity)** |
| **Discovered Devices Filtering, Sorting & Topology Sync** | Basic lease list | Topology jump only | **Direct `Online` / `Wired` / SSID / Interface filter pills synced with Topology · Persistent Sort (`localStorage`) + Self-Healing Session Filter (`sessionStorage`)** |
| **Associated Stations Stability & Custom Names** | Raw host / rates | Raw host, row height jumps | **Custom aliases + brand icons (`Router` + `12` types), `0px` poll layout shift, cushioned signal badges (`84px`), zero-clip `Disconnect` buttons** |
| **Device Brand Coverage (TVs, Consoles, Appliances & India)** | Generic | 35+ brands | **177 brands / 79 SVG icons / 12,491 IEEE OUIs** |
| **Scrollbars & Long Action Menus** | Browser default | Hidden drawer bars, clipped action dropdowns | **Uniform visible `thin` (`6px`) scrollbars across Search (`Ctrl+K`), customization drawers & `256`-entry Device Names + `overflow-y: auto` dropdowns** |
| **Password Field Reveal & Privacy Mask** | Text/plain star fallback | Basic inputs | **SVG Eye / Crossed-Eye toggles on all password inputs/modals (`0` `*` fallbacks) + 1-click Privacy Mask (`WAN/LAN IP`, `MAC`, `WireGuard`)** |
| **Multi-Sensor Thermals, WireGuard & Walk Test** | Minimal | Single temp (`+2` hidden) | **All thermal sensors (`Wi-Fi 1`, `Wi-Fi 0`, `CPU`), WireGuard VPN standby card, & phone-first `iwinfo` Wi-Fi Walk Test** |
| **Typo-Tolerant Search & Hold Confirm** | No | No | **Fuzzy `Ctrl+K` Search + `650ms` hold-to-confirm on `Log out` & `Clear`** |

---

## Key Metrics & What to Keep in Mind

Whether you deploy Carbon Edge on one gateway or a multi-router home mesh, keep these engineering guardrails and design principles in mind:

| Metric / Operational Principle | Observed Value (`JIDU-6J01`, OpenWrt `25.12.7`) | Why It Matters |
| --- | --- | --- |
| **Theme Idle CPU & Background Daemons** | **`0` daemons · `0.00` idle load** | All rendering runs inside your browser on demand; closing LuCI drops router CPU cost back to zero. |
| **Flash Wear (`/overlay` Budget)** | **`< 0.8%`** of `108.9 MiB` flash (`0 B/s` idle writes) | `/etc/config/carbon_edge` (`< 1 KB`) writes only on explicit Save/Reset. Safe for **5+ years** of unattended operation. |
| **Syslog & RAM Footprint** | **`0` continuous logs · `~350+ MB` free RAM** | Transient files live in `/tmp` (`tmpfs` RAM) with `nlbwmon` also writing to RAM (`/var -> tmp`). |
| **UI Responsiveness & Visual Stability** | **`0px` overflow** across `390px–1920px+` | Associated Stations polls update in-place with `0px` table jitter; `Standard` & `Full` widths (`1480px`/`1617px`) stay consistent. |
| **First-Party APK Trust Fingerprint** | `161cfcc1795cbd30fc8e9e80617ece32f5505e6a6e7a641635a8b885070733fa` | Lets OpenWrt `25.12` verify `.apk` updates natively in browser without `--allow-untrusted` (`docs/apk-install.md`). |
| **Role-Based Mesh Packages** | Gateway (`pbr`, `wireguard`, `dnsmasq-full`) vs Node (`relayd`, `wpad-mesh-openssl`, `usteer`) | **Do not blindly clone every package between Gateway and Mesh/AP nodes** — `wpad-openssl` vs `wpad-mesh-openssl` and `dnsmasq-full` vs `dnsmasq` directly conflict. Keep shared tools/theme aligned and network roles separate. |

### Key Principles to Understand Before Customizing
- **Isolated Coexistence:** Stock `Bootstrap`, official `Carbon`, and `Carbon Edge` stay completely independent (`/luci-static/carbon-edge/`). You can test or roll back in one UCI command without touching firewall, Wi-Fi, or VPN settings.
- **Privacy Mask Before Sharing:** Always click **Privacy** (`Masked`) before screenshotting Topology, Overview, or Discovery cards so WAN IPs, MACs, and WireGuard endpoints stay blurred locally.
- **Log Out Once After First Package Install:** Always sign out and back in once after a new install so OpenWrt `rpcd` reloads ACL grants cleanly.

---

## Download & Step-by-Step Installation Guide

Nothing touches or overwrites your network, firewall, Wi-Fi, or VPN settings.

### Step 1 — Take a Quick Backup First (Safety Net)

- **Via Web UI (Recommended):** **System → Backup / Flash Firmware → Generate archive** and save the `.tar.gz` file.
- **Via SSH:**
  ```sh
  mkdir -p /tmp/backup
  sysupgrade -b /tmp/backup/openwrt-backup-$(date +%F).tar.gz
  uci export luci > /tmp/backup/luci-before.txt
  ```

### Step 2 — Choose What to Download

Open [**Latest Release (`v1.0.0-r32`)**](https://github.com/Biraj2004/luci-theme-carbon-edge/releases/latest) and pick the installer or package for your OpenWrt version:

| Your Router's OpenWrt Version | Recommended Asset | Notes |
|---|---|---|
| **Any OpenWrt `23.05 / 24.10 / 25.x`** (Signed `.apk` + `.ipk`) | **`carbon-edge-install.sh`** (`932.0 KiB`) | Automatically embeds the signed `.apk` (and empty index for tagged `/etc/apk/world` feeds) on OpenWrt 25.x or `.ipk` on 23.05/24.10 — enables native 1-click UI updates. Add `--trust-key` to trust `carbon-edge-apk.pem` for LuCI package uploads. |
| **OpenWrt `25.x` Stable** (`apk`) | **`luci-theme-carbon-edge-1.0.0-r32.apk`** (`302.7 KiB`) | Signed `.apk` package verified with `carbon-edge-apk.pem` (`161cfcc1795...`). |
| **OpenWrt `23.05 / 24.10` Stable** (`opkg`) | **`luci-theme-carbon-edge_1.0.0-r32_all.ipk`** (`309.1 KiB`) | Native `opkg` package supporting 1-click upgrades in **Pro → System → Carbon Edge Settings**. |
| **Read-only / Custom-ROM Fallback** | **`carbon-edge-install.sh --files`** | Copies files directly into `/luci-static/carbon-edge` without registering a package. |

> **Optional Integrity Check:** Download `SHA256SUMS` alongside any file and run `sha256sum -c SHA256SUMS --ignore-missing` before installing.

### Step 3 — Install on Your Router

#### Option A — Universal SSH Installer

Connect to your router (`ssh root@192.168.1.1`) and run:

- **On Any OpenWrt (`23.05 / 24.10 / 25.x`, Recommended — Signed `.apk`/`.ipk`):**
  ```sh
  curl -fsSL -o /tmp/carbon-edge-install.sh https://github.com/Biraj2004/luci-theme-carbon-edge/releases/latest/download/carbon-edge-install.sh
  sh /tmp/carbon-edge-install.sh --trust-key
  ```
- **Force File-Copy Mode (When no package manager / feed is desired):**
  ```sh
  curl -fsSL -o /tmp/carbon-edge-install.sh https://github.com/Biraj2004/luci-theme-carbon-edge/releases/latest/download/carbon-edge-install.sh
  sh /tmp/carbon-edge-install.sh --files
  rm -rf /tmp/luci-modulecache /tmp/luci-indexcache* /tmp/carbon-edge-install.sh
  ```

*(Offline router? Upload `carbon-edge-install.sh` with `scp -O carbon-edge-install.sh root@192.168.1.1:/tmp/`, then run `sh /tmp/carbon-edge-install.sh --files`.)*

#### Option B — Web Browser Upload (`23.05 / 24.10 / 25.x`)

1. Open **System → Software → Upload Package...** (`.ipk`) or **System → Package Manager** (`.apk` — import `carbon-edge-apk.pem` if prompted).
2. Install the package, go to **System → System → Language and Style → Design**, select **CarbonEdge**, and click **Save & Apply**.

> [!IMPORTANT]
> **Log out once and log back in** after initial install so OpenWrt activates `rpcd` permissions (`uci`, `iwinfo`, thermal sensors, `CarbonEdge` device names & updater).

### Step 4 — Upgrading Releases Later (Zero Settings Lost)

1. **Native `.apk` / `.ipk` Installs:** Open **Pro → System → Carbon Edge Settings** for 1-click SHA-256 + signature-verified upgrades directly from GitHub Releases (with GitHub Pages fallback).
2. **`--files` Installs (`JIDU-6J01 / JIDU-6J11`):** Re-run the three-line `--files` command above; `/etc/config/carbon_edge`, custom device aliases, menu edits, dashboard layout, and custom logos stay `100%` intact.

See [docs/online-update.md](docs/online-update.md) and [docs/releases/install.md](docs/releases/install.md) for mirror setup and APK signing details ([docs/apk-signing.md](docs/apk-signing.md)).

### Step 5 — Switch Themes or Uninstall Anytime (Zero Risk)

- **Switch in Web UI:** **System → System → Language and Style → Design** → choose `Bootstrap`, `Carbon`, or `CarbonEdge`.
- **Instant SSH Rollback to Default LuCI:**
  ```sh
  uci set luci.main.mediaurlbase='/luci-static/bootstrap'
  uci commit luci
  rm -rf /tmp/luci-indexcache* /tmp/luci-modulecache
  ```
- **Complete Clean Uninstall:**
  ```sh
  curl -fsSL -o /tmp/carbon-edge-install.sh https://github.com/Biraj2004/luci-theme-carbon-edge/releases/latest/download/carbon-edge-install.sh
  sh /tmp/carbon-edge-install.sh uninstall
  ```

---

## Tested Hardware, Full Audit Scorecard & Legal Notice

- **Physically Verified Dual-Router Mesh (`JioRouter AX6000 JIDU-6J01` Primary + Wireless Mesh Node 2):** MediaTek Filogic 830 (`MT7986A`, `484 MiB` usable RAM) running official **[OpenWrt `25.12.7`](https://github.com/openwrt/openwrt/releases/tag/v25.12.7) (`r33553-be3d18fc70` / Kernel `6.12.122` / LuCI `26.351.65177`)**.
- **Snapdragon `JIDU-6J11` (`6111 / 6411 / 6611 / 6711 / 6811 / 6911`):** Supported on **[OpenWrt `SNAPSHOT` (`qualcommbe/ipq95xx`)](https://downloads.openwrt.org/snapshots/targets/qualcommbe/ipq95xx/)** ([PR #26498](https://github.com/openwrt/openwrt/pull/26498)); pre-bundle `luci`, `luci-ssl`, and `owut` via Firmware Selector and never cross-flash `6J01` images onto `6J11`.

### Verified Test & Live Audit Scorecard (`v1.0.0-r32`)

| Verification Gate | Exact Scope | Result |
|---|---|---|
| **GitHub Actions CI Matrix (`Build` `53279415111`)** | `Install script`, `Browser tests`, `Online update integration` (`23.05.6` & `24.10.8`), `SDK x86_64-24.10.8 (.ipk)`, `SDK x86_64-25.12.6 (.apk + sign)`, `Publish release`, `Pages` (`53280077881`) | **6 / 6 Jobs + Pages Green** |
| **Static Build & Syntax Checks** | `build-css.py --check`, `gen-i18n.py --check`, `check-version.sh`, `node --check` | **4 / 4 Passed** |
| **Playwright Headless Suite (`npm run test:browser`)** | Source + minified builds, responsive (`390px` / tablet / desktop), `r25–r31`, topology, speeds | **64 / 64 Passed (0 failed, 0 skipped)** |
| **Unit, Topology, Brand & Backend Suite** | `144 / 144` non-shell JS/ucode checks locally + full Linux shell/container harnesses in Ubuntu CI | **144 / 144 Local · Full Pass in CI** |
| **Dual-Router Live `v1.0.0-r32` Verification (`192.168.0.1` & `192.168.0.2`)** | Signed `.apk` upgrade, Login dynamic version (`v1.0.0-r32`), GitHub pill inward `(22px, 26px)` & brightness, live `Online` parity (`7` vs `7`), Smart TV/Bravia/Fire TV/gaming/appliance matching, zero leaks, zero post-login errors | **`0px` Overflow · `0` Post-Login Errors** |

- **Legal Notice & Disclaimer:** Designed for OpenWrt `23.05 / 24.10 / 25.12` LuCI builds; non-Jio hardware models have not been physically tested by us. All software and scripts are provided **"AS IS" under the [Apache License 2.0](LICENSE)** without warranty or liability of any kind. Always keep a configuration backup (`sysupgrade -b`) before installing packages.

---

## Contributing, Bug Reports & Suggestions Welcome

Carbon Edge is actively maintained in English for everyday OpenWrt users and developers alike:

- **Developers & Bug Hunters:** You are warmly invited to test edge cases, inspect the code, hunt down layout or firmware quirks, and submit fixes or new device/brand signatures — see **[CONTRIBUTING.md](CONTRIBUTING.md)** for local build/test commands and PR guidelines.
- **Suggestions & Ideas:** Found a UI rough edge, missing brand icon, or workflow improvement? Open an [**Issue**](https://github.com/Biraj2004/luci-theme-carbon-edge/issues) or [**Pull Request**](https://github.com/Biraj2004/luci-theme-carbon-edge/pulls) anytime — thoughtful suggestions keep making the project cleaner and better for everyone.

---

## License & Upstream Credits

- **License:** [Apache License 2.0](LICENSE)
- **Original Theme Author & Upstream Repository:** [`mrjoechen/luci-theme-carbon`](https://github.com/mrjoechen/luci-theme-carbon) (forked with full upstream attribution and isolated cleanly under `/luci-static/carbon-edge`)
- **Icons & Vendor OUI Data:** [Simple Icons](https://simpleicons.org) (CC0 1.0) & IEEE MA-L OUI Registry
