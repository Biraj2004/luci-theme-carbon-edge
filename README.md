# Carbon Edge (`luci-theme-carbon-edge`)

**Carbon Edge** is an enhanced, English-first OpenWrt LuCI theme fork based on [`mrjoechen/luci-theme-carbon`](https://github.com/mrjoechen/luci-theme-carbon) (Apache License 2.0), tailored for power-user OpenWrt 23.05 / 24.10 / 25.12 routers (tested on **JioRouter AX6000 `JIDU 6401` / `JIDU6J01`**) with zero background daemons and zero flash wear.

> **Upstream Credit:** All core glass-morphism design, `Simple | Pro` sidebar, `Network topology` engine, custom device naming, and updater architecture come from **[mrjoechen/luci-theme-carbon](https://github.com/mrjoechen/luci-theme-carbon)**. Carbon Edge extends it in an isolated `/luci-static/carbon-edge` namespace so **Default (`Bootstrap`)**, **Official `Carbon`**, and **`Carbon Edge`** can coexist side-by-side without conflicts.

---

## What Carbon Edge Adds

- **Isolated Coexistence Namespace (`/luci-static/carbon-edge`, `/etc/config/carbon_edge`, `CarbonEdge`):** Install alongside `Bootstrap` and official `luci-theme-carbon`; switch themes anytime in **System → System → Language and Style** or uninstall cleanly.
- **Enhanced Login Card:** Displays a clean `Carbon Edge` badge, hostname, hardware model, and OpenWrt version strip while keeping LuCI's native authentication form intact.
- **Expanded Device Brand Coverage (62 Brands, 10,387 IEEE OUI Prefixes):** Preserves all original Carbon brands and adds Indian & global coverage including **Jio**, **Airtel**, **Motorola**, **Nothing**, **Nokia**, **boAt**, **Noise**, **Acer**, **MSI**, **GL.iNet**, **NETGEAR**, **D-Link**, **Tenda**, **Mercusys**, **MikroTik**, **Hikvision**, **Dahua**, **Epson**, **Canon**, **Brother**, **Panasonic**, **Sonos**, **QNAP**, **Shelly**, and **Tuya**.
- **Quick Search (`Ctrl+K` / Mobile Search Button):** Typo-tolerant, spelling-normalized fuzzy command palette across all LuCI pages, actions, and live connected devices, with background scroll lock and hidden scrollbars.
- **Default Carbon + OLED Black & Privacy Mask:** Preserves Carbon's shipping Light/Dark appearance as default with an optional **OLED Black** toggle, plus a top-bar **Privacy Mask** (eye icon) to blur WAN/LAN IPs, MACs, and Wi-Fi SSIDs for safe screenshots.
- **Hold-to-Confirm Red Actions & Red Close Accents:** Requires a `650ms` press-and-hold (with sweeping progress bar) on destructive red actions (`Log out`, `Clear`, `Restore default`) to prevent accidental clicks, paired with consistent red-accented close buttons.
- **Read-Only WireGuard VPN Card:** Displays active WireGuard tunnels (`luci.wireguard.getWgInstances`), peer endpoints, latest handshake age, and RX/TX totals (automatically hidden if no WireGuard tunnels exist).
- **Phone-First Wi-Fi Walk Test:** Live browser-only `iwinfo` polling inside a mobile bottom-sheet to log room-by-room `dBm`, band, PHY rate, and **AP/mesh BSSID roaming**.
- **Upstream Carbon Bugfixes Included:**
  - `#43` Ignore loopback, non-unicast, and policy-table routes for WAN IP / online state.
  - `#40` `mwan3` overview & status compatibility.
  - `#45` Scoped fallback CSS for settings page when another theme is active.
  - `#46` Empty-poll grace debounce to prevent transient `Offline` flashes.

---

## Install & Rollback

### Offline / Universal Installer (`apk` & `opkg`)

```sh
sh carbon-edge-install.sh --files    # offline copy-install on OpenWrt 25.12 apk systems
sh carbon-edge-install.sh uninstall  # clean removal + auto-revert to Bootstrap
```

### Emergency SSH Theme Revert (Without Uninstalling)

```sh
uci set luci.main.mediaurlbase='/luci-static/bootstrap'
uci commit luci
rm -rf /tmp/luci-indexcache* /tmp/luci-modulecache
```

## License & Attribution

- Licensed under the [Apache License 2.0](LICENSE).
- Based on [`mrjoechen/luci-theme-carbon`](https://github.com/mrjoechen/luci-theme-carbon).
- Brand glyphs: [Simple Icons](https://simpleicons.org) (CC0 1.0); MAC vendor prefixes: IEEE MA-L registry.
