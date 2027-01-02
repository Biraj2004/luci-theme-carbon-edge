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
	for (const k of ['apple', 'xiaomi', 'samsung', 'oppo', 'vivo', 'iqoo', 'oneplus', 'realme', 'infinix', 'tecno', 'itel', 'lava', 'tplink', 'jio', 'airtel', 'motorola', 'nothing', 'nokia', 'boat', 'glinet', 'netgear', 'linksys', 'cudy', 'netis', 'syrotech', 'digisol', 'genexis', 'mikrotik', 'cpplus', 'hikvision', 'ezviz', 'imou', 'uniview', 'epson', 'canon', 'brother']) {
		assert.ok(C.BRAND_DATA.brands[k], 'missing brand: ' + k);
	}
	for (const svgBrand of ['samsung', 'oppo', 'vivo', 'honor', 'lenovo', 'asus', 'sony', 'roku', 'jio', 'airtel', 'tplink', 'xiaomi', 'apple', 'oneplus', 'motorola', 'nokia', 'boat', 'linksys', 'imou', 'jbl', 'bose', 'bosch']) {
		assert.ok(C.BRAND_DATA.brands[svgBrand].p, 'expected SVG path for brand: ' + svgBrand);
	}
	assert.ok(Object.keys(C.BRAND_DATA.brands).length >= 75);
});

test('header.ut, footer.ut, and settings page include Carbon Edge identity and upstream credit', () => {
	const hdr = fs.readFileSync('ucode/template/themes/carbon-edge/header.ut', 'utf8');
	const ftr = fs.readFileSync('ucode/template/themes/carbon-edge/footer.ut', 'utf8');
	const loginCss = fs.readFileSync('styles/04-login.css', 'utf8');
	assert.match(loginCss, /height:\s*100dvh/);
	assert.match(loginCss, /body\.cb-login[\s\S]*overflow:\s*hidden/);
	const view = fs.readFileSync('htdocs/luci-static/resources/view/system/carbon-edge.js', 'utf8');
	const menu = fs.readFileSync('htdocs/luci-static/resources/menu-carbon-edge.js', 'utf8');
	assert.match(hdr, /cb-login-badge">Carbon Edge<\/div>/);
	assert.match(hdr, /class="cb-login-gh" href="https:\/\/github\.com\/Biraj2004\/luci-theme-carbon-edge" target="_blank" rel="noopener noreferrer"/);
	assert.match(hdr, /edge\.js\?v=\{\{ carbon_version \}\}/);
	assert.match(ftr, /cb-foot-brand" href="https:\/\/github\.com\/Biraj2004\/luci-theme-carbon-edge" target="_blank" rel="noopener noreferrer"/);
	assert.match(ftr, /cb-foot-upstream[\s\S]*mrjoechen\/luci-theme-carbon/);
	assert.match(view, /cb-edge-fallback-style/);
	assert.match(view, /Biraj2004\/luci-theme-carbon-edge\/releases/);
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
	const builtCss = fs.readFileSync('htdocs/luci-static/carbon-edge/carbon.css', 'utf8');
	const demoScript = fs.readFileSync('scripts/build-demo.py', 'utf8');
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
	assert.match(edgeSrc, /function defaultPalette\(\)\s*\{\s*return \(isStaticPreview\(\)\s*&&\s*!\(typeof window !== 'undefined' && window\.CarbonDemoDefaultOled\)\)\s*\?\s*'default'\s*:\s*'oled';\s*\}/);
	assert.match(edgeSrc, /syncOverlayLock/);
	assert.match(edgeSrc, /hasScrollableAncestor/);
	assert.match(builtCss, /\.cb-scrim\s*\{[\s\S]{0,200}backdrop-filter:\s*blur\(8px\)/);
	assert.match(builtCss, /\.cb-sheet-scrim\s*\{[\s\S]{0,200}backdrop-filter:\s*blur\(8px\)/);
	assert.match(cssSrc, /\.network-status-table \.ifacebox-body \.ifacebadge[\s\S]*overflow-wrap:\s*anywhere/);
	assert.match(demoScript, /CarbonDemoDefaultOled\s*=\s*true/);
	assert.match(carbonSrc, /CarbonDemoDefaultOled/);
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
	assert.match(loginHtml, /class="cb-login-gh" href="https:\/\/github\.com\/Biraj2004\/luci-theme-carbon-edge" target="_blank" rel="noopener noreferrer"/);
	assert.match(loginHtml, /id="login-foot-dist"/);
	assert.match(loginCss, /\.cb-login-foot-line\s*\{\s*display:\s*block;\s*\}/);
	assert.doesNotMatch(edgeCss, /\.cb-hold-btn::after/);
});

test('edge.js OLED toggle alternates cleanly between oled and default on router without sticking off', () => {
	const edgeSrc = fs.readFileSync('htdocs/luci-static/carbon-edge/edge.js', 'utf8');
	const store = new Map();
	const nodesById = {};
	const attrs = new Map();
	const makeMockNode = (tag) => {
		const cls = new Set();
		const listeners = {};
		const node = {
			tag,
			id: '',
			className: '',
			title: '',
			children: [],
			classList: {
				add(c) { cls.add(c); },
				remove(c) { cls.delete(c); },
				toggle(c, f) { if (f === undefined ? !cls.has(c) : f) cls.add(c); else cls.delete(c); },
				contains(c) { return cls.has(c); }
			},
			setAttribute(k, v) {
				if (k === 'aria-pressed') this.ariaPressed = v;
				if (k === 'id' && v) { this.id = v; nodesById[v] = proxy; }
			},
			addEventListener(ev, fn) { listeners[ev] = fn; },
			_emit(ev) { if (listeners[ev]) listeners[ev](); },
			appendChild(ch) { this.children.push(ch); return ch; },
			querySelector() { return null; },
			querySelectorAll() { return []; }
		};
		const proxy = new Proxy(node, {
			set(obj, prop, val) {
				obj[prop] = val;
				if (prop === 'id' && val) nodesById[val] = proxy;
				return true;
			}
		});
		return proxy;
	};
	const docEl = {
		setAttribute(k, v) { attrs.set(k, v); },
		getAttribute(k) { return attrs.get(k) ?? null; },
		removeAttribute(k) { attrs.delete(k); }
	};
	const toolbar = makeMockNode('div');
	let appearance = 'auto';
	const C = {
		icon: () => '<svg></svg>',
		appearance: {
			get: () => appearance,
			set: (v) => {
				appearance = v;
				attrs.set('data-appearance', v);
				attrs.set('data-darkmode', v === 'dark' ? 'true' : 'false');
			}
		}
	};
	const sandbox = {
		Carbon: C,
		window: {
			localStorage: {
				getItem: (k) => (store.has(k) ? store.get(k) : null),
				setItem: (k, v) => store.set(k, String(v)),
				removeItem: (k) => store.delete(k)
			},
			addEventListener() {},
			setTimeout,
			clearTimeout
		},
		document: {
			documentElement: docEl,
			body: makeMockNode('body'),
			createElement: (tag) => makeMockNode(tag),
			querySelector: (sel) => (sel === '.cb-toolbar' ? toolbar : null),
			querySelectorAll: () => [],
			getElementById: (id) => nodesById[id] || null,
			addEventListener() {}
		},
		Node: function Node() {},
		CustomEvent: function CustomEvent() {}
	};
	sandbox.window.Carbon = C;
	sandbox.window.document = sandbox.document;
	C.appearance.set('auto');
	vm.runInNewContext(edgeSrc, sandbox);
	C._edgeInitShell();

	assert.equal(attrs.get('data-palette'), 'oled');
	assert.equal(attrs.get('data-darkmode'), 'true');
	assert.equal(store.get('carbon.palette'), 'oled');

	const palBtn = nodesById['cb-edge-palette'];
	assert.ok(palBtn, 'expected #cb-edge-palette button to be mounted');

	palBtn._emit('click'); // 1st click -> OFF (default)
	assert.equal(attrs.get('data-palette'), undefined);
	assert.equal(store.get('carbon.palette'), 'default');
	assert.equal(attrs.get('data-darkmode'), 'false');

	palBtn._emit('click'); // 2nd click -> ON (oled)
	assert.equal(attrs.get('data-palette'), 'oled');
	assert.equal(store.get('carbon.palette'), 'oled');
	assert.equal(attrs.get('data-darkmode'), 'true');

	palBtn._emit('click'); // 3rd click -> OFF (default)
	assert.equal(attrs.get('data-palette'), undefined);
	assert.equal(store.get('carbon.palette'), 'default');

	palBtn._emit('click'); // 4th click -> ON (oled)
	assert.equal(attrs.get('data-palette'), 'oled');
	assert.equal(store.get('carbon.palette'), 'oled');
});

test('Simple menu hides Carbon Edge Settings by default and Overview details stay unexpanded initially', () => {
	const carbonSrc = fs.readFileSync('htdocs/luci-static/carbon-edge/carbon.js', 'utf8');
	const uciDefSrc = fs.readFileSync('root/etc/uci-defaults/30_luci-theme-carbon-edge', 'utf8');
	const menuSrc = fs.readFileSync('htdocs/luci-static/resources/menu-carbon-edge.js', 'utf8');
	const simpleBlock = carbonSrc.match(/C\.SIMPLE_MENU\s*=\s*\[[\s\S]*?\];/);
	assert.ok(simpleBlock, 'expected C.SIMPLE_MENU');
	assert.doesNotMatch(simpleBlock[0], /system\/carbon-edge/);
	assert.doesNotMatch(uciDefSrc, /simple_menu\.system=.*system\/carbon-edge/);
	assert.match(menuSrc, /C\.detailsToggle\(host,\s*false,/);
	assert.match(carbonSrc, /scrollIntoView\(\{\s*behavior:[^}]*block:\s*'start'/);
	const cssSrc = fs.readFileSync('styles/20-carbon-edge.css', 'utf8');
	const builtCss = fs.readFileSync('htdocs/luci-static/carbon-edge/carbon.css', 'utf8');
	const demoScript = fs.readFileSync('scripts/build-demo.py', 'utf8');
	const tabsCss = fs.readFileSync('styles/10-tabs.css', 'utf8');
	assert.match(cssSrc, /scroll-padding-top:\s*calc\(var\(--cb-toolbar-h/);
	assert.doesNotMatch(cssSrc, /scroll-margin-top:\s*calc\(var\(--cb-toolbar-h/);
	assert.match(tabsCss, /\[data-tab-title\]:not\(\[data-tab-active="true"\]\)\s*\{[^}]*margin:\s*0\s*!important/);
	assert.match(cssSrc, /\.cbi-page-actions\s+\.cbi-dropdown\[open\]\s*>\s*ul\.dropdown\s*\{[^}]*overflow-y:\s*auto\s*!important/);
	assert.match(cssSrc, /\[data-page="admin-network-wireless"\]\s+\.td\.cbi-section-actions\s*>\s*div:has/);
});

test('edge.js persists explicit Light and Auto appearance across page reloads without resetting to OLED', () => {
	const edgeSrc = fs.readFileSync('htdocs/luci-static/carbon-edge/edge.js', 'utf8');
	const store = new Map();
	const attrs = new Map();
	const nodesById = {};
	const appListeners = [];
	const makeMockNode = (tag) => {
		const cls = new Set();
		const listeners = {};
		const node = {
			tag, id: '', className: '', title: '', children: [],
			classList: {
				add(c) { cls.add(c); },
				remove(c) { cls.delete(c); },
				toggle(c, f) { if (f === undefined ? !cls.has(c) : f) cls.add(c); else cls.delete(c); },
				contains(c) { return cls.has(c); }
			},
			setAttribute(k, v) { if (k === 'id' && v) { this.id = v; nodesById[v] = proxy; } },
			addEventListener(ev, fn) {
				listeners[ev] = fn;
				if (this.id === 'cb-appearance' && ev === 'click') appListeners.push(fn);
			},
			_emit(ev) { if (listeners[ev]) listeners[ev](); },
			appendChild(ch) { this.children.push(ch); return ch; },
			querySelector() { return null; },
			querySelectorAll() { return []; }
		};
		const proxy = new Proxy(node, {
			set(obj, prop, val) {
				obj[prop] = val;
				if (prop === 'id' && val) nodesById[val] = proxy;
				return true;
			}
		});
		return proxy;
	};
	const runBoot = (initialApp) => {
		const docEl = {
			setAttribute(k, v) { attrs.set(k, v); },
			getAttribute(k) { return attrs.get(k) ?? null; },
			removeAttribute(k) { attrs.delete(k); }
		};
		let appearance = initialApp;
		const appEl = makeMockNode('div');
		appEl.id = 'cb-appearance';
		nodesById['cb-appearance'] = appEl;
		const toolbar = makeMockNode('div');
		const C = {
			icon: () => '<svg></svg>',
			appearance: {
				get: () => appearance,
				set: (v) => {
					appearance = v;
					store.set('carbon.appearance', v);
					attrs.set('data-appearance', v);
					attrs.set('data-darkmode', v === 'dark' ? 'true' : 'false');
				}
			}
		};
		if (store.has('carbon.appearance')) C.appearance.set(store.get('carbon.appearance'));
		else { attrs.set('data-appearance', initialApp); attrs.set('data-darkmode', initialApp === 'dark' ? 'true' : 'false'); }
		const sandbox = {
			Carbon: C,
			window: {
				localStorage: {
					getItem: (k) => (store.has(k) ? store.get(k) : null),
					setItem: (k, v) => store.set(k, String(v)),
					removeItem: (k) => store.delete(k)
				},
				addEventListener() {},
				setTimeout: (fn) => { fn(); return 0; },
				clearTimeout() {},
				requestAnimationFrame: (fn) => { fn(); return 0; }
			},
			document: {
				documentElement: docEl,
				body: makeMockNode('body'),
				createElement: (tag) => makeMockNode(tag),
				querySelector: (sel) => (sel === '.cb-toolbar' ? toolbar : null),
				querySelectorAll: () => [],
				getElementById: (id) => nodesById[id] || null,
				addEventListener() {}
			},
			Node: function Node() {},
			CustomEvent: function CustomEvent() {}
		};
		sandbox.window.Carbon = C;
		sandbox.window.document = sandbox.document;
		vm.runInNewContext(edgeSrc, sandbox);
		C._edgeInitShell();
		return { C, palBtn: nodesById['cb-edge-palette'], appEl };
	};

	// Fresh router boot -> OLED ON
	let boot = runBoot('auto');
	assert.equal(attrs.get('data-palette'), 'oled');
	assert.equal(attrs.get('data-darkmode'), 'true');

	// Switch to Light via topbar appearance control, then navigate (re-run boot)
	boot.C.appearance.set('light');
	boot.appEl._emit('click');
	assert.equal(store.get('carbon.palette'), 'default');
	assert.equal(attrs.get('data-darkmode'), 'false');

	boot = runBoot(store.get('carbon.appearance'));
	assert.equal(attrs.get('data-darkmode'), 'false', 'Light stays light after navigation');
	assert.equal(attrs.get('data-palette'), undefined, 'OLED stays off after navigation');

	// Turn OLED back ON, navigate -> stays OLED ON; then click OLED OFF, navigate -> stays OFF
	boot.palBtn._emit('click');
	assert.equal(attrs.get('data-palette'), 'oled');
	boot = runBoot(store.get('carbon.appearance'));
	assert.equal(attrs.get('data-palette'), 'oled');
	boot.palBtn._emit('click');
	assert.equal(attrs.get('data-palette'), undefined);
	boot = runBoot(store.get('carbon.appearance'));
	assert.equal(attrs.get('data-palette'), undefined, 'OLED OFF persists across navigation');
});

test('r17 fixes nlbw highlight contrast, tooltip width, port status dark headers, and mobile progress/log alignment', () => {
	const alertsCss = fs.readFileSync('styles/12-alerts.css', 'utf8');
	const edgeCss = fs.readFileSync('styles/20-carbon-edge.css', 'utf8');

	assert.match(alertsCss, /min-width:\s*min\(170px,\s*100%\)/);
	assert.match(alertsCss, /\.ifacebox \.ifacebox-head\[style\*="background"\]\s*\{\s*color:\s*#1d1d1f;\s*\}/);
	assert.doesNotMatch(alertsCss, /\.ifacebox \.ifacebox-head\[style\]\s*\{\s*color:\s*#1d1d1f;\s*\}/);
	assert.match(edgeCss, /\[data-page\^="admin-services-nlbw"\] \.table \.tr\[style\*="background"\]/);
	assert.match(edgeCss, /color:\s*#0f172a\s*!important/);
	assert.match(edgeCss, /color:\s*#1e3a8a\s*!important/);
	assert.match(edgeCss, /\.cbi-tooltip:has\(\.table\)/);
	assert.match(edgeCss, /textarea#syslog\s*\{[\s\S]*white-space:\s*pre-wrap;/);
});

test('r18 renders all temperature sensors in Temperature tile, eliminates Save & Apply flicker, levels tiles, and keeps docs English-only', () => {
	const carbonJs = fs.readFileSync('htdocs/luci-static/carbon-edge/carbon.js', 'utf8');
	const edgeCss = fs.readFileSync('styles/20-carbon-edge.css', 'utf8');
	const docs = [
		'README.md',
		'SECURITY.md',
		'docs/apk-install.md',
		'docs/device-traffic.md',
		'docs/online-update.md',
		'docs/releases/install.md',
		'docs/releases/v1.0.0-r18.md'
	];

	assert.match(carbonJs, /class:\s*'cb-wifi-rows cb-temp-rows'/);
	assert.match(carbonJs, /cb-temp-row-val/);
	assert.match(edgeCss, /\.cbi-page-actions\s+\.cbi-dropdown\.btn\s*>\s*ul:not\(\.dropdown\)[\s\S]*background:\s*transparent\s*!important;\s*transition:\s*none\s*!important;/);
	assert.match(edgeCss, /\.cb-tile-row\s*\{\s*min-height:\s*34px;\s*align-items:\s*center;\s*\}/);
	assert.match(edgeCss, /\.cb-topo-stage\s*\{\s*min-height:\s*214px;\s*\}/);
	assert.match(edgeCss, /\.table\s+\.td\s+\.ifacebadge/);

	for (const rel of docs) {
		const content = fs.readFileSync(rel, 'utf8');
		assert.doesNotMatch(content, /[\u4e00-\u9fff]/, `${rel} must contain English only`);
	}
});

test('r18 Wi-Fi Walk Test handles 2.4/5/6 GHz bands, multi-driver interfaces, null RSSI, empty/denied stations, and Privacy Mask', () => {
	const edgeSrc = fs.readFileSync('htdocs/luci-static/carbon-edge/edge.js', 'utf8');
	const carbonSrc = fs.readFileSync('htdocs/luci-static/carbon-edge/carbon.js', 'utf8');
	const edgeCss = fs.readFileSync('styles/20-carbon-edge.css', 'utf8');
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

	assert.match(carbonSrc, /if \(!C\._edgeProvider && P\) C\._edgeProvider = P;/);
	assert.equal(C._edgeNormalizeWalkBand({ band: '6g' }, {}), '6 GHz');
	assert.equal(C._edgeNormalizeWalkBand({}, { frequency: 6115 }), '6 GHz');
	assert.equal(C._edgeNormalizeWalkBand({}, { frequency: 5260 }), '5 GHz');
	assert.equal(C._edgeNormalizeWalkBand({}, { frequency: 2437 }), '2.4 GHz');
	assert.equal(C._edgeNormalizeWalkBand({}, { channel: 149 }), '5 GHz');
	assert.equal(C._edgeNormalizeWalkBand({}, { channel: 6 }), '2.4 GHz');

	const parsed = C._edgeExtractWalkStations({
		radio0: { config: { band: '2g' }, interfaces: [{ ifname: 'phy0-ap0', iwinfo: { ssid: 'Home-2G', bssid: 'aa:bb:cc:dd:ee:01' } }] },
		radio1: { config: {}, interfaces: [{ iwinfo: { ifname: 'phy1-ap0', frequency: 5260, ssid: 'Home-5G', macaddr: 'aa:bb:cc:dd:ee:02' } }] },
		radio2: { config: { band: '6g' }, interfaces: [{ device: 'wifi2', iwinfo: { frequency: 6115, ssid: 'Home-6E', bssid: 'aa:bb:cc:dd:ee:03' } }] }
	}, [
		{ ifname: 'phy0-ap0', mac: '11:22:33:44:55:66', signal: -68, tx_rate: 72000, rx_rate: 86000 },
		{ ifname: 'phy1-ap0', mac: '11:22:33:44:55:66', signal: -52, tx: { rate: 1201000 }, rx: { rate: 960000 } },
		{ ifname: 'wifi2', mac: 'aa:11:bb:22:cc:33', signal: undefined }
	], [
		{ macaddr: '11:22:33:44:55:66', alias: 'Pixel 9 Pro' }
	]);

	assert.deepEqual([...parsed.ifnames], ['phy0-ap0', 'phy1-ap0', 'wifi2']);
	assert.equal(parsed.entries[0].key, '11:22:33:44:55:66@phy1-ap0');
	assert.equal(parsed.entries[0].band, '5 GHz');
	assert.equal(parsed.entries[0].bssid, 'AA:BB:CC:DD:EE:02');
	assert.equal(parsed.entries[0].rate, '960/1201 Mbps');
	assert.equal(parsed.entries[1].band, '2.4 GHz');
	assert.equal(parsed.entries[2].band, '6 GHz');
	assert.equal(parsed.entries[2].signal, null);
	assert.match(edgeSrc, /cb-walk-add-row/);
	assert.match(edgeSrc, /setTimeout\(\(\) => URL\.revokeObjectURL\(url\), 4000\)/);
	assert.match(edgeCss, /body\.cb-privacy \.cb-walk-log \.cb-wg-sub/);
});

test('r19 keeps all hover tooltips opaque, unclipped, unsqueezed, and clamped inside the viewport', () => {
	const edgeCss = fs.readFileSync('styles/20-carbon-edge.css', 'utf8');
	const edgeSrc = fs.readFileSync('htdocs/luci-static/carbon-edge/edge.js', 'utf8');
	const r19Notes = fs.readFileSync('docs/releases/v1.0.0-r19.md', 'utf8');

	assert.match(edgeCss, /\.cbi-tooltip-container\s*\{[\s\S]*position:\s*relative;/);
	assert.match(edgeCss, /\.table:has\(\.cbi-tooltip-container:hover\),[\s\S]*overflow:\s*visible\s*!important;/);
	assert.match(edgeCss, /\.zonebadge\s*>\s*\.cbi-tooltip\s*\{[\s\S]*background:\s*var\(--cb-card-solid\)\s*!important;/);
	assert.match(edgeCss, /\.cbi-tooltip\.ifacebadge,[\s\S]*width:\s*max-content;[\s\S]*background:\s*var\(--cb-card-solid\)\s*!important;/);
	assert.match(edgeCss, /\.ifacebox\s*\{[^}]*overflow:\s*visible;/);
	assert.match(edgeCss, /\.ifacebox\s+\.ifacebadge:not\(\.cbi-tooltip\)/);
	assert.match(edgeSrc, /function initTooltipViewportGuard\(\)/);
	assert.match(edgeSrc, /C\._edgePositionTooltip\s*=\s*positionTooltipInViewport/);
	assert.doesNotMatch(r19Notes, /[\u4e00-\u9fff]/, 'docs/releases/v1.0.0-r19.md must be English only');

	const C = { icon: () => '<svg></svg>' };
	const listeners = {};
	const doc = {
		documentElement: { getAttribute() { return ''; }, removeAttribute() {}, setAttribute() {} },
		body: { classList: { toggle() {}, contains: () => false } },
		getElementById: () => null,
		querySelector: () => null,
		querySelectorAll: () => [],
		addEventListener(type, fn) { listeners[type] = fn; }
	};
	vm.runInNewContext(edgeSrc, { window: { Carbon: C, innerWidth: 1440, innerHeight: 900, getComputedStyle: () => ({ left: '0px' }) }, document: doc });
	C._edgeInitTooltipGuard();
	assert.equal(typeof listeners.pointerover, 'function');
	assert.equal(typeof listeners.pointerout, 'function');
	assert.equal(typeof listeners.focusin, 'function');
	assert.equal(typeof listeners.focusout, 'function');

	// Verify viewport auto-flip when tooltip extends below bottom boundary above Save & Apply bar
	const tipStyle = { left: '', right: '', top: '', bottom: '', transform: '' };
	const tipEl = {
		style: tipStyle,
		getBoundingClientRect: () => ({ top: 820, bottom: 930, left: 320, right: 540, width: 220, height: 110 })
	};
	const containerEl = {
		querySelector: (sel) => sel.includes('.cbi-tooltip') ? tipEl : null,
		getBoundingClientRect: () => ({ top: 760, bottom: 810, left: 320, right: 410 })
	};
	C._edgePositionTooltip(containerEl);
	assert.equal(tipStyle.bottom, 'calc(100% + 8px)');

	// Verify horizontal viewport clamping on narrow screens
	const narrowStyle = { left: '', right: '', top: '', bottom: '', transform: '' };
	const narrowTip = {
		style: narrowStyle,
		getBoundingClientRect: () => ({ top: 140, bottom: 260, left: 260, right: 480, width: 220, height: 120 })
	};
	const narrowContainer = {
		querySelector: (sel) => sel.includes('.cbi-tooltip') ? narrowTip : null,
		getBoundingClientRect: () => ({ top: 100, bottom: 132, left: 260, right: 320 })
	};
	vm.runInNewContext(edgeSrc, { window: { Carbon: C, innerWidth: 390, innerHeight: 844, getComputedStyle: () => ({ left: '0px' }) }, document: doc });
	C._edgePositionTooltip(narrowContainer);
	assert.equal(narrowStyle.left, '-102px');
});

test('r20/r21 enforce desktop/tablet scrollbar-gutter, full-bleed mobile, zero-shift scroll lock, and non-jumping toolbar order', () => {
	const edgeCss = fs.readFileSync('styles/20-carbon-edge.css', 'utf8');
	const edgeSrc = fs.readFileSync('htdocs/luci-static/carbon-edge/edge.js', 'utf8');
	const r21Notes = fs.readFileSync('docs/releases/v1.0.0-r21.md', 'utf8');

	assert.match(edgeCss, /@media\s*\(min-width:\s*761px\)\s*\{\s*html:has\(\.cb-app\)\s*\{[^}]*scrollbar-gutter:\s*stable;/);
	assert.match(edgeCss, /html:has\(>\s*body\.cb-login\)[\s\S]*scrollbar-gutter:\s*auto;/);
	assert.match(edgeCss, /@media\s*\(max-width:\s*760px\)\s*\{[\s\S]*\.table\s+\.td\s+\.nowrap\s*\{\s*white-space:\s*normal;\s*\}/);
	assert.match(edgeCss, /#modal_overlay\s*\{[^}]*scrollbar-gutter:\s*stable both-edges;/);
	assert.match(edgeCss, /html\.cb-scroll-lock,\s*body\.cb-scroll-lock\s*\{[\s\S]*scrollbar-gutter:\s*auto\s*!important;/);
	assert.match(edgeCss, /\.cb-toolbar\s+#indicators\s*\{\s*order:\s*1;\s*\}/);
	assert.match(edgeSrc, /function measureScrollGutter\(\)/);
	assert.match(edgeSrc, /if\s*\(!document\.documentElement\.classList\.contains\('cb-scroll-lock'\)\)/);
	assert.doesNotMatch(r21Notes, /[\u4e00-\u9fff]/, 'docs/releases/v1.0.0-r21.md must be English only');
});

test('r22 omits duplicate temperature rows from Resources when dedicated Temperature tile is enabled and resyncs topology wires on node rect changes', () => {
	const carbonSrc = fs.readFileSync('htdocs/luci-static/carbon-edge/carbon.js', 'utf8');
	const topoSrc = fs.readFileSync('htdocs/luci-static/carbon-edge/topology.js', 'utf8');

	assert.match(carbonSrc, /if\s*\(!view\.tiles\.temp\s*&&\s*st\.temps\s*&&\s*st\.temps\.length\)/);
	assert.match(topoSrc, /TopologyPanel\.prototype\.nodeLayoutKey\s*=\s*function/);
	assert.match(topoSrc, /if\s*\(this\._layoutKey\s*&&\s*this\.nodeLayoutKey\(\)\s*!==\s*this\._layoutKey\)\s*this\.scheduleWires\(\);/);
});

test('r23 centers mobile page action bars, formats Realtime Graphs 6-cell summaries as 3-column metrics, and matches dashboardReady temp-tile expectation', () => {
	const edgeCss = fs.readFileSync('styles/20-carbon-edge.css', 'utf8');
	const previewTest = fs.readFileSync('tests/browser/preview.test.js', 'utf8');

	assert.match(edgeCss, /\.cbi-page-actions\s*\{\s*justify-content:\s*center;\s*\}/);
	assert.match(edgeCss, /\.cbi-page-actions:not\(:has\(>\s*:not\(\[method="post"\]\)/);
	assert.match(edgeCss, /\[data-page\^="admin-status-realtime"\]\s+\.cbi-section:has\(svg\s*>\s*#label_25\)\s*>\s*\.table\s+\.tr:has\(>\s*\.td:nth-child\(6\):last-child\)/);
	assert.match(edgeCss, /grid-template-columns:\s*repeat\(3,\s*minmax\(0,\s*1fr\)\);/);
	assert.match(previewTest, /document\.querySelector\('\.cb-tile-temp'\)\s*\?\s*1\s*:\s*2/);
});

test('device rename adds Router icon, assoclist shows renamed host aliases, and assoclist prevents RX/TX layout shift', () => {
	const carbonSrc = fs.readFileSync('htdocs/luci-static/carbon-edge/carbon.js', 'utf8');
	const edgeSrc = fs.readFileSync('htdocs/luci-static/carbon-edge/edge.js', 'utf8');
	const edgeCss = fs.readFileSync('styles/20-carbon-edge.css', 'utf8');
	const builtCss = fs.readFileSync('htdocs/luci-static/carbon-edge/carbon.css', 'utf8');

	assert.match(carbonSrc, /router:\s*N_\('Router'\)/);
	assert.match(carbonSrc, /const LEASE_TABLES = \[[^\]]*'#wifi_assoclist_table',\s*'\.table\.assoclist'\]/);
	assert.match(carbonSrc, /const isAssoc = table\.id === 'wifi_assoclist_table' \|\| table\.classList\.contains\('assoclist'\)/);
	assert.match(edgeCss, /\.table\.assoclist\s*\{[\s\S]*table-layout:\s*fixed/);
	assert.match(edgeCss, /\.table\.assoclist[\s\S]*min-width:\s*880px/);
	assert.match(edgeCss, /\.table\.assoclist[\s\S]*min-height:\s*5\.8em/);
	assert.match(edgeCss, /\.table\.assoclist[\s\S]*td:nth-child\(6\) :is\(\.btn, \.cbi-button\)[\s\S]*padding:\s*3px 11px/);
	assert.match(carbonSrc, /isAssoc && !cell\.querySelector/);
	assert.match(carbonSrc, /function buildClientFilterOptions\(list\)/);
	assert.match(carbonSrc, /function sortClientRows\(rows\)/);
	assert.match(carbonSrc, /cbi-button cbi-button-neutral cb-sheet-ico-btn cb-sheet-btn/);
	assert.match(carbonSrc, /h\('div', \{ class: 'cb-sheet-text' \}/);
	assert.match(edgeSrc, /function decoratePasswordToggles\(root\)/);
	assert.match(edgeSrc, /function syncPasswordToggle\(btn, input\)/);
	assert.match(edgeSrc, /cbPwState === nextState && hasSvg/);
	assert.match(carbonSrc, /const CLIENT_SORT_KEY = 'carbon\.clientSort'/);
	assert.match(carbonSrc, /const CLIENT_FILTER_KEY = 'carbon\.clientFilter'/);
	assert.match(carbonSrc, /const clearClientFilter = \(\) =>/);
	assert.match(edgeCss, /\.cb-cmd-list\s*\{[\s\S]*scrollbar-width:\s*thin/);
	assert.match(edgeCss, /\.cb-sheet-body\s*\{[\s\S]*scrollbar-width:\s*thin/);
	assert.match(edgeCss, /\.cbi-page-actions \.cbi-dropdown\[open\] > ul\.dropdown\s*\{[\s\S]*overflow-y:\s*auto\s*!important/);
	assert.doesNotMatch(edgeCss, /\.table \.cb-host-name,\s*\.table \.td \.ifacebadge/);
	assert.match(builtCss, /\.table\.assoclist/);
	assert.match(builtCss, /\.cb-clients-controls/);
	assert.match(builtCss, /\.cb-pw-eye-btn/);
});

test('r31: live neighbor Online parity, rule-based filter pill order, expanded brands/tablets, and crisp auto-scroll offset', () => {
	const carbonSrc = fs.readFileSync('htdocs/luci-static/carbon-edge/carbon.js', 'utf8');
	const edgeCss = fs.readFileSync('styles/20-carbon-edge.css', 'utf8');
	const builtCss = fs.readFileSync('htdocs/luci-static/carbon-edge/carbon.css', 'utf8');
	const brandsSrc = fs.readFileSync('htdocs/luci-static/carbon-edge/brands.js', 'utf8');

	// 1. Live neighbor MAC set integration in carbon.js
	assert.match(carbonSrc, /st\.liveNeighMacs\s*=/);
	assert.match(carbonSrc, /!st\.liveNeighMacs\.has\(d\.macaddr\)/);

	// 2. Rule-based filter order helpers: Wired after Online, SSIDs grouped by family (higher band first), VPN last
	assert.match(carbonSrc, /function ssidFamilyKey|const ssidFamilyKey\s*=/);
	const onlinePos = carbonSrc.indexOf("key: 'active'");
	const wiredPos = carbonSrc.indexOf("key: 'wired'");
	const ssidPos = carbonSrc.indexOf("key: 'ssid:'");
	assert.ok(onlinePos > 0 && wiredPos > onlinePos && ssidPos > wiredPos, 'Online -> Wired -> Wireless SSIDs order in buildClientFilterOptions');

	// 3. Responsive scroll-padding-top inside card gap + pre-scroll toolbar sync
	assert.match(edgeCss, /scroll-padding-top:\s*calc\(var\(--cb-toolbar-h,\s*52px\)\s*\+\s*var\(--cb-scroll-gap,\s*12px\)\)/);
	assert.match(edgeCss, /--cb-scroll-gap:\s*9px/);
	assert.match(builtCss, /--cb-scroll-gap:\s*9px/);

	// 4. Expanded brands & tablet precedence check
	const C = {};
	const win = {
		Carbon: C, location: { search: '' }, navigator: { language: 'en' },
		atob: (b64) => Buffer.from(b64, 'base64').toString('latin1'),
		matchMedia: () => ({ matches: false, addEventListener() {} }), addEventListener() {},
		CustomEvent: function () {}, localStorage: { getItem: () => null }, sessionStorage: { getItem: () => null }
	};
	vm.runInNewContext(carbonSrc + '\n' + brandsSrc, {
		window: win, navigator: win.navigator, location: win.location, atob: win.atob,
		matchMedia: win.matchMedia, addEventListener: win.addEventListener,
		document: {
			createElement: () => ({}),
			querySelector: () => null,
			addEventListener() {},
			documentElement: { getAttribute: () => null, setAttribute() {}, classList: { toggle() {}, contains: () => false, add() {}, remove() {} } }
		},
		CustomEvent: win.CustomEvent, localStorage: win.localStorage, sessionStorage: win.sessionStorage
	});
	assert.ok(Object.keys(C.BRAND_DATA.brands).length >= 120, 'expected >= 120 brand entries');
	for (const k of ['proxmox', 'truenas', 'ubuntu', 'pantum', 'kyocera', 'ricoh', 'xerox', 'cisco', 'garmin', 'roborock', 'tapo', 'gigabyte', 'asrock']) {
		assert.ok(C.BRAND_DATA.brands[k], 'missing expanded r31 brand: ' + k);
	}
	assert.equal(C.identify('Galaxy-Tab-S9', '02:11:22:33:44:55').type, 'tablet');
	assert.equal(C.identify('Xiaomi-Pad-6', '02:11:22:33:44:55').type, 'tablet');
	assert.equal(C.identify('OnePlus-Pad', '02:11:22:33:44:55').type, 'tablet');
	assert.equal(C.identify('Epson-EcoTank-L3250', '02:11:22:33:44:55').type, 'printer');
	assert.equal(C.identify('Canon-PIXMA-G3010', '02:11:22:33:44:55').type, 'printer');
	assert.equal(C.identify('proxmox', '02:11:22:33:44:55').key, 'proxmox');
});

test('r32: Smart TVs (Sony Bravia/Fire TV/Google TV), consoles/controllers, appliances/trimmers, neutral fallback, and GitHub link margin/brightness', () => {
	const carbonSrc = fs.readFileSync('htdocs/luci-static/carbon-edge/carbon.js', 'utf8');
	const brandsSrc = fs.readFileSync('htdocs/luci-static/carbon-edge/brands.js', 'utf8');
	const loginCss = fs.readFileSync('styles/04-login.css', 'utf8');
	const shellCss = fs.readFileSync('styles/03-shell.css', 'utf8');

	const C = {};
	const win = {
		Carbon: C, location: { search: '' }, navigator: { language: 'en' },
		atob: (b64) => Buffer.from(b64, 'base64').toString('latin1'),
		matchMedia: () => ({ matches: false, addEventListener() {} }), addEventListener() {},
		CustomEvent: function () {}, localStorage: { getItem: () => null }, sessionStorage: { getItem: () => null }
	};
	vm.runInNewContext(carbonSrc + '\n' + brandsSrc, {
		window: win, navigator: win.navigator, location: win.location, atob: win.atob,
		matchMedia: win.matchMedia, addEventListener: win.addEventListener,
		document: {
			createElement: () => ({}), querySelector: () => null, addEventListener() {},
			documentElement: { getAttribute: () => null, setAttribute() {}, classList: { toggle() {}, contains: () => false, add() {}, remove() {} } }
		},
		CustomEvent: win.CustomEvent, localStorage: win.localStorage, sessionStorage: win.sessionStorage
	});

	assert.ok(Object.keys(C.BRAND_DATA.brands).length >= 170, 'expected >= 170 brand entries');
	// Smart TVs & streaming devices
	assert.equal(C.identify('Sony Bravia 2', '02:11:22:33:44:55').key, 'sony');
	assert.equal(C.identify('Sony Bravia 2', '02:11:22:33:44:55').type, 'tv');
	assert.equal(C.identify('Sony-TV', '02:11:22:33:44:55').key, 'sony');
	assert.equal(C.identify('Sony-TV', '02:11:22:33:44:55').type, 'tv');
	assert.equal(C.identify('Fire-TV', '02:11:22:33:44:55').key, 'firetv');
	assert.equal(C.identify('Fire-TV', '02:11:22:33:44:55').type, 'tv');
	assert.equal(C.identify('AFTMM', '02:11:22:33:44:55').type, 'tv');
	assert.equal(C.identify('Google-TV', '02:11:22:33:44:55').key, 'googletv');
	assert.equal(C.identify('Google-TV', '02:11:22:33:44:55').type, 'tv');
	assert.equal(C.identify('OnePlus-TV', '02:11:22:33:44:55').type, 'tv');
	assert.equal(C.identify('Samsung-Tizen', '02:11:22:33:44:55').type, 'tv');
	assert.equal(C.identify('MiBox-4K', '02:11:22:33:44:55').type, 'tv');

	// Gaming consoles, handhelds & controllers
	assert.equal(C.identify('DualSense-Ctrl', '02:11:22:33:44:55').key, 'playstation');
	assert.equal(C.identify('DualSense-Ctrl', '02:11:22:33:44:55').type, 'game');
	assert.equal(C.identify('SteamDeck', '02:11:22:33:44:55').key, 'steam');
	assert.equal(C.identify('SteamDeck', '02:11:22:33:44:55').type, 'game');
	assert.equal(C.identify('ROG-Ally', '02:11:22:33:44:55').type, 'game');
	assert.equal(C.identify('Meta-Quest-3', '02:11:22:33:44:55').key, 'meta');
	assert.equal(C.identify('Meta-Quest-3', '02:11:22:33:44:55').type, 'game');

	// Trimmers, fridges, washers, ACs & appliances
	assert.equal(C.identify('Philips-OneBlade', '02:11:22:33:44:55').key, 'philips');
	assert.equal(C.identify('Philips-OneBlade', '02:11:22:33:44:55').type, 'iot');
	assert.equal(C.identify('LG-ThinQ-Washer', '02:11:22:33:44:55').key, 'lg');
	assert.equal(C.identify('LG-ThinQ-Washer', '02:11:22:33:44:55').type, 'iot');
	assert.equal(C.identify('Daikin-AC', '02:11:22:33:44:55').type, 'iot');
	assert.equal(C.identify('Whirlpool-Fridge', '02:11:22:33:44:55').type, 'iot');
	assert.equal(C.identify('IFB-Washer', '02:11:22:33:44:55').type, 'iot');

	// Neutral unknown device fallback + GitHub link inward padding & brightness
	assert.match(carbonSrc, /ch \? esc\(ch\) : icon\('square'\)/);
	assert.match(loginCss, /\.cb-login-gh\s*\{[^}]*top:\s*max\(22px/);
	assert.match(loginCss, /\.cb-login-gh\s*\{[^}]*right:\s*max\(26px/);
	assert.match(shellCss, /\.cb-github\s*\{[^}]*color-mix\(in srgb, var\(--cb-text\) 84%, transparent\)/);
	assert.doesNotMatch(loginCss, /top:\s*max\(12px/);
});

test('GitHub Pages demo syncs current version/credits cleanly and CI skips doc-only pushes', () => {
	const ver = fs.readFileSync('root/usr/share/carbon-edge/version', 'utf8').trim();
	const mockSrc = fs.readFileSync('preview/mock.js', 'utf8');
	const demoSrc = fs.readFileSync('preview/demo.js', 'utf8');
	const indexHtml = fs.readFileSync('preview/index.html', 'utf8');
	const loginHtml = fs.readFileSync('preview/login.html', 'utf8');
	const buildDemo = fs.readFileSync('scripts/build-demo.py', 'utf8');
	const buildYml = fs.readFileSync('.github/workflows/build.yml', 'utf8');
	const pagesYml = fs.readFileSync('.github/workflows/pages.yml', 'utf8');

	assert.match(mockSrc, new RegExp(`themeVersion:\\s*'${ver.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}'`));
	assert.match(loginHtml, new RegExp(`id="login-ver">v${ver.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}<`));
	assert.doesNotMatch(demoSrc, /25\.12-SNAPSHOT/);
	assert.match(demoSrc, /Biraj2004\/luci-theme-carbon-edge\/releases/);
	assert.match(demoSrc, /mrjoechen\/luci-theme-carbon/);
	assert.match(indexHtml, /mrjoechen\/luci-theme-carbon/);
	assert.match(indexHtml, /Biraj2004\/luci-theme-carbon-edge\/releases/);
	assert.match(buildDemo, /themeVersion/);
	assert.match(buildDemo, /login-ver/);
	assert.match(buildYml, /paths-ignore:[\s\S]*'\*\*\.md'[\s\S]*'docs\/\*\*'/);
	assert.match(pagesYml, /'root\/usr\/share\/carbon-edge\/version'/);
});
