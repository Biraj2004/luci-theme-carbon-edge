# Carbon Edge Online Updates

## Overview

Open **Pro → System → Carbon Edge Settings** to inspect the installed theme version, check the latest stable release from `Biraj2004/luci-theme-carbon-edge`, review release notes, and upgrade when installed via native `.apk` or `.ipk` packages.

- First-time package installs require logging out and back in once so newly installed `rpcd` ACL permissions activate.
- Read-only users can inspect status; installing updates requires `luci-theme-carbon-edge-update` write ACL permissions.
- The updater validates SHA-256 checksums, exact file sizes, package names/versions, and (for `.apk`) the bundled public key `/usr/share/carbon-edge/keys/carbon-edge-apk.pem`.
- Router configurations, custom aliases, and appearance preferences in `/etc/config/carbon_edge` are preserved.
- Installs performed via `carbon-edge-install.sh --files` (common on OpenWrt 25.12-SNAPSHOT without signed custom feeds) are upgraded cleanly by re-running `sh /tmp/carbon-edge-install.sh --files`.

## Download Mirror (Optional)

By default, updates check `api.github.com` and download packages from GitHub Releases, falling back automatically to the project's GitHub Pages manifest (`updates/latest.json` and `updates/<tag>/`) if GitHub API rate-limits or fails. You can also set an optional `https://` prefix under **Download mirror** (`carbon.update.mirror` in `/etc/config/carbon_edge`). Package hashes and signatures still validate strictly against official release metadata.

## Maintainer Verification

Run `python tests/update-integration.py` (Docker + OpenWrt APK) and `python tests/opkg-update.py` (OpenWrt 23.05/24.10 IPK) to validate signature verification, checksum rejection, lock contention, and mirror/Pages fallbacks.
