## English

### Install

| Firmware | Package manager | File |
|---|---|---|
| OpenWrt / ImmortalWrt 23.05, 24.10 | opkg | `luci-theme-carbon-edge_*_all.ipk` |
| OpenWrt / ImmortalWrt 25.x, snapshot | apk | `luci-theme-carbon-edge-*.apk` |
| Any of the above | apk or opkg | `carbon-edge-install.sh` |

**Upstream attribution.** Forked with full credit from [`mrjoechen/luci-theme-carbon`](https://github.com/mrjoechen/luci-theme-carbon) under Apache License 2.0, installed in an isolated `/luci-static/carbon-edge` namespace so `Bootstrap`, official `Carbon`, and `Carbon Edge` can coexist side-by-side.

**Install script.** Run on the router. Uses `apk`/`opkg` where signed/feed-backed, or add `--files` for direct copy install on OpenWrt 25.12 `apk` systems without custom feeds:

```sh
curl -fsSL -o /tmp/carbon-edge-install.sh https://github.com/@REPOSITORY@/releases/latest/download/carbon-edge-install.sh && sh /tmp/carbon-edge-install.sh
```

Or on OpenWrt 25.12 `apk` without custom signing keys:

```sh
curl -fsSL -o /tmp/carbon-edge-install.sh https://github.com/@REPOSITORY@/releases/latest/download/carbon-edge-install.sh && sh /tmp/carbon-edge-install.sh --files
```

Add `--trust-key` to also trust the key for LuCI package uploads. Switch back anytime via **System → System → Language and Style**, or uninstall cleanly with `sh /tmp/carbon-edge-install.sh uninstall`.

**Upload in LuCI (opkg, 23.05 / 24.10).** Upload `luci-theme-carbon-edge_*_all.ipk` in **System → Software → Upload Package**, or install over SSH with `opkg install`.

**Online updates & settings.** **Pro → System → Carbon Edge Settings** configures logo, layout, Simple/Pro defaults, and update checks. After first install, log out and back in once so `rpcd` ACL permissions take effect.
