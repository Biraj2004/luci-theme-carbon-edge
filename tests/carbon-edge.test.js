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
	const menu = fs.readFileSync('htdocs/luci-static/resources/menu-carbon-edge.js', 'utf8');
	assert.match(hdr, /cb-login-badge">Carbon Edge<\/div>/);
	assert.match(hdr, /edge\.js\?v=\{\{ carbon_version \}\}/);
	assert.match(ftr, /Biraj2004\/luci-theme-carbon-edge/);
	assert.match(ftr, /mrjoechen\/luci-theme-carbon/);
	assert.match(view, /cb-edge-fallback-style/);
	assert.match(view, /Biraj2004\/luci-theme-carbon-edge/);
	assert.match(view, /mrjoechen\/luci-theme-carbon/);
	assert.match(menu, /'require carbon-edge\.traffic as traffic';/);
	assert.match(view, /'require carbon-edge\.markdown as markdown';/);
	assert.match(view, /'require carbon-edge\.home as home';/);
	assert.doesNotMatch(menu, /'require carbon\./);
	assert.doesNotMatch(view, /'require carbon\./);
});

test('edge.js defines shell, dashboard, WireGuard, Walk Test, scroll lock, hold-confirm, OLED-only, and red close hooks', () => {
	const edgeSrc = fs.readFileSync('htdocs/luci-static/carbon-edge/edge.js', 'utf8');
	const carbonSrc = fs.readFileSync('htdocs/luci-static/carbon-edge/carbon.js', 'utf8');
	const tokensSrc = fs.readFileSync('styles/01-tokens.css', 'utf8');
	const cssSrc = fs.readFileSync('styles/20-carbon-edge.css', 'utf8');
	const mockSrc = fs.readFileSync('preview/mock.js', 'utf8');
	const loginSrc = fs.readFileSync('preview/login.html', 'utf8');
	assert.match(edgeSrc, /C\._edgeInitShell\s*=/);
	assert.match(edgeSrc, /C\._edgeMount\s*=/);
	assert.match(edgeSrc, /C\._edgeAttachHold\s*=/);
	assert.match(edgeSrc, /openWalkTest/);
	assert.match(edgeSrc, /openSearch/);
	assert.match(edgeSrc, /mountWireGuard/);
	assert.match(edgeSrc, /lockPageScroll/);
	assert.match(edgeSrc, /decorateCardLinks/);
	assert.doesNotMatch(tokensSrc, /data-palette="nord"/);
	assert.doesNotMatch(edgeSrc, /\bnord\b/i);
	assert.match(cssSrc, /\.cb-scroll-lock/);
	assert.match(cssSrc, /\.cb-crumb-sep\s*\{[^}]*display:\s*inline-flex/);
	assert.match(cssSrc, /\.table \+ \.right/);
	assert.match(edgeSrc, /function defaultPalette\(\)\s*\{\s*return isStaticPreview\(\)\s*\?\s*''\s*:\s*'oled';\s*\}/);
	assert.match(cssSrc, /--cb-sbw/);
	assert.match(cssSrc, /\.cb-hold-btn::before/);
	assert.doesNotMatch(cssSrc, /\.cb-hold-btn::after/);
	assert.match(cssSrc, /\.cb-sheet-close\s*\{[^}]*var\(--cb-red\)/);
	assert.match(cssSrc, /\.cb-cmd-close:hover,\s*[\r\n]+\.cb-sheet-close:hover/);
	assert.match(cssSrc, /min\(68dvh,\s*calc\(100dvh - 24px\)\)/);
	assert.match(mockSrc, /CarbonPreview\s*=/);
	assert.match(loginSrc, /mock\.js/);
	assert.doesNotMatch(loginSrc, /JioRouter AX6000 JIDU6J01/);
	assert.match(carbonSrc, /offlineStreak\s*<\s*3/);
	assert.match(carbonSrc, /cb-mask/);
});

test('edge.js attachHoldAction blocks accidental quick clicks and triggers only after full hold', () => {
	const edgeSrc = fs.readFileSync('htdocs/luci-static/carbon-edge/edge.js', 'utf8');
	const C = { icon: () => '<svg></svg>' };
	let nowVal = 1000;
	let rafQueue = [];
	const listeners = {};
	const classSet = new Set();
	const styleProps = {};
	const span = { textContent: 'Clear' };
	const btn = {
		disabled: false,
		classList: {
			add(c) { classSet.add(c); },
			remove(c) { classSet.delete(c); }
		},
		style: {
			setProperty(k, v) { styleProps[k] = v; }
		},
		attributes: {},
		setAttribute(k, v) { this.attributes[k] = v; },
		getAttribute(k) { return this.attributes[k] || ''; },
		querySelector(sel) { return sel.indexOf('span') === 0 ? span : null; },
		addEventListener(type, fn) { (listeners[type] = listeners[type] || []).push(fn); }
	};
	const doc = {
		documentElement: { getAttribute() { return ''; }, removeAttribute() {}, setAttribute() {} },
		body: { classList: { toggle() {}, contains: () => false } },
		getElementById: () => null,
		querySelector: () => null,
		querySelectorAll: () => [],
		addEventListener() {}
	};
	vm.runInNewContext(edgeSrc, {
		window: {
			Carbon: C,
			performance: { now: () => nowVal },
			requestAnimationFrame(fn) { rafQueue.push(fn); return rafQueue.length; },
			cancelAnimationFrame() { rafQueue = []; },
			setTimeout: () => 1,
			clearTimeout() {}
		},
		document: doc
	});

	let confirmed = 0;
	C._edgeAttachHold(btn, { holdMs: 500, onConfirm: () => { confirmed++; } });

	// 1. Accidental quick click must be blocked
	let prevented = false;
	let stopped = false;
	(listeners.click || []).forEach((fn) => fn({
		preventDefault() { prevented = true; },
		stopImmediatePropagation() { stopped = true; }
	}));
	assert.equal(prevented, true);
	assert.equal(stopped, true);
	assert.equal(confirmed, 0);

	// 2. Partial hold released early cancels without confirming
	(listeners.pointerdown || []).forEach((fn) => fn({ button: 0, pointerType: 'mouse', clientX: 10, clientY: 10 }));
	nowVal += 250;
	if (rafQueue.length) rafQueue.shift()();
	assert.equal(classSet.has('cb-holding'), true);
	(listeners.pointerup || []).forEach((fn) => fn({}));
	assert.equal(classSet.has('cb-holding'), false);
	assert.equal(styleProps['--cb-hold-p'], '0');
	assert.equal(confirmed, 0);

	// 3. Full hold >= 500ms completes cleanly
	(listeners.pointerdown || []).forEach((fn) => fn({ button: 0, pointerType: 'mouse', clientX: 10, clientY: 10 }));
	nowVal += 520;
	if (rafQueue.length) rafQueue.shift()();
	assert.equal(confirmed, 1);
	assert.equal(classSet.has('cb-holding'), false);
});

test('edge.js typo-tolerant spelling-normalized search finds pages across misspellings and synonyms', () => {
	const edgeSrc = fs.readFileSync('htdocs/luci-static/carbon-edge/edge.js', 'utf8');
	const C = { icon: () => '<svg></svg>' };
	const doc = {
		documentElement: { getAttribute() { return ''; }, removeAttribute() {}, setAttribute() {} },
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

test('login footer renders cleanly on two lines across template, preview, and CSS', () => {
	const footerUt = fs.readFileSync('ucode/template/themes/carbon-edge/footer.ut', 'utf8');
	const loginHtml = fs.readFileSync('preview/login.html', 'utf8');
	const loginCss = fs.readFileSync('styles/04-login.css', 'utf8');
	const edgeCss = fs.readFileSync('styles/20-carbon-edge.css', 'utf8');

	assert.match(footerUt, /cb-login-foot-line">Carbon Edge · Based on Carbon by mrjoechen/);
	assert.match(footerUt, /cb-login-foot-line">\{\{ version\.distname \}\} \{\{ version\.distversion \}\}/);
	assert.match(loginHtml, /cb-login-foot-line">Carbon Edge · Based on Carbon by mrjoechen/);
	assert.match(loginHtml, /id="login-foot-dist"/);
	assert.match(loginCss, /\.cb-login-foot-line\s*\{\s*display:\s*block;\s*\}/);
	assert.doesNotMatch(edgeCss, /\.cb-hold-btn::after/);
});
