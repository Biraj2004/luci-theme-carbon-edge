# Carbon Edge Online Updates

## Overview

Open **Pro → System → Carbon Edge Settings** to inspect the installed theme version, check the latest stable release from `Biraj2004/luci-theme-carbon-edge`, review release notes, and upgrade when installed via native `.apk` or `.ipk` packages.

- First-time package installs require logging out and back in once so newly installed `rpcd` ACL permissions activate.
- Read-only users can inspect status; installing updates requires `luci-theme-carbon-edge-update` write ACL permissions.
- The updater validates SHA-256 checksums, exact file sizes, package names/versions, and (for `.apk`) the bundled public key `/usr/share/carbon-edge/keys/carbon-edge-apk.pem`.
- Router configurations, custom aliases, and appearance preferences in `/etc/config/carbon_edge` are preserved.
- Installs performed via `carbon-edge-install.sh` (including `--trust-key` on OpenWrt `25.12`) support 1-click browser upgrades directly, while legacy `--files` installs are upgraded cleanly by re-running `carbon-edge-install.sh`.

## Upgrading Between Releases (e.g., `v1.0.0-r31` → `v1.0.0-r32`)

Both upgrade paths preserve `/etc/config/carbon_edge` (menu customization, custom device aliases, dashboard layout), custom logos (`/www/luci-static/carbon-edge/custom/`), OLED/appearance state, and all OpenWrt network/Wi-Fi/VPN configs:

1. **Native Package Installs (`.apk`, `.ipk`, or `sh carbon-edge-install.sh` on `23.05 / 24.10 / 25.x`):**
   - Open **Pro → System → Carbon Edge Settings**, review the detected newer release changelog, and click **Update to `<version>`** for a 1-click SHA-256 and key-verified upgrade right from the browser.
2. **File-Copy Installs (`sh carbon-edge-install.sh --files` on `25.12-SNAPSHOT`, e.g., `JIDU-6J01 / JIDU-6J11`):**
   - **Pro → System → Carbon Edge Settings** still notifies you of the newer version and changelog, while disabling the 1-click browser button (`manual_install` notice) because `apk`/`opkg` has no package DB record.
   - Upgrade in seconds over SSH by re-running `--files`:
     ```sh
     curl -fsSL https://github.com/Biraj2004/luci-theme-carbon-edge/releases/latest/download/carbon-edge-install.sh -o /tmp/carbon-edge-install.sh
     sh /tmp/carbon-edge-install.sh --files
     rm -rf /tmp/luci-modulecache /tmp/luci-indexcache* /tmp/carbon-edge-install.sh
     ```
   - *(Note: Running `sh carbon-edge-install.sh` without `--files` on a router with package feeds automatically migrates an existing `--files` setup into a native registered package while preserving custom logos and settings.)*

## Download Mirror (Optional)

By default, updates check `api.github.com` and download packages from GitHub Releases, falling back automatically to the project's GitHub Pages manifest (`updates/latest.json` and `updates/<tag>/`) if GitHub API rate-limits or fails. You can also set an optional `https://` prefix under **Download mirror** (`carbon.update.mirror` in `/etc/config/carbon_edge`). Package hashes and signatures still validate strictly against official release metadata.

## Maintainer Verification

Run `python tests/update-integration.py` (Docker + OpenWrt APK) and `python tests/opkg-update.py` (OpenWrt 23.05/24.10 IPK) to validate signature verification, checksum rejection, lock contention, and mirror/Pages fallbacks.
