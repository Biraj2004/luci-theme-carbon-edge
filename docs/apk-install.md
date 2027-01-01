# APK Installation & Signature Verification

The simplest installation path is the release asset `carbon-edge-install.sh`: it embeds the release package and public key, verifies integrity, and installs cleanly (`--files` copies theme files directly on OpenWrt 25.12 snapshot routers without custom feeds, while `--trust-key` imports the public key into `/etc/apk/keys`).

The steps below apply to manual APK uploads through LuCI.

## Uploading Signed APKs via LuCI

1. Download `carbon-edge-apk.pem` and `luci-theme-carbon-edge-*.apk` from [Releases](https://github.com/Biraj2004/luci-theme-carbon-edge/releases/latest) (`keys/carbon-edge-apk.pem` is also tracked in the repository).
2. Switch to **Pro** mode and open **System → Administration → Repo Public Keys** (if provided by your firmware). Paste the full contents of `carbon-edge-apk.pem` and click **Add key** (this is separate from SSH authorized keys).
3. Open **System → Software → Upload Package**, upload the `.apk`, and install.
4. Refresh and log out/back in once so `rpcd` ACL permissions reload.

## One-Time SSH Public Key Import (Older LuCI Builds)

Expected public key SHA-256 (`keys/carbon-edge-apk.pem`):

```text
161cfcc1795cbd30fc8e9e80617ece32f5505e6a6e7a641635a8b885070733fa
```

If your firmware lacks a **Repo Public Keys** view, verify the key's SHA-256 over SSH before adding it to `/etc/apk/keys`:

```sh
(
  set -eu
  key=/tmp/carbon-edge-apk.pem
  wget -O "$key" https://github.com/Biraj2004/luci-theme-carbon-edge/releases/latest/download/carbon-edge-apk.pem
  mkdir -p /etc/apk/keys
  cp "$key" /etc/apk/keys/carbon-edge-apk.pem
  chmod 644 /etc/apk/keys/carbon-edge-apk.pem
)
```

Add `/etc/apk/keys/carbon-edge-apk.pem` to **System → Backup / Flash Firmware → Configuration** to retain it across firmware sysupgrades. Deleting this file revokes trust for Carbon Edge uploads without affecting official OpenWrt keys.

## Troubleshooting

- **`UNTRUSTED signature`:** Ensure you uploaded an official signed release `.apk` (not a raw build artifact) and imported `carbon-edge-apk.pem`.
- **`wget: exited with error 4` / `packages.adb: unexpected end of file`:** Firmware package index download failed (unrelated to Carbon Edge signing). Verify router WAN connectivity, DNS, system clock, and OpenWrt version feeds under **System → Software → Update lists...**.
- **Offline install with dependencies already present:** `apk add --repositories-file /dev/null /tmp/luci-theme-carbon-edge-*.apk` skips remote feeds while retaining local package verification.

## References

- [LuCI public-key management](https://github.com/openwrt/luci/blob/master/modules/luci-mod-system/htdocs/luci-static/resources/view/system/repokeys.js)
- [APK v3 signing](https://github.com/alpinelinux/apk-tools/blob/master/doc/apk-adbsign.8.scd)
- [APK trust directories and options](https://github.com/alpinelinux/apk-tools/blob/master/doc/apk.8.scd)
