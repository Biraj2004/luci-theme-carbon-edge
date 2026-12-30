#
# Carbon — an Apple-style LuCI theme for everyday users
# Licensed under the Apache License, Version 2.0
#

include $(TOPDIR)/rules.mk

LUCI_TITLE:=Carbon Edge Theme (Enhanced English LuCI UI)
LUCI_DEPENDS:=+luci-base +curl +ca-bundle +flock
LUCI_PKGARCH:=all

PKG_VERSION:=1.0.0
PKG_RELEASE:=15
PKG_LICENSE:=Apache-2.0

# Keep modern CSS/JS intact (csstidy/jsmin do not understand
# backdrop-filter, color-mix() or template literals).
CONFIG_LUCI_CSSTIDY:=
CONFIG_LUCI_JSMIN:=

define Package/luci-theme-carbon-edge/postrm
#!/bin/sh
if [ "$${PKG_UPGRADE}" = 1 ] || [ "$$1" = upgrade ]; then exit 0; fi
[ -n "$${IPKG_INSTROOT}" ] || {
	uci -q delete luci.themes.CarbonEdge
	if [ "$$(uci -q get luci.main.mediaurlbase)" = "/luci-static/carbon-edge" ]; then
		if [ -d /www/luci-static/bootstrap ]; then
			uci set luci.main.mediaurlbase=/luci-static/bootstrap
		else
			uci -q delete luci.main.mediaurlbase
		fi
	fi
	uci commit luci
	rm -f /etc/config/carbon_edge
	rm -rf /www/luci-static/carbon-edge/custom
	rmdir /www/luci-static/carbon-edge 2>/dev/null
}
exit 0
endef

include $(TOPDIR)/feeds/luci/luci.mk

# call BuildPackage - OpenWrt buildroot signature
