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

Add `--trust-key` to also trust the key for LuCI package uploads. Uninstall anytime with `sh /tmp/carbon-edge-install.sh uninstall`.

**Upload in LuCI (opkg, 23.05 / 24.10).** Upload `luci-theme-carbon-edge_*_all.ipk` in System → Software → Upload Package, or install over SSH with `opkg install`.

**Online updates & settings.** System → Carbon Edge Settings configures logo, layout, Simple/Pro defaults, and update checks. After first install, log out and back in once so ACL permissions take effect.

## 简体中文

### 安装

| 固件 | 包管理器 | 文件 |
|---|---|---|
| OpenWrt / ImmortalWrt 23.05、24.10 | opkg | `luci-theme-carbon-edge_*_all.ipk` |
| OpenWrt / ImmortalWrt 25.x、snapshot | apk | `luci-theme-carbon-edge-*.apk` |
| 以上任意固件 | apk 或 opkg | `carbon-edge-install.sh` |

**安装脚本。** 在路由器上执行（OpenWrt 25.12 无自定义软件源签名时可加 `--files`）：

```sh
curl -fsSL -o /tmp/carbon-edge-install.sh https://github.com/@REPOSITORY@/releases/latest/download/carbon-edge-install.sh && sh /tmp/carbon-edge-install.sh --files
```

首次安装后请退出并重新登录一次，使权限生效。
