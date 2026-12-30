<div align="center">

<img src="htdocs/luci-static/carbon-edge/logo.svg" width="84" height="84" alt="Carbon Edge Logo">

# Carbon Edge (`luci-theme-carbon-edge`)

**An isolated, glassmorphic, power-user OpenWrt LuCI theme forked with full credit from [`mrjoechen/luci-theme-carbon`](https://github.com/mrjoechen/luci-theme-carbon).**

[![Release](https://img.shields.io/github/v/release/Biraj2004/luci-theme-carbon-edge?label=release&color=3b82f6)](https://github.com/Biraj2004/luci-theme-carbon-edge/releases/latest)
[![Build](https://github.com/Biraj2004/luci-theme-carbon-edge/actions/workflows/build.yml/badge.svg)](https://github.com/Biraj2004/luci-theme-carbon-edge/actions/workflows/build.yml)
[![Pages Demo](https://img.shields.io/github/actions/workflow/status/Biraj2004/luci-theme-carbon-edge/pages.yml?label=live%20demo)](https://biraj2004.github.io/luci-theme-carbon-edge/)
[![OpenWrt](https://img.shields.io/badge/OpenWrt-23.05%20%7C%2024.10%20%7C%2025.12-00b5e2)](https://openwrt.org/)
[![License](https://img.shields.io/badge/License-Apache--2.0-green)](LICENSE)

[**Live Interactive Demo**](https://biraj2004.github.io/luci-theme-carbon-edge/) · [**Latest Release**](https://github.com/Biraj2004/luci-theme-carbon-edge/releases/latest) · [**Install & Rollback**](#install--rollback) · [**Upstream Carbon**](https://github.com/mrjoechen/luci-theme-carbon)

</div>

---

> **Upstream Credit & Attribution:** All core glass-morphism visual design, `Simple | Pro` sidebar, `Network topology` engine, custom device naming, and APK/OPKG online updater architecture are built by **[`mrjoechen/luci-theme-carbon`](https://github.com/mrjoechen/luci-theme-carbon)** under the **Apache License 2.0**.  
> **Carbon Edge** isolates itself cleanly under `/luci-static/carbon-edge`, `/etc/config/carbon_edge`, and `CarbonEdge` so **Default (`Bootstrap`)**, **Official `Carbon`**, and **`Carbon Edge`** can coexist side-by-side on the same router and be switched or removed without conflicts.

---

## Visual Preview (Tested Live on `JioRouter AX6000 JIDU6J01`)

| Carbon Edge Light (Privacy Mask ON) | Carbon Edge OLED Black (Privacy Mask ON) |
|---|---|
| ![Carbon Edge Light Overview](.github/screenshots/edge-overview-light.png) | ![Carbon Edge OLED Overview](.github/screenshots/edge-overview-oled.png) |

| Two-Line Login Card | Typo-Tolerant Quick Search (`Ctrl+K`) |
|---|---|
| ![Carbon Edge Login](.github/screenshots/edge-login.png) | ![Carbon Edge Quick Search](.github/screenshots/edge-search.png) |

---

## Architecture & Coexistence

Carbon Edge extends LuCI's native Bootstrap DOM hooks (`#topmenu`, `#indicators`, `#maincontent`, `#tabmenu`) and runs zero background daemons (zero flash wear).

```mermaid
flowchart LR
    B["OpenWrt LuCI Core (/cgi-bin/luci/)"] --> T1["Bootstrap Default\n/luci-static/bootstrap"]
    B --> T2["Official Carbon\n/luci-static/carbon"]
    B --> T3["Carbon Edge\n/luci-static/carbon-edge\n(/etc/config/carbon_edge)"]
    T3 --> U["ucode Templates\nheader.ut / footer.ut / sysauth"]
    T3 --> JS["carbon.js + topology.js + edge.js\n(Read-only RPC + Brand OUI + Search + Walk Test)"]
    T3 --> RPC["rpcd Services\nluci.carbon_edge_topology / names / update"]
```

### Default LuCI (`Bootstrap`) vs Official `Carbon` vs `Carbon Edge`

| Capability | Default `Bootstrap` | Official `Carbon` | `Carbon Edge` (`1.0.0-r10`) |
|---|---|---|---|
| **100% Native LuCI Settings & Plugins (`Interfaces`, `Wireless`, `Firewall`, `PBR`, etc.)** | Yes | Yes | **Yes (100% preserved + `Pro` mode)** |
| **Isolated Coexistence (`/luci-static/carbon-edge`, `/etc/config/carbon_edge`)** | N/A | `/luci-static/carbon` | **Yes — runs alongside Bootstrap & Carbon (`1.0.0-r10`)** |
| **Live SVG Network Topology, DSA Ports, Multi-Sensor Thermal (`CPU`, `Wi-Fi 0/1`)** | No | Yes | **Yes (verified on MT7986A / `JIDU6J01`)** |
| **Theme Appearance** | Light only | Light / Dark / Auto | **OLED Black enabled by default + Shipping Light / Dark / Auto toggle** |
| **Privacy Mask (Blur WAN/LAN IPs, MACs, SSIDs)** | No | No | **Yes (Top-bar eye button for safe screenshots)** |
| **Typo-Tolerant Quick Search (`Ctrl+K` / Mobile Search)** | No | No | **Yes (Scroll lock, hidden scrollbar, fuzzy match)** |
| **Press-and-Hold Destructive Confirmation (`650ms`)** | Instant click | Instant click | **Yes on `Log out` & Walk Test `Clear` (anti-misclick)** |
| **Read-Only WireGuard VPN Card (`wg_pia` + Standby Detection)** | No | No | **Yes (Shows live peers or `Standby` if uplink down)** |
| **Phone-First Wi-Fi Walk Test & AP Roaming Drawer** | No | No | **Yes (`iwinfo` live `dBm` survey + JSON export)** |
| **Device Brand Coverage (India + Global)** | Generic | 35+ brands | **62+ brands / 10,387 IEEE OUIs (incl. Jio, Airtel, Nothing, boAt, Noise, Nokia, Motorola, MikroTik, GL.iNet, etc.)** |
| **Login Card Attribution & Browser Password Autofill** | Basic text | Basic card | **2-line footer + `Carbon Edge` badge + standard `autocomplete` tags** |
| **Wide Plugin Table Overflow Fix (e.g. PBR Policies) & Mobile Toolbar Wrap** | Table stretches | Table stretches | **Zero horizontal overflow (`overflow-x: auto` scoped) + crisp mobile title** |

---

## Install & Rollback

### 1. Universal Installer (`apk` & `opkg`)

On OpenWrt 23.05 / 24.10 (`opkg`) or 25.x (`apk` with feed dependencies):

```sh
curl -fsSL -o /tmp/carbon-edge-install.sh https://github.com/Biraj2004/luci-theme-carbon-edge/releases/latest/download/carbon-edge-install.sh
sh /tmp/carbon-edge-install.sh
```

On **OpenWrt 25.12-SNAPSHOT** routers without custom signed feeds (such as `JioRouter AX6000 JIDU6J01`), use `--files` mode:

```sh
curl -fsSL -o /tmp/carbon-edge-install.sh https://github.com/Biraj2004/luci-theme-carbon-edge/releases/latest/download/carbon-edge-install.sh
sh /tmp/carbon-edge-install.sh --files
rm -rf /tmp/luci-modulecache /tmp/luci-indexcache
```

Log out once and log back in so `rpcd` ACL permissions take effect immediately.

### 2. Package Upload in LuCI

Download the release asset matching your firmware from [**Releases**](https://github.com/Biraj2004/luci-theme-carbon-edge/releases/latest):
- **OpenWrt 23.05 / 24.10 (`opkg`):** `luci-theme-carbon-edge_*_all.ipk`
- **OpenWrt 25.x (`apk`):** `luci-theme-carbon-edge-*.apk` (optional `--trust-key` for LuCI upload verification)

### 3. Switch Themes or Uninstall Cleanly Anytime

- Switch in UI: **System → System → Language and Style → Design** (`Bootstrap` / `Carbon` / `Carbon Edge`).
- Clean uninstall (automatically reverts active theme to `Bootstrap`):
  ```sh
  sh /tmp/carbon-edge-install.sh uninstall
  ```
- Emergency SSH fallback (keeps files installed, activates `Bootstrap` immediately):
  ```sh
  uci set luci.main.mediaurlbase='/luci-static/bootstrap'
  uci commit luci
  rm -rf /tmp/luci-indexcache* /tmp/luci-modulecache
  ```

---

## Privacy, Session Security & Browser Best Practices

- **Browser Password Saving & Autofill:** Carbon Edge adds `autocomplete="on"`, `autocomplete="username"`, and `autocomplete="current-password"` onto LuCI's native login form. Note that Chromium/Brave restricts automatic Password Manager save prompts on unencrypted `http://` IP URLs — access your router at `https://192.168.1.1/cgi-bin/luci/` for reliable Save Password & autofill prompts.
- **Session Lifetime & Logout Behavior:** Upstream OpenWrt (`luci.sauth`) stores an HTTP session cookie (`sysauth_http` / `sysauth_https`) for `sessiontime=3600` seconds (1 hour). Switching browser tabs or refreshing keeps you signed in cleanly; closing all browser windows ends session cookies (unless Brave/Chrome "Continue where you left off" restores session cookies), or press-and-hold **Log out** (`650ms`) to explicitly revoke the session immediately via `luci.sauth`.
- **Privacy Mask (`Eye` Icon):** Before sharing screenshots or screen-recordings, click **Privacy** in the top toolbar to blur WAN/LAN IPs, MAC addresses, and Wi-Fi SSIDs client-side.

---

## Verified Test Coverage

- **Unit & Integration Tests:** IEEE OUI/brand resolution, CSS build parity, i18n checks (`gen-i18n.py --check`), `settings-backend` RPC validation, `topology` routing/switch state, and hold-confirm/search normalization (`tests/*.test.js`).
- **Real OpenWrt SDK & Container Tests:** Automated GitHub Actions builds against OpenWrt `24.10.8` (`opkg`) and `25.12.6` (`apk`), online update checks, and headless Playwright browser suite (`60/60` tests).
- **Real Hardware Verification:** Audited live across Desktop (`1440×900`), Tablet (`768×1024`, `1024×768`), and Mobile (`390×844`) viewports on `JioRouter AX6000 JIDU6J01` (`OpenWrt 25.12-SNAPSHOT`, MediaTek Filogic `MT7986A`).

---

## License & Credits

- **License:** [Apache License 2.0](LICENSE)
- **Upstream Theme:** [`mrjoechen/luci-theme-carbon`](https://github.com/mrjoechen/luci-theme-carbon)
- **Icons & Vendor Registry:** [Simple Icons](https://simpleicons.org) (CC0 1.0) & IEEE MA-L OUI Registry
