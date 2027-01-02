<div align="center">

<img src="htdocs/luci-static/carbon-edge/logo.svg" width="88" height="88" alt="Carbon Edge Logo">

# Carbon Edge (`luci-theme-carbon-edge`)

**Turn OpenWrt into flagship-grade router software — without giving up a single native setting.**

*OLED glassmorphism · **Under 1 MB uncompressed (`~956 KiB`)** · **`~303 KiB` download** · **`0%` idle CPU** · Live `Online` Parity · Fuzzy Search (`Ctrl+K`) · Privacy Mask · **177 Brands / 12,491 IEEE OUIs** · Safe Instant Rollback.*

[![Release](https://img.shields.io/github/v/release/Biraj2004/luci-theme-carbon-edge?label=release&color=3b82f6)](https://github.com/Biraj2004/luci-theme-carbon-edge/releases/latest)
[![Build](https://github.com/Biraj2004/luci-theme-carbon-edge/actions/workflows/build.yml/badge.svg)](https://github.com/Biraj2004/luci-theme-carbon-edge/actions/workflows/build.yml)
[![Pages Demo](https://img.shields.io/github/actions/workflow/status/Biraj2004/luci-theme-carbon-edge/pages.yml?label=live%20demo)](https://biraj2004.github.io/luci-theme-carbon-edge/)
[![OpenWrt](https://img.shields.io/badge/OpenWrt-23.05%20%7C%2024.10%20%7C%2025.12-00b5e2)](https://openwrt.org/)
[![Longevity](https://img.shields.io/badge/5--Year%20Stability-0%20Idle%20CPU%20%7C%200%20Flash%20Wear-10b981)](#5-year-longevity--safety-summary)
[![License](https://img.shields.io/badge/License-Apache--2.0-green)](LICENSE)

[**Live Demo**](https://biraj2004.github.io/luci-theme-carbon-edge/) · [**Latest Release (`v1.0.0-r32`)**](https://github.com/Biraj2004/luci-theme-carbon-edge/releases/latest) · [**Size & Router Specs**](#size-specs--real-cost-to-your-router) · [**Install Guide**](#install--upgrade-in-2-minutes) · [**Contribute**](CONTRIBUTING.md) · [**Security**](SECURITY.md)

</div>

---

> **Upstream Credit & Safe Isolation:** Core glassmorphism aesthetics, `Simple | Pro` navigation, SVG/Canvas `Network topology`, device naming, and updater plumbing originate from **[`mrjoechen/luci-theme-carbon`](https://github.com/mrjoechen/luci-theme-carbon)** (Apache-2.0).  
> **Carbon Edge** stays completely isolated (`/luci-static/carbon-edge`, `/etc/config/carbon_edge`, `CarbonEdge`), so **Default LuCI (`Bootstrap`)**, **Official `Carbon`**, and **`Carbon Edge`** sit cleanly side-by-side and can be switched or removed in seconds without touching your Wi-Fi, firewall, or VPN setup.

---

## What You Get Over Stock OpenWrt

Stock OpenWrt gives you carrier-grade networking inside a bare 2008 table interface, while most consumer UIs hide advanced features. **Carbon Edge brings a clean consumer dashboard on top of 100% intact OpenWrt controls:**

- **All Native Settings Untouched (`43 / 43` Routes Verified):** Stay in clean **Simple** mode day-to-day, or flip to **Pro** anytime for every OpenWrt page, modal, and plugin (`Interfaces`, `Wireless`, `Firewall`, `SQM`, `PBR`, `WireGuard`, `nlbwmon`, `Attended Sysupgrade`).
- **Under `1 MB` Uncompressed — Zero Idle Cost:** Installs as a **`~303 KiB` `.apk`** (`~309 KiB` `.ipk`, **`~956 KiB` unpacked**, **`< 0.9%`** of a typical `108.9 MiB` router overlay), adds **zero background daemons**, writes **`0 B/s`** at rest, and drops to **`0%` CPU** when your browser tab closes.
- **Accurate Live `Online` & Discovery Filters:** Filter devices by **`Online`** (live netlink `REACHABLE | DELAY | PROBE` + active Wi-Fi/FDB, excluding `STALE` ARP ghosts), **`Wired`**, **Wi-Fi SSIDs** (grouped cleanly by family with `6/5 GHz` before `2.4 GHz`), custom VLANs, and **`VPNLAN`** — synced two-ways with **Network topology**, crisp auto-scroll, persistent sort (`localStorage`), and self-healing session filters (`sessionStorage`).
- **177 Brands, 79 SVG Logos & 12,491 IEEE OUIs:** Auto-identifies smartphones, laptops/desktops, routers, printers, **Smart TVs & streaming sticks** (`Sony Bravia`, `Fire TV`, `Google TV`, `Samsung Tizen`, `LG webOS`, `Mi TV`), **gaming consoles & controllers** (`PS5/DualSense`, `Xbox`, `Switch`, `Steam Deck`, `ROG Ally`, `Razer`, `Meta Quest`), and **appliances & grooming devices** (`Philips OneBlade/Sonicare`, `Braun`, `LG ThinQ`, `SmartThings`, `Daikin`, `Whirlpool`, `Dyson`, `IFB`, `Voltas`).
- **Privacy Mask, Walk Test & Everyday Safety:** Blur IPs, MACs, and WireGuard endpoints in one click before taking screenshots; run a phone-first **Wi-Fi Walk Test** across rooms; jump anywhere with typo-tolerant **Quick Search (`Ctrl+K`)**; and guard accidental clicks with **`650 ms` hold-to-confirm** on **Log out** and **Walk Test → Clear**.

---

## Visual Preview (`v1.0.0-r32`)

| Carbon Edge OLED Black (Live `25.12.7`, Privacy Mask ON) | Carbon Edge Light (Live `25.12.7`, Privacy Mask ON) |
|---|---|
| ![Carbon Edge OLED Overview](.github/screenshots/edge-overview-oled.png) | ![Carbon Edge Light Overview](.github/screenshots/edge-overview-light.png) |

| Discovered Devices (Filter Pills, Sort & 12k+ OUIs) | Single-Screen `100dvh` Login (`OpenWrt 25.12.7`) |
|---|---|
| ![Carbon Edge Discovered Devices](.github/screenshots/edge-devices-oled.png) | ![Carbon Edge Login](.github/screenshots/edge-login.png) |

| Typo-Tolerant Quick Search (`Ctrl+K` → `wirguard`) | Responsive, Zero-Overflow Design |
|---|---|
| ![Carbon Edge Quick Search](.github/screenshots/edge-search.png) | *Zero horizontal overflow (`0px`) and crisp `thin` scrollbars across phones (`390px`), tablets (`768px`), laptops, and full-width desktops (`1920×1080`).* |

---

## Size, Specs & Real Cost to Your Router

Measured directly on live dual-router **`JioRouter AX6000 JIDU-6J01`** hardware running official **[OpenWrt `25.12.7`](https://github.com/openwrt/openwrt/releases/tag/v25.12.7)** + **`Carbon Edge v1.0.0-r32`**:

### 1. Stock LuCI (`Bootstrap`) vs `Carbon Edge v1.0.0-r32`

| Metric | Stock LuCI (`Bootstrap`) | `Carbon Edge v1.0.0-r32` |
|---|---|---|
| **Download Size** | Built into OpenWrt image | **`~303 KiB`** `.apk` · **`~309 KiB`** `.ipk` (`932 KiB` all-in-one installer) |
| **Total Unpacked Size on Router** | **`~62 KiB`** (`10` files) | **Under `1 MB` (`~956 KiB` / `979,247 B`, `36` files)** |
| **Shared Core (`luci-base`)** | `~725 KiB` (shared) | Shared as-is (`0` duplicate core files) |
| **Flash Usage on `JIDU-6J01` (`108.9 MiB` `/overlay`)** | Base firmware | **`< 0.9%` flash overhead** (`r1`: `91.6 MiB` free · `r2`: `93.3 MiB` free) |
| **Router Idle CPU & RAM Cost** | `0` daemons · `0%` idle CPU | **`0` daemons · `0.00` idle load · `333–351+ MiB` free RAM** |

*(Asset breakdown: `carbon.css` `179.1 KiB`, `brands.js` `173.5 KiB`, `carbon.js` `173.5 KiB`, `topology.js` `53.3 KiB`, `edge.js` `35.5 KiB`, `12` language packs `208.0 KiB`, `logo.svg` `4.0 KiB`, plus `~137 KiB` for templates, menu, ACLs, signing key, and `rpcd` helpers.)*

### 2. Which Routers Are Good to Go?

| Router Hardware Class | Typical Devices | Verdict | Notes |
|---|---|---|---|
| **Tight `16 MB` SPI-NOR Flash** (`< 2 MiB` free `/overlay`) | Older entry-level `ath79` / `ramips` | **Optional / Tight** | Needs **`>= 1.2 MiB` free `/overlay`**. If space is tight, keep stock `Bootstrap` (`~62 KiB`) so upgrades never run out of flash. |
| **`32–64 MB` Flash, `128–256 MB` RAM** | Mid-range AC/AX (`mt7621`, `ipq40xx`) | **Smooth (Recommended)** | Plenty of room alongside WireGuard, SQM, and adblock. |
| **`128 MB+` NAND Flash, `512 MB+` RAM / x86** | **`JIDU-6J01`**, **`JIDU-6J11`**, `Filogic 830`, NanoPi, x86 | **Effortless (`< 0.9%` flash)** | Verified on both **`JIDU-6J01`** nodes with **`91–93 MiB` free flash** and `0.00` 15m load. |

- **Software Requirements:** OpenWrt / ImmortalWrt **`23.05+`**, **`24.10+`**, or **`25.12+`** with `luci-base`, `curl`, `ca-bundle`, and `rpcd-mod-ucode`.

---

## Feature Comparison

| Feature | Stock `Bootstrap` | Official `Carbon` | `Carbon Edge` (`v1.0.0-r32`) |
|---|---|---|---|
| **Full Native LuCI Settings & Plugins** | Yes (`43/43`) | Yes | **Yes (`43/43` in `Pro` mode + `Simple` + `Ctrl+K` Search)** |
| **OLED Black Default & Width Toggle** | Light only | Light / Dark / Auto | **OLED default + Light/Dark/Auto + `Standard` / `Full` width** |
| **Discovery Filter Order, Live `Online` & Persistence** | Basic table | Topology click only | **Direct `Online` / `Wired` / SSID / `VPNLAN` pills synced with Topology · Saved Sort & Session Filter** |
| **Device Recognition & Associated Stations** | Raw text | 35+ brands, height jumps | **177 brands / 79 SVG icons / 12,491 OUIs (TVs, consoles, appliances), `0px` poll shift, custom host aliases** |
| **Privacy, Passwords, Thermals & Diagnostics** | Minimal | Single temp | **1-click Privacy Mask, SVG Eye password toggles, all CPU/Wi-Fi thermals, WireGuard card, Wi-Fi Walk Test** |
| **Signed 1-Click Updates (`25.12` `apk` & `opkg`)** | N/A | Upstream only | **First-party ECDSA P-256 signed `.apk` + `.ipk` in `Carbon Edge Settings`** |

---

## 5-Year Longevity & Safety Summary

- **Zero Flash Wear & Zero Logs:** Nothing runs when the browser is closed. `/etc/config/carbon_edge` (`< 1 KiB`, capped at `256` custom device entries) only writes when you explicitly click Save or Reset; updater scratch files live strictly in RAM (`/tmp`).
- **Signed Native Verification:** Official `.apk` packages are verified against bundled `/usr/share/carbon-edge/keys/carbon-edge-apk.pem` (`SHA-256: 161cfcc1795cbd30fc8e9e80617ece32f5505e6a6e7a641635a8b885070733fa`) and `SHA256SUMS`.
- **Keep Multi-Router Roles Separate:** If you run a primary gateway (`WireGuard`, `PBR`, `dnsmasq-full`) plus an AP/mesh node (`relayd`, `wpad-mesh-openssl`), keep shared UI packages matched and **never restore one router's full `/etc` backup onto the other** (their IPs, WAN/DHCP roles, and conflicting Wi-Fi/DNS packages differ).
- **Quick Reminders:** Click **Privacy** before sharing screenshots, and **log out & back in once** after a fresh install so `rpcd` loads new ACL permissions.

---

## Install & Upgrade in 2 Minutes

> **Never installed an OpenWrt theme before? Don't worry.** Everything lives in its own isolated folder — you cannot break Wi-Fi, firewall, or router boot, and you can switch back to Stock LuCI in two clicks at any time.

### Step 1 — Take a 10-Second Backup (Recommended Safety Net)

Before adding anything new to your router:
1. Open your router dashboard (**System → Backup / Flash Firmware**).
2. Click **Generate archive** to download a `.tar.gz` backup to your computer. *(Optional via SSH: `sysupgrade -b /tmp/backup.tar.gz`)*

---

### Step 2 — Install Carbon Edge (Pick Either Method)

#### Method A — 1-Command SSH Install *(Easiest & Recommended — Works on OpenWrt 23.05, 24.10 & 25.12)*

1. Open **Terminal** (Mac/Linux) or **PowerShell / Command Prompt** (Windows) and log into your router (replace `192.168.1.1` with your router's IP if different):
   ```sh
   ssh root@192.168.1.1
   ```
   Enter your router admin password when prompted *(nothing shows as you type — press Enter)*.
2. Copy and paste these two lines into your terminal and press **Enter**:
   ```sh
   curl -fsSL -o /tmp/carbon-edge-install.sh https://github.com/Biraj2004/luci-theme-carbon-edge/releases/latest/download/carbon-edge-install.sh
   sh /tmp/carbon-edge-install.sh --trust-key
   ```
   *(Running a snapshot / custom ROM without working package feeds? Replace `--trust-key` with `--files`.)*
3. **Final step:** Refresh your router browser tab, then **Log out and Log back in once** so OpenWrt activates the new Carbon Edge permissions and icons.
   - If your screen still shows the old blue theme, go to **System → System → Language and Style → Design**, pick **`CarbonEdge`**, and click **Save & Apply**.

---

#### Method B — Graphical Browser Upload *(Zero Terminal Needed)*

1. Check your OpenWrt version at the bottom of your router login page (or **Status → Overview**):
   - **If you are on OpenWrt `25.12+` (`.apk`):**
     1. From [**Latest Release (`v1.0.0-r32`)**](https://github.com/Biraj2004/luci-theme-carbon-edge/releases/latest), download **both** `luci-theme-carbon-edge-1.0.0-r32.apk` and `carbon-edge-apk.pem`.
     2. In your router UI, go to **System → Administration → Repo Public Keys** (switch to **Pro** if hidden), paste the entire text of `carbon-edge-apk.pem`, and click **Add key** *(this lets OpenWrt verify signed Carbon Edge packages)*.
   - **If you are on OpenWrt `23.05` or `24.10` (`.ipk`):**
     1. Download only `luci-theme-carbon-edge_1.0.0-r32_all.ipk` from [**Latest Release (`v1.0.0-r32`)**](https://github.com/Biraj2004/luci-theme-carbon-edge/releases/latest) *(no key needed)*.
2. Open **System → Software → Upload Package…**, select your downloaded `.apk` or `.ipk` file, and click **Install**.
3. Go to **System → System → Language and Style → Design**, choose **`CarbonEdge`**, and click **Save & Apply**.
4. **Log out and Log back in once** so all live tiles and device naming menus load cleanly.

---

### Step 3 — How to Update Later *(Keeps All Settings & Device Names)*

- **If you installed via Method B or Method A (`--trust-key`):**
  1. In your router UI, switch to **Pro** mode (top-left) and open **System → Carbon Edge Settings**.
  2. Scroll to **Updates** and click **Check for updates**.
  3. Whenever a new version appears, click **Install update** and reload — OpenWrt automatically checks the SHA-256 hash and cryptographic signature before installing. Your custom device names, uploaded logo, layout, Wi-Fi, and firewall configs are all preserved.
- **If you installed via `--files` (snapshot routers):**
  - **System → Carbon Edge Settings** will still notify you of new releases! To upgrade, simply run the 2 SSH lines with `--files` and clear LuCI's cache:
    ```sh
    curl -fsSL -o /tmp/carbon-edge-install.sh https://github.com/Biraj2004/luci-theme-carbon-edge/releases/latest/download/carbon-edge-install.sh
    sh /tmp/carbon-edge-install.sh --files
    rm -rf /tmp/luci-modulecache /tmp/luci-indexcache* /tmp/carbon-edge-install.sh
    ```

*(Detailed guides: [docs/online-update.md](docs/online-update.md) · [docs/apk-install.md](docs/apk-install.md) · [docs/apk-signing.md](docs/apk-signing.md) · [docs/device-traffic.md](docs/device-traffic.md))*

---

### Need to Switch Back or Uninstall?

- **Switch back to Stock LuCI in 2 clicks (keeps Carbon Edge installed):** Go to **System → System → Language and Style → Design**, select **`Bootstrap`**, and click **Save & Apply** *(or via SSH: `uci set luci.main.mediaurlbase='/luci-static/bootstrap' && uci commit luci`)*.
- **Remove Carbon Edge completely (keeps all Wi-Fi, LAN & firewall configs untouched):**
  ```sh
  curl -fsSL -o /tmp/carbon-edge-install.sh https://github.com/Biraj2004/luci-theme-carbon-edge/releases/latest/download/carbon-edge-install.sh
  sh /tmp/carbon-edge-install.sh uninstall
  ```

---

## Architecture, Hardware Testing & CI Scorecard

<p align="center">
  <img src=".github/diagrams/architecture.svg" alt="Carbon Edge Zero-Daemon Isolated Architecture" width="100%">
</p>

```text
luci-theme-carbon-edge/
├── styles/                     # Modular CSS layers -> compiled cleanly to htdocs/.../carbon.css
├── htdocs/luci-static/         # carbon.js, topology.js, edge.js, brands.js (12,491 OUIs), 12 i18n packs & menu adapter
├── ucode/template/themes/      # OpenWrt LuCI ucode header/footer templates (isolated namespace)
├── root/                       # UCI defaults, upgrade keep.d, read-only/bounded rpcd plugins & ACLs
├── scripts/                    # build-css.py, gen-i18n.py, gen-brands.py, minify.mjs & installers
├── docs/ & preview/            # English docs, per-release changelogs & GitHub Pages interactive demo
└── tests/                      # 145 JS/ucode tests, OpenWrt container/SDK harnesses & 65 Playwright browser tests
```

- **Physically Verified Hardware:** Dual **`JioRouter AX6000 JIDU-6J01`** nodes (`MT7986A`, `OpenWrt 25.12.7` / Kernel `6.12.122`). Also supports **`JIDU-6J11`** (`ipq95xx`) via standard OpenWrt LuCI builds — never cross-flash `6J01` images onto `6J11`.
- **Latest Verification (`v1.0.0-r32` / `16362f1`):**
  - **GitHub Actions (`Build` `53289424347`):** **All CI Jobs Green** (`Install script`, `Browser tests`, `Online update integration` on `23.05.6` & `24.10.8`, `SDK 24.10.8`, `SDK 25.12.6` + APK signing) + **`Pages` (`53289424331`) Green**.
  - **Local & Live Checks:** `145 / 145` JS unit/topology checks + `65 / 65` Playwright tests passed + live dual-router audit across `192.168.0.1` & `192.168.0.2` (`v1.0.0-r32`) and multi-screen live GitHub Pages audit (`0px` overflow, `0` leaks, `0` errors).
- **Legal Disclaimer:** Provided **"AS IS" under [Apache License 2.0](LICENSE)** without warranty; always keep a router backup before installing packages.

---

## Release History Highlights (`r1 → r32`)

- **`r32` (Current):** Case-insensitive OUI matching (`SONY Visual Products Inc.`, `HISENSE`, `SHARP`, `TOSHIBA`, `TCL`, `PANASONIC`), **177 brands / 79 SVG icons / 12,491 OUIs** (Smart TVs, gaming consoles/controllers, home appliances & grooming), neutral `square` unknown-device fallback, and refined GitHub link spacing & brightness.
- **`r31`:** Netlink `Online` parity (`luci.carbon_edge_topology/neigh`), rule-based filter order (`All → Online → Wired → Regular SSIDs (6/5 GHz > 2.4 GHz) → VPN SSIDs → VLANs → VPNLAN`), and zero-peek Topology auto-scroll clearance.
- **`r25–r30`:** First-party ECDSA P-256 signed `.apk` updates, Router icon + zero-shift Associated Stations + animated Eye password toggles + persistent Sort & self-healing Session Filters.
- **`r17–r24`:** Phone-first **Wi-Fi Walk Test**, multi-sensor thermals, WireGuard card, viewport-clamped tooltips, and typo-tolerant Quick Search (`Ctrl+K`).

---

## Contributing, Bug Reports & Suggestions Welcome

Carbon Edge is built in clear, documented English for both everyday router users and developers:

- **Developers & Bug Hunters:** You are warmly welcome to test edge cases, inspect the code, hunt down layout or firmware bugs, and send improvements so this project grows even more refined — read **[CONTRIBUTING.md](CONTRIBUTING.md)** for local build/test commands and PR steps.
- **Suggestions & Feedback:** Spotted a UI quirk, missing TV/console/appliance brand, or usability idea? Open an [**Issue**](https://github.com/Biraj2004/luci-theme-carbon-edge/issues) or [**Pull Request**](https://github.com/Biraj2004/luci-theme-carbon-edge/pulls) anytime.

---

## License & Upstream Credits

- **License:** [Apache License 2.0](LICENSE) · **Security Audit:** [SECURITY.md](SECURITY.md)
- **Original Upstream Project:** [`mrjoechen/luci-theme-carbon`](https://github.com/mrjoechen/luci-theme-carbon)
- **Brand Icons & MAC Registry:** [Simple Icons](https://simpleicons.org) (CC0 1.0) & IEEE MA-L OUI Registry
