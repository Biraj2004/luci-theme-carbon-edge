# Security & Privacy Architecture (`Carbon Edge`)

This document explains how **Carbon Edge** protects router credentials, network privacy, package integrity, and firmware stability so users and security reviewers can independently audit every component.

## 1. Zero Telemetry, Zero Analytics & Client-Side Only UI

- **No tracking or hidden network requests:** Carbon Edge runs zero analytics, zero telemetry beacons, and zero background daemons (`0%` idle router CPU).
- **100% browser-side rendering:** Topology diagrams, `Wi-Fi` and `Temperature` sensor tiles, device brand matching (via bundled [brands.js](htdocs/luci-static/carbon-edge/brands.js)), fuzzy Quick Search (`Ctrl+K`), and Privacy Mask all run locally inside your browser.
- **Native OpenWrt authentication untouched:** Login, password submission, and session expiry (`sessiontime=3600` seconds via `sysauth_http`/`sysauth_https`) are handled exclusively by OpenWrt’s native `uhttpd` and `luci.sauth` — Carbon Edge never intercepts, logs, caches, or transmits router passwords.

## 2. Read-Only Runtime Queries & Minimal `rpcd` Permissions

Carbon Edge isolates its ACLs cleanly under [luci-theme-carbon-edge.json](root/usr/share/rpcd/acl.d/luci-theme-carbon-edge.json) and [luci-theme-carbon-edge-update.json](root/usr/share/rpcd/acl.d/luci-theme-carbon-edge-update.json):

| Service / ACL Scope | Permission Level | What It Reads / Writes |
|---|---|---|
| `luci.carbon_edge_topology` | Read-only `ubus` (`luci-theme-carbon-edge`) | Reads OpenWrt interface states, routes, FDB, `iwinfo`, thermal sysfs sensors (`temp`), DHCP hints, and `/proc/net/arp`. Cannot modify firewall, Wi-Fi, VPN, or WAN config. |
| `luci.carbon_edge_names` | Read (view) / Explicit Write (update ACL) | Stores user-edited device aliases and UI layout preferences strictly inside isolated `/etc/config/carbon_edge` (`256`-entry cap, input-sanitized). |
| `luci.carbon_edge_update` | Authenticated admin (`luci-theme-carbon-edge-update`) | Checks `Biraj2004/luci-theme-carbon-edge` stable releases, verifies SHA-256 checksums, size, package name/version, and APK signature against bundled `/usr/share/carbon-edge/keys/carbon-edge-apk.pem` (using HTTPS TLS validation; never `--allow-untrusted`). |

## 3. Built-In User Privacy & Anti-Misclick Safeguards

- **Privacy Mask (`Privacy` / `Masked` toggle):** Blurs WAN/LAN IPs, gateway addresses, MAC addresses, WireGuard endpoints, and SSIDs client-side before taking screenshots or sharing diagnostics.
- **Press-and-Hold Confirmation (`650 ms`):** Destructive instant actions (**Log out** and **Walk Test → Clear**) require a deliberate `650 ms` hold rather than a single accidental click.

## 4. Verifying Downloaded Packages Before Installation

Every official release publishes `SHA256SUMS` alongside the `.apk`, `.ipk`, `carbon-edge-install.sh`, and public signing key `carbon-edge-apk.pem`:

```sh
# Download SHA256SUMS + your package and verify checksums on Linux/OpenWrt/macOS:
sha256sum -c SHA256SUMS --ignore-missing
```

All source assets are plain text CSS, JavaScript, `ucode`, and POSIX shell scripts inspectable directly in this repository (`scripts/`, `styles/`, `htdocs/`, `root/`, `ucode/`).

## 5. Reporting Security Issues

If you discover a vulnerability or privilege issue in Carbon Edge, please open a GitHub Security Advisory or issue at [**Biraj2004/luci-theme-carbon-edge**](https://github.com/Biraj2004/luci-theme-carbon-edge/security) without posting router passwords, WireGuard private keys, or live WAN IPs.
