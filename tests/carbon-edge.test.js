'use strict';

const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

test('brands.js preserves core brands and adds Indian and global coverage', () => {
	const src = fs.readFileSync('htdocs/luci-static/carbon-edge/brands.js', 'utf8');
	const C = {};
	vm.runInNewContext(src, { window: { Carbon: C } });
	assert.ok(C.BRAND_DATA && C.BRAND_DATA.brands);
	for (const k of ['apple', 'xiaomi', 'samsung', 'oneplus', 'tplink', 'jio', 'airtel', 'motorola', 'nothing', 'nokia', 'boat', 'glinet', 'netgear', 'mikrotik', 'hikvision', 'epson', 'canon', 'brother']) {
		assert.ok(C.BRAND_DATA.brands[k], 'missing brand: ' + k);
	}
	assert.ok(Object.keys(C.BRAND_DATA.brands).length >= 60);
});

test('header.ut, footer.ut, and settings page include Carbon Edge identity and upstream credit', () => {
	const hdr = fs.readFileSync('ucode/template/themes/carbon-edge/header.ut', 'utf8');
	const ftr = fs.readFileSync('ucode/template/themes/carbon-edge/footer.ut', 'utf8');
	const view = fs.readFileSync('htdocs/luci-static/resources/view/system/carbon-edge.js', 'utf8');
	assert.match(hdr, /cb-login-badge">Carbon Edge<\/div>/);
	assert.match(hdr, /edge\.js\?v=\{\{ carbon_version \}\}/);
	assert.match(ftr, /Biraj2004\/luci-theme-carbon-edge/);
	assert.match(ftr, /mrjoechen\/luci-theme-carbon/);
	assert.match(view, /cb-edge-fallback-style/);
	assert.match(view, /Biraj2004\/luci-theme-carbon-edge/);
	assert.match(view, /mrjoechen\/luci-theme-carbon/);
});

test('edge.js defines shell, dashboard, WireGuard, Walk Test, scroll lock, and search hooks', () => {
	const edgeSrc = fs.readFileSync('htdocs/luci-static/carbon-edge/edge.js', 'utf8');
	const carbonSrc = fs.readFileSync('htdocs/luci-static/carbon-edge/carbon.js', 'utf8');
	const cssSrc = fs.readFileSync('styles/20-carbon-edge.css', 'utf8');
	assert.match(edgeSrc, /C\._edgeInitShell\s*=/);
	assert.match(edgeSrc, /C\._edgeMount\s*=/);
	assert.match(edgeSrc, /openWalkTest/);
	assert.match(edgeSrc, /openSearch/);
	assert.match(edgeSrc, /mountWireGuard/);
	assert.match(edgeSrc, /lockPageScroll/);
	assert.match(edgeSrc, /decorateCardLinks/);
	assert.match(cssSrc, /\.cb-scroll-lock/);
	assert.match(cssSrc, /--cb-sbw/);
	assert.match(carbonSrc, /offlineStreak\s*<\s*3/);
	assert.match(carbonSrc, /cb-mask/);
});

test('edge.js typo-tolerant spelling-normalized search finds pages across misspellings and synonyms', () => {
	const edgeSrc = fs.readFileSync('htdocs/luci-static/carbon-edge/edge.js', 'utf8');
	const C = { icon: () => '<svg></svg>' };
	const doc = {
		documentElement: { removeAttribute() {}, setAttribute() {} },
		body: { classList: { toggle() {}, contains: () => false } },
		getElementById: () => null,
		querySelector: () => null,
		querySelectorAll: () => [],
		addEventListener() {}
	};
	vm.runInNewContext(edgeSrc, { window: { Carbon: C }, document: doc });
	assert.equal(typeof C._edgeSearchFilter, 'function');

	const items = [
		{ kind: 'Network', title: 'Wireless', sub: 'admin/network/wireless', search: 'network wireless admin/network/wireless' },
		{ kind: 'Network', title: 'Firewall', sub: 'admin/network/firewall', search: 'network firewall admin/network/firewall' },
		{ kind: 'Network', title: 'Interfaces', sub: 'admin/network/interfaces', search: 'network interfaces admin/network/interfaces' },
		{ kind: 'Status', title: 'WireGuard Status', sub: 'admin/status/wireguard', search: 'status wireguard admin/status/wireguard' },
		{ kind: 'System', title: 'Software', sub: 'admin/system/package-manager', search: 'system software admin/system/package-manager' },
		{ kind: 'Action', title: 'Wi-Fi Walk Test (Room Signal & AP Roaming)', sub: 'Live dBm survey', search: 'wifi wireless walk test signal dbm roaming mesh ap survey' }
	];

	for (const query of ['wireles', 'wirelss', 'wirelless', 'wrieless', 'wirless']) {
		const res = C._edgeSearchFilter(query, items, 10);
		assert.ok(res.length > 0, 'expected match for ' + query);
		assert.equal(res[0].title, 'Wireless', 'expected Wireless first for ' + query + ', got ' + res[0].title);
	}
	for (const query of ['wfi', 'wlan']) {
		const res = C._edgeSearchFilter(query, items, 10);
		assert.ok(res.some((r) => r.title === 'Wireless'), 'expected Wireless in results for ' + query);
	}

	assert.equal(C._edgeSearchFilter('wirguard', items, 10)[0].title, 'WireGuard Status');
	assert.equal(C._edgeSearchFilter('vpn', items, 10)[0].title, 'WireGuard Status');
	assert.equal(C._edgeSearchFilter('firewal', items, 10)[0].title, 'Firewall');
	assert.equal(C._edgeSearchFilter('walktst', items, 10)[0].title, 'Wi-Fi Walk Test (Room Signal & AP Roaming)');
	assert.equal(C._edgeSearchFilter('apk', items, 10)[0].title, 'Software');
	assert.equal(C._edgeSearchScore('wirguard', {
		kind: 'Action',
		title: 'Toggle Privacy Mask',
		sub: 'Blur WAN/LAN IPs, MACs, and Wi-Fi SSIDs for screenshots',
		search: 'privacy mask blur hide ip mac ssid screenshot'
	}), 0);
});
