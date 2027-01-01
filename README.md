<div align="center">

<img src="htdocs/luci-static/carbon-edge/logo.svg" width="88" height="88" alt="Carbon Edge Logo">

# Carbon Edge (`luci-theme-carbon-edge`)

**Turn OpenWrt into flagship-grade router software — without giving up a single native setting.**

*Zero-compromise OLED glassmorphism · `259.9 KiB` compact `.apk` (`810.6 KiB` installed · `0%` idle router CPU) · Typo-tolerant Quick Search (`Ctrl+K`) · 1-Click Privacy Mask · Live Topology & WireGuard visibility · Phone-first Wi-Fi Walk Test · Instant zero-risk rollback.*

[![Release](https://img.shields.io/github/v/release/Biraj2004/luci-theme-carbon-edge?label=release&color=3b82f6)](https://github.com/Biraj2004/luci-theme-carbon-edge/releases/latest)
[![Build](https://github.com/Biraj2004/luci-theme-carbon-edge/actions/workflows/build.yml/badge.svg)](https://github.com/Biraj2004/luci-theme-carbon-edge/actions/workflows/build.yml)
[![Pages Demo](https://img.shields.io/github/actions/workflow/status/Biraj2004/luci-theme-carbon-edge/pages.yml?label=live%20demo)](https://biraj2004.github.io/luci-theme-carbon-edge/)
[![OpenWrt](https://img.shields.io/badge/OpenWrt-23.05%20%7C%2024.10%20%7C%2025.12-00b5e2)](https://openwrt.org/)
[![License](https://img.shields.io/badge/License-Apache--2.0-green)](LICENSE)

[**Launch Interactive Live Demo**](https://biraj2004.github.io/luci-theme-carbon-edge/) · [**Download Latest Release**](https://github.com/Biraj2004/luci-theme-carbon-edge/releases/latest) · [**Security & Privacy**](SECURITY.md) · [**Size & Footprint**](#size-resource-costing--footprint) · [**Install & Rollback**](#download--step-by-step-installation-guide) · [**Upstream Carbon**](https://github.com/mrjoechen/luci-theme-carbon)

</div>

---

> **Upstream Credit & Safe Isolation:** All core glass-morphism aesthetics, `Simple | Pro` navigation, live SVG `Network topology`, custom client naming, and online updater plumbing originate from **[`mrjoechen/luci-theme-carbon`](https://github.com/mrjoechen/luci-theme-carbon)** under **Apache License 2.0**.  
> **Carbon Edge** runs inside its own isolated namespace (`/luci-static/carbon-edge`, `/etc/config/carbon_edge`, `CarbonEdge`), so **Default LuCI (`Bootstrap`)**, **Official `Carbon`**, and **`Carbon Edge`** stay side-by-side on your router and can be switched or removed in seconds without touching your firewall, Wi-Fi, or VPN settings.

---

## Why Upgrade to Carbon Edge?

Stock OpenWrt gives you carrier-grade networking power inside a dated 2008 table UI — while simplified consumer skins lock half your settings away. **Carbon Edge gives you the modern experience without touching your control:**

- **100% Native LuCI Control — Zero Settings Hidden (`43 / 43` Routes Verified):** Stay in clean **Simple** mode for everyday checks, or switch to **Pro** anytime to access every single OpenWrt page, plugin, and modal (`System`, `Interfaces`, `Wireless`, `DHCP/DNS`, `Firewall`, `SQM QoS`, `PBR Policy Routing`, `Bandwidth Monitor`, `WireGuard`, `Software`, `Attended Sysupgrade`).
- **Tiny Footprint, Zero Background Load (`0%` Idle Router CPU):** Ships as a crisp **`260 KiB` `.apk` (`810.6 KiB` unpacked on router)** with zero background daemons — leaving **`95.1 MiB` (`91%`)** of flash free even alongside `244` installed OpenWrt packages on `OpenWrt 25.12.7`.
- **OLED-First Dark UI That Saves Eyes & Remembers You:** True **OLED Black (`#000`)** enabled out of the box, paired with Carbon's shipping **Light**, **Dark**, and **Auto** themes that persist smoothly across every page transition.
- **Built-In Privacy Protection Before You Share:** One tap on **Privacy** blurs WAN/LAN IPs, MAC addresses, WireGuard endpoints, and Wi-Fi SSIDs right in your browser before you capture screenshots or ask for forum help.
- **Fast Typo-Tolerant Search (`Ctrl+K`) & Accidental-Click Safety:** Jump straight to any setting even with typos (`wireles`, `wirguard`), and stay protected by **`650 ms` hold-to-confirm** barriers on destructive red actions (`Log out`, Walk Test `Clear`).
- **Multi-Sensor Thermals, 62+ Brands & Live Wi-Fi Walk Test:** Displays every hardware thermal sensor side-by-side (`Wi-Fi 1`, `Wi-Fi 0`, `CPU`), recognizes **62+ India & Global brands / 10,387 IEEE OUIs**, adds a read-only **WireGuard VPN** card, and includes a phone-first **Wi-Fi Walk Test** (`2.4 / 5 / 6 GHz` live RSSI & room logging) with `0` UI flicker.
- **Coexists Side-by-Side for Stress-Free Rollback:** Lives cleanly in `/luci-static/carbon-edge`, so **Stock LuCI (`Bootstrap`)** and **Official `Carbon`** remain ready to switch back in one click or one command.

---

## Visual Preview (Captured Live on `JioRouter AX6000 JIDU6J01`)

| Carbon Edge Light (Privacy Mask ON) | Carbon Edge OLED Black (Privacy Mask ON) |
|---|---|
| ![Carbon Edge Light Overview](.github/screenshots/edge-overview-light.png) | ![Carbon Edge OLED Overview](.github/screenshots/edge-overview-oled.png) |

| Single-Screen `100dvh` Login Card | Typo-Tolerant Quick Search (`Ctrl+K`) |
|---|---|
| ![Carbon Edge Login](.github/screenshots/edge-login.png) | ![Carbon Edge Quick Search](.github/screenshots/edge-search.png) |

---

## Size, Resource Costing & Footprint

Carbon Edge executes **zero background daemons** (`0%` idle router CPU overhead) and performs no extra periodic flash writes. Every byte below was measured directly on live hardware (**`JioRouter AX6000 JIDU-6J01`**, official **[OpenWrt `25.12.7` `r33553-be3d18fc70`](https://github.com/openwrt/openwrt/releases/tag/v25.12.7)**, Kernel `6.12.122`, LuCI `26.351.65177`) alongside the **`v1.0.0-r23`** release series:

### Stock LuCI Default (`Bootstrap`) vs `Carbon Edge` (`v1.0.0-r23`)

| Footprint Metric | Stock LuCI Default (`Bootstrap 26.351`) | `Carbon Edge` `.apk` / `.ipk` (Compressed & Minified Live) | `Carbon Edge` `--files` (Unminified Universal Bundle) |
|---|---|---|---|
| **Download Asset Size** | Built into OpenWrt image (`luci-theme-bootstrap`) | **`266,133 B` (`259.9 KiB`)** `.apk` · **`268,169 B` (`261.9 KiB`)** `.ipk` | **`551,527 B` (`538.6 KiB`)** `carbon-edge-install.sh` |
| **Static Web Assets (`/www/luci-static/`)** | **`54,296 B` (`53.0 KiB`)** (`cascade.css` `44.2 KB`, `mobile.css` `7.2 KB`, icons) | **`735,916 B` (`718.7 KiB`)** (`carbon.css` `171.3 KB`, `carbon.js` `167.9 KB`, `brands.js` `92.2 KB`, `topology.js` `53.7 KB`, `edge.js` `32.9 KB`, 12 locales `213.8 KB`, SVG `4.1 KB`) | **`970,693 B` (`947.9 KiB`)** (`carbon.css`, `carbon.js`, `brands.js`, `topology.js`, `edge.js`, 12 locales, SVG) |
| **Templates, Menu, `rpcd`, ACLs, Keys, UCI** | **`7,883 B` (`7.7 KiB`)** (`header/footer/sysauth.ut` + `menu-bootstrap.js`) | **`94,121 B` (`91.9 KiB`)** (`ucode` header/footer, `menu-carbon-edge.js`, Settings UI, `rpcd`, ACLs, keys, UCI) | **`129,813 B` (`126.8 KiB`)** (`htdocs/resources` + `ucode` + `root`) |
| **Total Theme-Only Footprint** | **`62,179 B` (`60.7 KiB` · `apk info`: `62 KiB`)** | **`830,037 B` (`810.6 KiB` = `0.79 MiB`)** *(`+749.9 KiB` net over Bootstrap)* | **`1,100,506 B` (`1.05 MiB`)** *(`+1.01 MiB` net over Bootstrap)* |
| **Shared Core LuCI Base (`luci-base`)** | **`725 KiB`** (shared across all themes) | Shared (unchanged — zero core duplication) | Shared (unchanged — zero core duplication) |
| **Total Router Overlay Flash Used (`/overlay`)** | `~1.3 MiB` clean base | **`9,216 KiB` (`9.0 MiB` = `9%` of `108.9 MiB`; `97,420 KiB` [`95.1 MiB`] free across `244` packages)** | Same (`< 1.1%` of `108.9 MiB` flash for theme files) |
| **Router Memory & Idle CPU (`free -k`)** | `~92 MiB` base RAM, `0%` daemon CPU | **`95,000 KiB` (`92.8 MiB`) used / `348,836 KiB` (`340.7 MiB`) available (`495,664 KiB` total, `0 KiB` swap)** · **`0` daemons (`0%` idle CPU)** | Same (`0%` background daemon overhead) |
| **Browser Runtime (`Overview`, headless Chromium)** | Minimal JS | **`340 ms` page load · `10.58 MB` JS heap · `0.0304–0.072` CLS** | Same |

> [!TIP]
> **Size takeaway:** Even packed with interactive SVG topology, 10,387 IEEE vendor OUIs, 12 languages, fuzzy Quick Search, Privacy Mask, WireGuard card, and Wi-Fi Walk Test, **Carbon Edge** is only a **`259.9 KiB` `.apk`** download (`810.6 KiB` installed minified / `1.05 MiB` `--files`, vs `60.7 KiB` bare-bones `Bootstrap`) — leaving **`95.1 MiB` (`91%`)** of `/overlay` flash free on our `JIDU-6J01` (`OpenWrt 25.12.7`) router with `0%` idle router CPU.

---

## Feature & Quality Matrix: Default LuCI vs Official `Carbon` vs `Carbon Edge`

| Capability | Default `Bootstrap` | Official `Carbon` | `Carbon Edge` (`v1.0.0-r23`) |
|---|---|---|---|
| **100% Native LuCI Settings & Plugins (`Interfaces`, `Wireless`, `Firewall`, `PBR`, `SQM`, `Attended Sysupgrade`)** | Yes (`43/43`) | Yes | **Yes (`43/43` verified in `Pro` mode on `25.12.7`; `Simple` + Quick Search)** |
| **Isolated Coexistence (`/luci-static/carbon-edge`, `/etc/config/carbon_edge`)** | N/A | `/luci-static/carbon` | **Yes — runs alongside Bootstrap & Carbon** |
| **Live SVG Network Topology, Multi-Sensor Thermal & DSA Ports** | No | Single temp (`+2` hidden) | **Yes — shows all sensors (`Wi-Fi 1`, `Wi-Fi 0`, `CPU`), dark Port headers & balanced mobile wrap** |
| **Theme Appearance** | Light only | Light / Dark / Auto | **OLED Black enabled by default + Shipping Light / Dark / Auto toggle** |
| **Bandwidth Monitor (`nlbwmon`) & Text Selection Readability** | Basic | Unreadable white-on-pastel hover (`1.1:1`) | **High-contrast `#0f172a` text & `#1e3a8a` links + responsive `680px` host detail popup** |
| **Privacy Mask (Blur WAN/LAN IPs, MACs, SSIDs)** | No | No | **Yes (Top-bar `Privacy` / `Masked` toggle)** |
| **Typo-Tolerant Quick Search (`Ctrl+K` / Mobile Search)** | No | No | **Yes (Scroll lock, hidden scrollbar, fuzzy match)** |
| **Press-and-Hold Destructive Confirmation (`650ms`)** | Instant click | Instant click | **Yes on `Log out` & Walk Test `Clear`** |
| **Zero-Flicker `Save & Apply ▾`, Tooltips & Layout Stability** | Basic | Popover/hover & async jump, clipped/see-through tooltips | **Zero minimize flash on `Save & Apply`, `scrollbar-gutter: stable` zero horizontal page/modal/toolbar jump, aligned tile baselines, opaque viewport-clamped hover & zone tooltips** |
| **Read-Only WireGuard VPN Card (`wg_pia` + Standby Detection)** | No | No | **Yes (Shows live peers or `Standby` if uplink down)** |
| **Phone-First Wi-Fi Walk Test & AP Roaming Drawer** | No | No | **Yes (`iwinfo` live `dBm` survey + JSON export)** |
| **Device Brand Coverage (India + Global)** | Generic | 35+ brands | **62+ brands / 10,387 IEEE OUIs** |
| **Login Card, Single-Screen Fit & Password Autofill** | Basic text | Basic card | **`100dvh` centered non-scrollable login + 2-line footer + `Carbon Edge` badge + `autocomplete`** |
| **7-Viewport Responsive & Modal Parity (`360px` to `2560px`)** | Table stretches | Clips progress/logs/tooltips | **`8px` modal blur + zero-shift scroll lock, wrapped mobile logs & `nftables` badges, `.cbi-progressbar` fit, tablet table scroll** |

---

## Architecture, Repository Layout & Coexistence

Carbon Edge extends LuCI's native Bootstrap DOM hooks (`#topmenu`, `#indicators`, `#maincontent`, `#tabmenu`) cleanly in-browser, runs zero background daemons, and keeps all source files cleanly organized for easy code & security inspection:

```text
luci-theme-carbon-edge/
├── styles/                     # Modular CSS layers (tokens -> responsive -> carbon-edge overrides)
├── htdocs/luci-static/
│   ├── carbon-edge/            # Built CSS (carbon.css), UI (carbon.js, edge.js, topology.js, brands.js), SVG
│   └── resources/              # Simple/Pro menu adapter (menu-carbon-edge.js) & Settings view
├── ucode/template/themes/      # OpenWrt LuCI ucode header/footer/auth templates (isolated namespace)
├── root/                       # UCI defaults, upgrade keep.d, rpcd scripts & least-privilege ACLs
├── scripts/                    # Deterministic build-css.py, build-demo.py, installer & IPK/APK builders
├── docs/                       # Pure-English install, accounting, update & per-release guides
├── preview/                    # Interactive GitHub Pages static demo (OLED-default, English-only)
├── tests/                      # Unit, integration, OpenWrt ucode, and headless Chromium suites
└── SECURITY.md                 # Zero-telemetry audit, ACL permissions & SHA-256 verification guide
```

```mermaid
flowchart LR
    B["OpenWrt LuCI Core (/cgi-bin/luci/)"] --> T1["Bootstrap Default\n/luci-static/bootstrap (60.7 KiB)"]
    B --> T2["Official Carbon\n/luci-static/carbon"]
    B --> T3["Carbon Edge\n/luci-static/carbon-edge (1.01 MiB --files / 265 KB .apk)"]
    T3 --> U["ucode Templates\nheader.ut / footer.ut / sysauth"]
    T3 --> JS["carbon.js + topology.js + edge.js\n(Read-only RPC + 10,387 OUIs + Search + Walk Test)"]
    T3 --> RPC["rpcd Services\nluci.carbon_edge_topology / names / update"]
```

---

## Download & Step-by-Step Installation Guide

Whether you are new to OpenWrt or upgrading from official Carbon, follow these four safe steps. Nothing overwrites your network, firewall, Wi-Fi, or VPN settings.

### Step 1 — Take a Quick Backup First (Safety Net)

- **Why:** If anything ever goes wrong or you decide to restore your previous configuration cleanly, a backup archive brings back your exact router state in seconds.
- **Via Web UI (Recommended for Beginners):** Go to **System → Backup / Flash Firmware → Generate archive** and save the `.tar.gz` file to your computer.
- **Via SSH:**
  ```sh
  mkdir -p /tmp/backup
  sysupgrade -b /tmp/backup/openwrt-backup-$(date +%F).tar.gz
  uci export luci > /tmp/backup/luci-before.txt
  ```

### Step 2 — Choose What to Download

Open [**Latest Release (`v1.0.0-r27`)**](https://github.com/Biraj2004/luci-theme-carbon-edge/releases/latest) and match the file to your OpenWrt firmware:

| Your Router's OpenWrt Version | Recommended File to Download | Why This Method? |
|---|---|---|
| **OpenWrt `25.12.7` / `25.12-SNAPSHOT`** (`JioRouter AX6000 JIDU-6J01 / 6J11`: `.apk` when feed/signing key is configured, or **`--files`** cleanly) | **`carbon-edge-install.sh`** *(uses `.apk` if `APK_SIGNING_KEY` is signed/available, otherwise safe `--files` copy)* | Installs theme assets cleanly without requiring external unsigned feed keys; preserves all existing settings and custom logos. |
| **OpenWrt `25.x` Stable** (`apk`) | **`luci-theme-carbon-edge-*.apk`** (`~265 KB`) or **`carbon-edge-install.sh`** | Registers cleanly as a native `apk` package (use `carbon-edge-apk.pem` if uploading via LuCI). |
| **OpenWrt `23.05 / 24.10` Stable** (`opkg`) | **`luci-theme-carbon-edge_*_all.ipk`** (`~267 KB`) or **`carbon-edge-install.sh`** | Registers cleanly in `opkg` and supports online one-click updates in **Pro → System → Carbon Edge Settings**. |

> **Optional Integrity Check:** Download `SHA256SUMS` alongside any asset and run `sha256sum -c SHA256SUMS --ignore-missing` before installing.

### Step 3 — Install on Your Router

#### Option A — Universal SSH Installer (Easiest, Works on All Versions)

Connect to your router (`ssh root@192.168.1.1`) and run:

- **On Stable OpenWrt (`23.05 / 24.10 / 25.x`):**
  ```sh
  # Downloads the verified all-in-one installer and sets Carbon Edge as the active theme
  curl -fsSL -o /tmp/carbon-edge-install.sh https://github.com/Biraj2004/luci-theme-carbon-edge/releases/latest/download/carbon-edge-install.sh
  sh /tmp/carbon-edge-install.sh
  ```
- **On OpenWrt `25.12-SNAPSHOT` or `25.12.7` without signed custom APK repos (`JIDU-6J01` / `JIDU-6J11`):**
  ```sh
  # --files copies theme files into isolated /luci-static/carbon-edge without requiring external feeds
  curl -fsSL -o /tmp/carbon-edge-install.sh https://github.com/Biraj2004/luci-theme-carbon-edge/releases/latest/download/carbon-edge-install.sh
  sh /tmp/carbon-edge-install.sh --files
  # Clears LuCI's compiled menu/template cache so Carbon Edge templates load immediately
  rm -rf /tmp/luci-modulecache /tmp/luci-indexcache* /tmp/carbon-edge-install.sh
  ```

*(Offline router? Copy `carbon-edge-install.sh` from your PC with `scp -O carbon-edge-install.sh root@192.168.1.1:/tmp/`, then run `sh /tmp/carbon-edge-install.sh --files`.)*

#### Option B — Web Browser Upload (No Terminal Needed on Stable OpenWrt)

1. Open **System → Software → Upload Package...** (`23.05 / 24.10` `.ipk`) or **Software** (`25.x` `.apk` — install `carbon-edge-apk.pem` if prompted).
2. Select your downloaded `.ipk` or `.apk` file and click **Upload & Install**.
3. Go to **System → System → Language and Style → Design** and choose **CarbonEdge**, then click **Save & Apply**.

> [!IMPORTANT]
> **Log out once and log back in** right after installing so OpenWrt applies the new `rpcd` permissions (`uci`, `iwinfo`, thermal sensors, `CarbonEdge` device names).

### Step 4 — Upgrading to New Releases Later (e.g. `v1.0.0-r27` → `v1.0.0-r28+`)

How your users upgrade depends on how they originally installed Carbon Edge — **both paths preserve `/etc/config/carbon_edge`, custom device names, custom logos, menu customizations, OLED preference, and all router settings (`100%` untouched):**

1. **Installed via Native `.apk` / `.ipk` or Standard `carbon-edge-install.sh` (OpenWrt `23.05 / 24.10 / 25.x`):**
   - **1-Click In-Browser Upgrade (No SSH Needed):** Go to **Pro → System → Carbon Edge Settings**. The built-in updater checks GitHub Releases (with automatic GitHub Pages manifest fallback), verifies SHA-256 + byte size + `.apk` public key signature (`/usr/share/carbon-edge/keys/carbon-edge-apk.pem`), shows the `v1.0.0-r28` release notes, and upgrades cleanly with **Update to 1.0.0-r28**.
   - **Manual Alternative:** Upload the new `.ipk` / `.apk` in **System → Software → Upload Package...** or re-run `sh /tmp/carbon-edge-install.sh`.
2. **Installed via `carbon-edge-install.sh --files` (`JIDU-6J01 / JIDU-6J11`):**
   - **What happens in the UI:** **Pro → System → Carbon Edge Settings** still notifies you that **`v1.0.0-r27`** is available and shows its changelog, while disabling the browser Install button (`manual_install`) because `apk`/`opkg` has no registered package entry in `--files` mode.
   - **How to upgrade (`10 seconds` via SSH):** Re-run the installer's `--files` command — it cleanly replaces theme files while keeping `/www/luci-static/carbon-edge/custom/` logos and `/etc/config/carbon_edge`:
     ```sh
     curl -fsSL https://github.com/Biraj2004/luci-theme-carbon-edge/releases/latest/download/carbon-edge-install.sh -o /tmp/carbon-edge-install.sh
     sh /tmp/carbon-edge-install.sh --files
     rm -rf /tmp/luci-modulecache /tmp/luci-indexcache* /tmp/carbon-edge-install.sh
     ```
   - *(Tip for OpenWrt OS Upgrades `25.12.7` → `25.12.8+`: Before running `System → Attended Sysupgrade` or `owut`, ensure custom directories such as `/opt/scripts` are listed in `/etc/sysupgrade.conf`; after flashing the new OpenWrt release, re-run the 3 lines above if needed to restore Carbon Edge UI files onto the new firmware while preserving all router & Carbon Edge configs.)*

See [docs/online-update.md](docs/online-update.md) for mirror configuration and signature verification details.

### Step 5 — Switch Themes or Uninstall Anytime (Zero Risk)

Because Carbon Edge lives cleanly in `/luci-static/carbon-edge`, **Default LuCI (`Bootstrap`)** and **Official `Carbon`** remain untouched side-by-side:

- **Switch in Web UI:** **System → System → Language and Style → Design** → pick `Bootstrap`, `Carbon`, or `CarbonEdge`.
- **Instant SSH Rollback to Default LuCI (Zero Reboot):**
  ```sh
  uci set luci.main.mediaurlbase='/luci-static/bootstrap'
  uci commit luci
  rm -rf /tmp/luci-indexcache* /tmp/luci-modulecache
  ```
- **Complete Clean Uninstall (Reverts to `Bootstrap` and removes only Carbon Edge files):**
  ```sh
  curl -fsSL -o /tmp/carbon-edge-install.sh https://github.com/Biraj2004/luci-theme-carbon-edge/releases/latest/download/carbon-edge-install.sh
  sh /tmp/carbon-edge-install.sh uninstall
  ```

> [!NOTE]
> **Package search (`System → Software`):** OpenWrt `apk` stores downloaded repository indexes in `/var/cache/apk` (RAM), which clears on reboot. Click **Update lists...** (with WAN internet active) to populate the **Available** tab, or switch directly to the **Installed** tab to search already-installed packages (such as `kmod-usb-net-rndis`).

---

## Privacy, Security Audit & Best Practices

See [SECURITY.md](SECURITY.md) for the complete auditable security & privacy breakdown (zero telemetry/beacons, strict least-privilege `rpcd` ACLs, SHA-256 artifact checks, and native `luci.sauth` authentication).

- **Browser Password Saving & Autofill:** Carbon Edge adds `autocomplete="on"`, `autocomplete="username"`, and `autocomplete="current-password"` onto LuCI's native login form. Access your router at `https://192.168.1.1/cgi-bin/luci/` so Chromium/Brave password managers reliably prompt to save/autofill credentials.
- **Session Lifetime & Logout Behavior:** Upstream OpenWrt (`luci.sauth`) stores an HTTP session cookie (`sysauth_http` / `sysauth_https`) for `sessiontime=3600` seconds (1 hour). Switching tabs or reloading stays signed in cleanly; closing the browser ends session cookies (unless "Continue where you left off" restores session cookies), or press-and-hold **Log out** (`650ms`) to revoke the session immediately on the router.
- **Privacy Mask (`Eye` Icon):** Before sharing screenshots or screen-recordings, click **Privacy** in the top toolbar to blur WAN/LAN IPs, MAC addresses, and Wi-Fi SSIDs client-side.
- **Dynamic Router & Device Naming (No Hardcoding):** Router model and hostname read live via `ubus.call('system', 'board')`; clients merge `/etc/config/carbon_edge` aliases, DHCPv4/v6 leases, host hints, Wi-Fi stations, and `/proc/net/arp` against 10,387 IEEE OUIs.
- **Simple vs Pro Navigation Defaults:** **Carbon Edge Settings** stays hidden from default **Simple** mode (located under **Pro → System → Carbon Edge Settings** and Quick Search), user sidebar edits persist permanently in `/etc/config/carbon_edge`, and **Show detailed status** starts unexpanded by default on Overview.

---

## Tested Hardware, 100% Native Settings Parity Audit & Legal Disclaimer

- **Primary Hardware-Tested Router (`JioRouter AX6000` Series — `JIDU-6J01` / `6101` & `JIDU-6J11`):**
  - **Physically Tested on Hardware (`JIDU-6J01` / `JIDU 6401`):** MediaTek Filogic 830 (`MT7986A` ARMv8 4-core, `483 MiB` usable RAM), running official **[OpenWrt `25.12.7`](https://github.com/openwrt/openwrt/releases/tag/v25.12.7) (`r33553-be3d18fc70`) / Kernel `6.12.122` / LuCI `26.351.65177`** (`9.0 MiB / 108.9 MiB` `/overlay` used = **`9%`**, `95.1 MiB` free; [Official 25.12.7 Downloads](https://downloads.openwrt.org/releases/25.12.7/targets/mediatek/filogic/) · [Jio ToH](https://toh.openwrt.org/?view=normal&brand=jio)).
  - **Snapdragon `JIDU-6J11` (`6111 / 6411 / 6611 / 6711 / 6811 / 6911`) Support (`OpenWrt SNAPSHOT`):** The Qualcomm Snapdragon `IPQ9554` `JIDU-6J11` variants currently require **[Official OpenWrt `SNAPSHOT` (`qualcommbe/ipq95xx`)](https://downloads.openwrt.org/snapshots/targets/qualcommbe/ipq95xx/)** (merged in [PR #26498](https://github.com/openwrt/openwrt/pull/26498); not included in `25.12.7`). Because `SNAPSHOT` omits LuCI by default, pre-bundle `luci` + `luci-ssl` + `owut` via **[OpenWrt Firmware Selector (`SNAPSHOT`)](https://firmware-selector.openwrt.org/?version=SNAPSHOT&target=qualcommbe%2Fipq95xx&id=jiorouter_ax6000-jidu6111)** (choosing your exact SKU) or run `apk update && apk add luci luci-ssl`, and **never cross-flash `6J01` images onto `6J11`**. Once LuCI is running, Carbon Edge renders identically across both families (reading standard OpenWrt `ubus` / `hwmon` / `iwinfo` / `L.cbi` APIs with Qualcomm `ath11k`/`nss` and MediaTek `mt7915` sensor support).

### Device-Specific Parity Audit: Default LuCI (`Bootstrap`) vs `Carbon Edge` (`v1.0.0-r27`)

Carbon Edge never overrides core LuCI form engines (`L.cbi.Map`, `ui.Dropdown`, `uci.apply`) — it styles and organizes them cleanly. Re-audited across **every single active LuCI route** on `OpenWrt 25.12.7` (`192.168.1.1`):

| Audit Dimension | Default LuCI (`Bootstrap`) | `Carbon Edge` (`v1.0.0-r27` `Pro` + `Simple`) | Parity Result |
|---|---|---|---|
| **Satisfied Native LuCI Leaf Routes** | `43` routes (`/admin/menu`) | **`43 / 43` accessible (`28` Pro sidebar links + `9` Simple links + `Ctrl+K` Search, `0` uncovered routes, `0` 404s)** | **`100%` Match** |
| **Native Sections (`Overview` / Settings)** | Native `#view` CBI sections | **`166` rendered sections across all `43` routes (`0` hidden/dropped views)** | **`100%` Match** |
| **Form Fields & Interactive Controls** | Native CBI form fields & inputs | **`215` `.cbi-value` fields · `437` interactive inputs/selects/dropdowns/textareas** | **`100%` Match** |
| **Action Buttons, Tables & Save Bars** | Native actions & tables | **`637` buttons · `122` tables · `21` active `Save & Apply` / `Save` / `Reset` bars** | **`100%` Match** |
| **Deep Edit Modals Tested (Open + Tabs)** | Native LuCI modals | **Wireless (`7` tabs / `153` controls) · Interfaces (`12` tabs / `93` controls) · Firewall Rule (`3` tabs / `163` controls)** | **`100%` Functional** |
| **Live UCI Save → Reload Persist → Revert** | Native UCI commit | **Verified end-to-end (`standard` → `full` → reload persisted → reverted cleanly)** | **Pass (`0` errors)** |
| **Desktop (`1440×900`) & Mobile (`390×844`) Layout** | Native responsive tables | **`0 px` horizontal overflow across `43 / 43` desktop AND `43 / 43` mobile routes** | **`43 / 43` Zero-Clip** |
| **Overview Flicker, CLS & Thermal Parity** | Static page | **Overview CLS `0.072`, `0` `Save & Apply ▾` close flicker, all `3` thermal sensors (`Wi-Fi 1`, `Wi-Fi 0`, `CPU`) visible** | **Pass (`0` flicker)** |

- **7-Viewport Visual & Responsive Coverage:** **`360×800`**, **`390×844`**, **`768×1024`**, **`1024×768`**, **`1440×900`**, **`1920×1080`**, and **`2560×1440`**, plus `177 / 177` JS unit checks and `6 / 6` GitHub Actions CI jobs (`OpenWrt 24.10.8 opkg`, `25.12.6 apk`, `settings-backend` shell, `ucode`, Playwright).
- **Legal Notice & Disclaimer for Other OpenWrt / LEDE Devices:** Compatible by design with OpenWrt `23.05 / 24.10 / 25.12` LuCI builds, **but non-Jio router models have not been physically device-tested by us**. All software and scripts in this repository are provided **"AS IS" under the [Apache License 2.0](LICENSE), without warranty or liability of any kind** (express or implied). Always take a router configuration backup (`sysupgrade -b`) before installing any theme or package and keep the instant rollback command (`uci set luci.main.mediaurlbase='/luci-static/bootstrap' && uci commit luci`) ready.

---

## License & Upstream Credits

- **License:** [Apache License 2.0](LICENSE)
- **Original Theme Author & Upstream Repository:** [`mrjoechen/luci-theme-carbon`](https://github.com/mrjoechen/luci-theme-carbon) (forked with full upstream attribution and isolated cleanly under `/luci-static/carbon-edge`)
- **Icons & Vendor OUI Data:** [Simple Icons](https://simpleicons.org) (CC0 1.0) & IEEE MA-L OUI Registry
