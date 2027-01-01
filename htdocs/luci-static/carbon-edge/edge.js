/*!
 * Carbon Edge — lightweight, zero-daemon enhancements for Carbon on OpenWrt.
 * Licensed under the Apache License 2.0.
 *
 * Adds:
 *   - Quick Search (Ctrl+K / mobile toolbar button) with typo-tolerant fuzzy search
 *   - Optional OLED Black surface toggle + Privacy Mask toggle
 *   - Hold-to-confirm progress protection on destructive red actions (Log out, Clear)
 *   - Read-only WireGuard tunnel & VPN status card (hidden if no tunnels)
 *   - Phone-first Wi-Fi Walk Test sheet with BSSID/AP roaming tracking
 */
(function (window, document) {
	'use strict';

	const C = window.Carbon;
	if (!C) return;

	const PALETTES = ['default', 'oled'];
	const PALETTE_LABEL = { default: 'OLED', oled: 'OLED' };
	const PALETTE_KEY = 'carbon.palette';
	const PREV_APP_KEY = 'carbon.oled.prevAppearance';
	const PRIVACY_KEY = 'carbon.privacy';
	const DEFAULT_HOLD_MS = 650;

	const getStore = (k, def) => {
		try { return window.localStorage.getItem(k) ?? def; } catch (e) { return def; }
	};
	const setStore = (k, v) => {
		try {
			if (v == null || v === '') window.localStorage.removeItem(k);
			else window.localStorage.setItem(k, String(v));
		} catch (e) { /* ignore */ }
	};

	const el = (tag, attrs, children) => {
		const n = document.createElement(tag);
		if (attrs) {
			Object.keys(attrs).forEach((k) => {
				const v = attrs[k];
				if (v == null) return;
				if (k === 'text') n.textContent = v;
				else if (k === 'html') n.innerHTML = v;
				else if (k === 'class') n.className = v;
				else if (k.indexOf('on') === 0 && typeof v === 'function') n.addEventListener(k.slice(2).toLowerCase(), v);
				else n.setAttribute(k, v);
			});
		}
		if (children) {
			(Array.isArray(children) ? children : [children]).forEach((ch) => {
				if (ch == null) return;
				n.appendChild(typeof ch === 'string' ? document.createTextNode(ch) : ch);
			});
		}
		return n;
	};

	/* Icons: reuse Carbon's native C.icon(...) strokes (24x24, stroke-width 1.9);
	   eyeOff mirrors Carbon's eye arc geometry exactly. */
	const EYE_OFF_SVG = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M17.94 17.94A10.94 10.94 0 0 1 12 18.5c-6 0-9.5-6.5-9.5-6.5a19.7 19.7 0 0 1 5.06-5.4M9.9 5.7A9.6 9.6 0 0 1 12 5.5c6 0 9.5 6.5 9.5 6.5a19.6 19.6 0 0 1-2.16 3.05M14.12 14.12a2.8 2.8 0 0 1-3.96-3.96"/><path d="M3.5 3.5l17 17"/></svg>';
	const ico = (name) => (name === 'eyeOff' ? EYE_OFF_SVG : C.icon(name));
	const icoSpan = (name) => el('span', { class: 'cb-tool-ico', 'aria-hidden': 'true', html: ico(name) });

	/* ---- Background scroll lock (hidden scrollbar + 0px layout shift) ---- */
	function measureScrollGutter() {
		const root = document.documentElement;
		const body = document.body;
		const bodyW = body && body.getBoundingClientRect ? body.getBoundingClientRect().width : 0;
		const baseW = bodyW || (root ? root.clientWidth : 0) || window.innerWidth || 0;
		return Math.max(0, Math.round((window.innerWidth || 0) - baseW));
	}
	let lockDepth = 0;
	function lockPageScroll(on) {
		const root = document.documentElement;
		const body = document.body;
		if (!root || !body) return;
		if (on) {
			if (lockDepth === 0) {
				root.style.setProperty('--cb-sbw', measureScrollGutter() + 'px');
				root.classList.add('cb-scroll-lock');
				body.classList.add('cb-scroll-lock');
			}
			lockDepth++;
		} else if (lockDepth > 0) {
			lockDepth--;
			if (lockDepth === 0) {
				root.classList.remove('cb-scroll-lock');
				body.classList.remove('cb-scroll-lock');
				root.style.removeProperty('--cb-sbw');
			}
		}
	}

	function trapOverlayScroll(scrim, scrollEl) {
		let lastY = 0;
		scrim.addEventListener('wheel', (e) => {
			if (!scrollEl || !scrollEl.contains(e.target)) {
				e.preventDefault();
				return;
			}
			const max = scrollEl.scrollHeight - scrollEl.clientHeight;
			if (max <= 0 || (e.deltaY < 0 && scrollEl.scrollTop <= 0) || (e.deltaY > 0 && scrollEl.scrollTop >= max)) {
				e.preventDefault();
			}
		}, { passive: false });
		scrim.addEventListener('touchstart', (e) => {
			if (e.touches && e.touches.length) lastY = e.touches[0].clientY;
		}, { passive: true });
		scrim.addEventListener('touchmove', (e) => {
			if (!scrollEl || !scrollEl.contains(e.target)) {
				e.preventDefault();
				return;
			}
			const max = scrollEl.scrollHeight - scrollEl.clientHeight;
			if (max <= 0) {
				e.preventDefault();
				return;
			}
			const curY = e.touches && e.touches.length ? e.touches[0].clientY : lastY;
			const dy = lastY - curY;
			lastY = curY;
			if ((dy < 0 && scrollEl.scrollTop <= 0) || (dy > 0 && scrollEl.scrollTop >= max)) {
				e.preventDefault();
			}
		}, { passive: false });
	}

	/* ---- Typo-tolerant, spelling-normalized fuzzy search engine ---- */
	const SYNONYM_GROUPS = [
		['wifi', 'wireless', 'wlan', 'ssid', 'radio', 'ap', 'band', 'channel'],
		['vpn', 'wireguard', 'wg', 'pia', 'tunnel'],
		['pbr', 'policy', 'routing', 'route', 'bypass'],
		['firewall', 'fw', 'port', 'forward', 'nat', 'zone'],
		['sqm', 'qos', 'cake', 'bufferbloat', 'queue'],
		['dhcp', 'dns', 'dnsmasq', 'lease', 'static'],
		['software', 'packages', 'package', 'apk', 'opkg', 'install'],
		['backup', 'flash', 'sysupgrade', 'firmware', 'restore', 'upgrade'],
		['system', 'admin', 'password', 'ssh', 'dropbear', 'reboot', 'startup'],
		['walk', 'survey', 'dbm', 'roam', 'roaming', 'mesh', 'signal'],
		['privacy', 'mask', 'blur', 'hide', 'screenshot', 'redact'],
		['palette', 'theme', 'oled', 'color', 'dark', 'black'],
		['devices', 'clients', 'lan', 'hosts', 'mac']
	];
	const SYNONYMS = {};
	SYNONYM_GROUPS.forEach((grp) => {
		grp.forEach((term) => {
			if (!SYNONYMS[term]) SYNONYMS[term] = [];
			grp.forEach((other) => {
				if (other !== term && SYNONYMS[term].indexOf(other) < 0) SYNONYMS[term].push(other);
			});
		});
	});
	const SYNONYM_KEYS = Object.keys(SYNONYMS);

	function normText(s) {
		return String(s || '')
			.toLowerCase()
			.normalize('NFD')
			.replace(/[\u0300-\u036f]/g, '')
			.replace(/[-_/.:]+/g, ' ')
			.replace(/[^a-z0-9\s]+/g, ' ')
			.replace(/\s+/g, ' ')
			.trim();
	}

	function collapseRepeats(s) {
		return String(s || '').replace(/(.)\1+/g, '$1');
	}

	function damerau(a, b) {
		const m = a.length, n = b.length;
		if (!m) return n;
		if (!n) return m;
		if (Math.abs(m - n) > 3) return Math.abs(m - n);
		const d = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
		for (let i = 0; i <= m; i++) d[i][0] = i;
		for (let j = 0; j <= n; j++) d[0][j] = j;
		for (let i = 1; i <= m; i++) {
			for (let j = 1; j <= n; j++) {
				const cost = a[i - 1] === b[j - 1] ? 0 : 1;
				let v = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + cost);
				if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) {
					v = Math.min(v, d[i - 2][j - 2] + 1);
				}
				d[i][j] = v;
			}
		}
		return d[m][n];
	}

	function isSubseq(q, w) {
		if (q.length < 3 || q.length > w.length || q.length < Math.ceil(w.length * 0.6)) return false;
		let i = 0;
		for (let j = 0; j < w.length && i < q.length; j++) {
			if (w[j] === q[i]) i++;
		}
		return i === q.length;
	}

	function tokenMatchScore(qt, words, weight, allowSubseq) {
		const qCol = collapseRepeats(qt);
		let best = 0;
		for (let i = 0; i < words.length; i++) {
			const w = words[i];
			const wCol = collapseRepeats(w);
			if (w === qt) return 100 * weight;
			if (w.indexOf(qt) === 0 || (qCol.length >= 3 && wCol.indexOf(qCol) === 0)) {
				best = Math.max(best, 80 * weight);
				continue;
			}
			if (w.indexOf(qt) > 0 || (qCol.length >= 3 && wCol.indexOf(qCol) > 0)) {
				best = Math.max(best, 60 * weight);
				continue;
			}
			const maxDist = qt.length >= 6 ? 2 : (qt.length >= 4 ? 1 : 0);
			if (maxDist > 0) {
				const dist = Math.min(damerau(qt, w), damerau(qCol, wCol));
				if (dist <= maxDist) {
					best = Math.max(best, (dist === 1 ? 52 : 34) * weight);
					continue;
				}
				// Allow typo match against prefix of longer candidate word
				if (w.length > qt.length) {
					const prefDist = damerau(qt, w.slice(0, qt.length + 1));
					if (prefDist <= 1) {
						best = Math.max(best, 44 * weight);
						continue;
					}
				}
			}
			if (allowSubseq !== false && qt[0] === w[0] && isSubseq(qt, w)) {
				best = Math.max(best, 22 * weight);
			}
		}
		return best;
	}

	function expandQueryToken(qt) {
		const out = new Set([qt]);
		if (SYNONYMS[qt]) SYNONYMS[qt].forEach((s) => out.add(s));
		const qCol = collapseRepeats(qt);
		if (qt.length >= 3) {
			SYNONYM_KEYS.forEach((sk) => {
				if (sk === qt) return;
				if (sk.indexOf(qt) === 0) {
					out.add(sk);
					SYNONYMS[sk].forEach((s) => out.add(s));
				} else if (!SYNONYMS[qt] && sk.length >= 4) {
					const maxDist = qt.length >= 6 ? 2 : 1;
					if (Math.min(damerau(qt, sk), damerau(qCol, collapseRepeats(sk))) <= maxDist) {
						out.add(sk);
						SYNONYMS[sk].forEach((s) => out.add(s));
					}
				}
			});
		}
		return Array.from(out);
	}

	function prepareSearchItem(it) {
		const tNorm = normText(it.title);
		const sNorm = normText(it.sub);
		const kNorm = normText(it.kind);
		const extraNorm = normText(it.search);
		const tWords = tNorm ? tNorm.split(' ') : [];
		const tBigrams = [];
		for (let i = 0; i < tWords.length - 1; i++) {
			tBigrams.push(tWords[i] + tWords[i + 1]);
		}
		return Object.assign({}, it, {
			_tNorm: tNorm,
			_tCompact: tNorm.replace(/\s+/g, ''),
			_tWords: tWords.concat(tBigrams),
			_sWords: (sNorm + ' ' + kNorm + ' ' + extraNorm).trim().split(/\s+/).filter(Boolean),
			_allCompact: (tNorm + sNorm + kNorm + extraNorm).replace(/\s+/g, '')
		});
	}

	function scoreSearchItem(query, rawItem) {
		const it = rawItem._tWords ? rawItem : prepareSearchItem(rawItem);
		const qNorm = normText(query);
		if (!qNorm) return 1;
		const qTokens = qNorm.split(' ').filter(Boolean);
		if (!qTokens.length) return 1;

		let total = 0;
		const qCompact = qNorm.replace(/\s+/g, '');

		// Exact phrase / compact boost
		if (it._tNorm === qNorm) total += 260;
		else if (it._tNorm.indexOf(qNorm) === 0) total += 160;
		else if (it._tCompact.indexOf(qCompact) >= 0) total += 130;

		for (let i = 0; i < qTokens.length; i++) {
			const qt = qTokens[i];
			let bestTok = Math.max(
				tokenMatchScore(qt, it._tWords, 1.5, true),
				tokenMatchScore(qt, it._sWords, 0.9, false)
			);
			if (!bestTok && qCompact.length >= 4 && it._allCompact.indexOf(qt) >= 0) {
				bestTok = 45;
			}
			if (!bestTok) {
				const expanded = expandQueryToken(qt);
				for (let j = 0; j < expanded.length; j++) {
					const syn = expanded[j];
					if (syn === qt) continue;
					const synScore = Math.max(
						tokenMatchScore(syn, it._tWords, 0.9, false),
						tokenMatchScore(syn, it._sWords, 0.65, false)
					);
					if (synScore > bestTok) bestTok = synScore;
				}
			}
			if (bestTok <= 0) return 0;
			total += bestTok;
		}
		return total;
	}

	function rankSearchItems(query, items, limit) {
		const max = limit || 16;
		const q = String(query || '').trim();
		if (!q) return items.slice(0, max);
		return items
			.map((it, idx) => ({ it, idx, score: scoreSearchItem(q, it) }))
			.filter((x) => x.score > 0)
			.sort((a, b) => (b.score - a.score) || (a.idx - b.idx))
			.slice(0, max)
			.map((x) => x.it);
	}

	C._edgeSearchScore = scoreSearchItem;
	C._edgeSearchFilter = rankSearchItems;

	/* ---- OLED Black toggle (default ON on router, shipping Carbon default in static preview) & Privacy ---- */
	function isStaticPreview() {
		return (typeof window !== 'undefined' && !!window.CarbonPreview) ||
			(typeof document !== 'undefined' && typeof document.querySelector === 'function' && !!document.querySelector('script[src*="mock.js"]'));
	}
	function hasStoredKey(k) {
		try { return window.localStorage.getItem(k) !== null; } catch (e) { return false; }
	}
	function defaultPalette() { return (isStaticPreview() && !(typeof window !== 'undefined' && window.CarbonDemoDefaultOled)) ? 'default' : 'oled'; }
	function syncPaletteButton(pal) {
		const rootEl = document.documentElement;
		const btn = document.getElementById('cb-edge-palette');
		const clean = PALETTES.indexOf(pal) >= 0 ? pal : getStore(PALETTE_KEY, defaultPalette());
		const darkActive = !rootEl || typeof rootEl.getAttribute !== 'function' || rootEl.getAttribute('data-darkmode') === 'true';
		const on = clean === 'oled' && darkActive;
		if (btn) {
			btn.classList.toggle('active', on);
			btn.setAttribute('aria-pressed', on ? 'true' : 'false');
			const lbl = btn.querySelector('.cb-tool-label');
			if (lbl) lbl.textContent = PALETTE_LABEL[clean] || 'OLED';
			btn.title = on
				? 'OLED Black ON (click for shipping Carbon default)'
				: 'OLED Black OFF (using shipping Carbon default; click for OLED Black)';
		}
		return on;
	}
	function applyPalette(pal, opts) {
		const cfg = opts || {};
		const clean = PALETTES.indexOf(pal) >= 0 ? pal : defaultPalette();
		const rootEl = document.documentElement;
		if (clean === 'oled') {
			const curApp = C.appearance && typeof C.appearance.get === 'function' ? C.appearance.get() : null;
			const isDarkNow = !rootEl || typeof rootEl.getAttribute !== 'function' || rootEl.getAttribute('data-darkmode') === 'true';
			if (!isDarkNow && cfg.syncAppearance !== false && C.appearance) {
				if (curApp && curApp !== 'dark') setStore(PREV_APP_KEY, curApp);
				C.appearance.set('dark');
			}
			const darkAfter = !rootEl || typeof rootEl.getAttribute !== 'function' || rootEl.getAttribute('data-darkmode') === 'true';
			if (rootEl) {
				if (darkAfter) rootEl.setAttribute('data-palette', 'oled');
				else rootEl.removeAttribute('data-palette');
			}
		} else {
			if (rootEl) rootEl.removeAttribute('data-palette');
			const prevApp = cfg.restoreAppearance !== false ? getStore(PREV_APP_KEY, '') : '';
			setStore(PREV_APP_KEY, '');
			if (prevApp && C.appearance && typeof C.appearance.set === 'function')
				C.appearance.set(prevApp);
		}
		setStore(PALETTE_KEY, clean);
		syncPaletteButton(clean);
	}

	function applyPrivacy(on) {
		const flag = !!on;
		document.body.classList.toggle('cb-privacy', flag);
		setStore(PRIVACY_KEY, flag ? '1' : '0');
		const btn = document.getElementById('cb-edge-privacy');
		if (btn) {
			btn.classList.toggle('active', flag);
			btn.setAttribute('aria-pressed', flag ? 'true' : 'false');
			const iconHolder = btn.querySelector('.cb-tool-ico');
			if (iconHolder) iconHolder.innerHTML = ico(flag ? 'eyeOff' : 'eye');
			const lbl = btn.querySelector('.cb-tool-label');
			if (lbl) lbl.textContent = flag ? 'Masked' : 'Privacy';
			btn.title = flag ? 'Privacy mask ON (IPs, MACs, SSIDs blurred)' : 'Privacy mask OFF (click to mask IPs/MACs/SSIDs)';
		}
	}

	/* ---- Hold-to-confirm engineering for red destructive actions ---- */
	function attachHoldAction(btn, opts) {
		if (!btn || btn._cbHoldBound) return btn;
		btn._cbHoldBound = true;
		const cfg = opts || {};
		const holdMs = Math.max(250, Number(cfg.holdMs) || DEFAULT_HOLD_MS);
		const labelEl = cfg.labelEl || btn.querySelector('span:not(.cb-tool-ico)');
		const origText = labelEl ? labelEl.textContent : '';
		const origTitle = btn.getAttribute('title') || '';
		const hintText = cfg.hintText || 'Hold to confirm';

		btn.classList.add('cb-hold-btn');
		btn.setAttribute('title', origTitle ? (origTitle + ' (' + hintText + ')') : hintText);

		let rafId = 0;
		let startAt = 0;
		let startX = 0;
		let startY = 0;
		let active = false;
		let allowNextClick = false;
		let nudgeTimer = 0;

		const raf = typeof window.requestAnimationFrame === 'function'
			? window.requestAnimationFrame.bind(window)
			: (fn) => window.setTimeout(() => fn(Date.now()), 16);
		const caf = typeof window.cancelAnimationFrame === 'function'
			? window.cancelAnimationFrame.bind(window)
			: window.clearTimeout.bind(window);
		const nowMs = () => (window.performance && typeof window.performance.now === 'function') ? window.performance.now() : Date.now();

		const resetVisual = () => {
			active = false;
			if (rafId) { caf(rafId); rafId = 0; }
			btn.classList.remove('cb-holding');
			btn.style.setProperty('--cb-hold-p', '0');
		};

		const nudge = () => {
			btn.classList.remove('cb-hold-nudge');
			void btn.offsetWidth;
			btn.classList.add('cb-hold-nudge');
			if (labelEl && origText) labelEl.textContent = cfg.nudgeLabel || 'Hold…';
			window.clearTimeout(nudgeTimer);
			nudgeTimer = window.setTimeout(() => {
				btn.classList.remove('cb-hold-nudge');
				if (labelEl && origText) labelEl.textContent = origText;
			}, 900);
		};

		const fireConfirmed = () => {
			resetVisual();
			if (labelEl && origText) labelEl.textContent = origText;
			if (typeof cfg.onConfirm === 'function') {
				cfg.onConfirm(btn);
			} else {
				allowNextClick = true;
				btn.click();
				allowNextClick = false;
			}
		};

		const step = () => {
			if (!active) return;
			const p = Math.min(1, (nowMs() - startAt) / holdMs);
			btn.style.setProperty('--cb-hold-p', p.toFixed(4));
			if (p >= 1) {
				fireConfirmed();
				return;
			}
			rafId = raf(step);
		};

		const beginHold = (cx, cy) => {
			if (btn.disabled || active) return;
			window.clearTimeout(nudgeTimer);
			btn.classList.remove('cb-hold-nudge');
			if (labelEl && origText) labelEl.textContent = origText;
			active = true;
			startAt = nowMs();
			startX = cx || 0;
			startY = cy || 0;
			btn.classList.add('cb-holding');
			btn.style.setProperty('--cb-hold-p', '0.02');
			rafId = raf(step);
		};

		const cancelHold = (showNudge) => {
			if (!active) return;
			const elapsed = nowMs() - startAt;
			resetVisual();
			if (showNudge && elapsed < holdMs) nudge();
		};

		btn.addEventListener('pointerdown', (e) => {
			if (e.button != null && e.button !== 0 && e.pointerType === 'mouse') return;
			beginHold(e.clientX, e.clientY);
		});
		btn.addEventListener('pointermove', (e) => {
			if (!active) return;
			if (Math.hypot((e.clientX || 0) - startX, (e.clientY || 0) - startY) > 12) {
				cancelHold(false);
			}
		});
		btn.addEventListener('pointerup', () => cancelHold(true));
		btn.addEventListener('pointerleave', () => cancelHold(false));
		btn.addEventListener('pointercancel', () => cancelHold(false));
		btn.addEventListener('keydown', (e) => {
			if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) {
				e.preventDefault();
				beginHold(0, 0);
			}
		});
		btn.addEventListener('keyup', (e) => {
			if (e.key === ' ' || e.key === 'Enter') cancelHold(true);
		});
		btn.addEventListener('click', (e) => {
			if (allowNextClick) return;
			e.preventDefault();
			e.stopImmediatePropagation();
			if (!active) nudge();
		}, true);

		return btn;
	}
	C._edgeAttachHold = attachHoldAction;

	function bindDestructiveHolds(root) {
		const scope = root || document;
		scope.querySelectorAll('.cb-logout').forEach((out) => {
			attachHoldAction(out, { hintText: 'Hold to log out', nudgeLabel: 'Hold…' });
		});
	}

	/* ---- Replace LuCI "*" password reveal buttons with clear Eye / Crossed-Eye icons ---- */
	function syncPasswordToggle(btn, input) {
		if (!btn || !input) return;
		const revealed = String(input.type || '').toLowerCase() !== 'password';
		const nextState = revealed ? '1' : '0';
		const hasSvg = !!(btn.querySelector && btn.querySelector('svg'));
		if (btn.dataset && btn.dataset.cbPwState === nextState && hasSvg) return;
		if (btn.dataset) btn.dataset.cbPwState = nextState;
		btn.innerHTML = ico(revealed ? 'eyeOff' : 'eye');
		btn.classList.toggle('is-revealed', revealed);
		btn.setAttribute('aria-pressed', revealed ? 'true' : 'false');
		btn.setAttribute('title', revealed ? 'Hide password' : 'Reveal password');
		btn.setAttribute('aria-label', revealed ? 'Hide password' : 'Reveal password');
	}

	function decoratePasswordToggles(root) {
		const scope = root && root.querySelectorAll ? root : document;
		if (!scope || typeof scope.querySelectorAll !== 'function') return;
		scope.querySelectorAll('.control-group').forEach((grp) => {
			const input = grp.querySelector('input.cbi-input-password, input[type="password"]');
			if (!input) return;
			const btn = Array.from(grp.querySelectorAll('button')).find((b) => {
				if (b.dataset && b.dataset.cbPwEye) return true;
				const txt = (b.textContent || '').trim();
				const lbl = ((b.getAttribute('title') || '') + ' ' + (b.getAttribute('aria-label') || ''));
				return /^[*∗•]$/.test(txt) || (/reveal|password/i.test(lbl) && !b.querySelector('svg'));
			});
			if (!btn) return;
			if (!btn.dataset || !btn.dataset.cbPwEye) {
				if (btn.dataset) btn.dataset.cbPwEye = '1';
				btn.classList.add('cb-pw-eye-btn');
				if (!btn.getAttribute('type')) btn.setAttribute('type', 'button');
				btn.addEventListener('click', () => {
					const sync = () => syncPasswordToggle(btn, input);
					sync();
					if (typeof window.requestAnimationFrame === 'function') window.requestAnimationFrame(sync);
					else window.setTimeout(sync, 0);
				});
			}
			syncPasswordToggle(btn, input);
		});
	}
	C._edgeDecoratePasswordToggles = decoratePasswordToggles;

	/* ---- Keep .cbi-tooltip popovers unclipped and strictly inside safe viewport bounds ---- */
	function positionTooltipInViewport(container) {
		if (!container || typeof window === 'undefined' || !container.querySelector) return;
		const tip = container.querySelector(':scope > .cbi-tooltip:not(:empty)');
		if (!tip) return;
		tip.style.left = '';
		tip.style.right = '';
		tip.style.top = '';
		tip.style.bottom = '';
		tip.style.transform = '';

		const vw = window.innerWidth || document.documentElement.clientWidth || 0;
		const vh = window.innerHeight || document.documentElement.clientHeight || 0;
		if (!vw || !vh) return;

		const toolbar = document.querySelector('.cb-toolbar');
		const topLimit = toolbar ? Math.max(8, Math.round(toolbar.getBoundingClientRect().bottom) + 8) : 12;
		const actions = document.querySelector('.cbi-page-actions');
		const actionsRect = actions && actions.offsetParent !== null ? actions.getBoundingClientRect() : null;
		const bottomLimit = (actionsRect && actionsRect.height > 0 && actionsRect.top > vh * 0.45)
			? Math.min(vh - 12, Math.round(actionsRect.top) - 8)
			: (vh - 12);

		const tr = tip.getBoundingClientRect();
		const cr = container.getBoundingClientRect();
		if (!tr.width || !tr.height) return;

		/* Flip above trigger if bottom overflows safe area (e.g. bottom table row above Save & Apply) */
		if (tr.bottom > bottomLimit && (cr.top - tr.height - 8) >= topLimit) {
			tip.style.top = 'auto';
			tip.style.bottom = 'calc(100% + 8px)';
		} else if (tr.top < topLimit) {
			tip.style.top = 'calc(100% + 8px)';
			tip.style.bottom = 'auto';
		}

		/* Clamp horizontally inside [12, vw - 12] relative to container */
		const afterV = tip.getBoundingClientRect();
		const pad = 12;
		if (afterV.right > vw - pad) {
			const shift = Math.ceil(afterV.right - (vw - pad));
			const curLeft = parseFloat(window.getComputedStyle(tip).left) || 0;
			tip.style.right = 'auto';
			tip.style.left = Math.round(curLeft - shift) + 'px';
		}
		const afterR = tip.getBoundingClientRect();
		if (afterR.left < pad) {
			const curLeft = parseFloat(window.getComputedStyle(tip).left) || 0;
			tip.style.right = 'auto';
			tip.style.left = Math.round(curLeft + (pad - afterR.left)) + 'px';
		}
	}
	C._edgePositionTooltip = positionTooltipInViewport;

	function initTooltipViewportGuard() {
		if (typeof document === 'undefined' || C._edgeTipGuardBound) return;
		C._edgeTipGuardBound = true;
		const onEnter = (e) => {
			const c = e.target && e.target.closest ? e.target.closest('.cbi-tooltip-container') : null;
			if (!c) return;
			positionTooltipInViewport(c);
		};
		const onLeave = (e) => {
			const c = e.target && e.target.closest ? e.target.closest('.cbi-tooltip-container') : null;
			if (!c || (e.relatedTarget && c.contains(e.relatedTarget))) return;
			const tip = c.querySelector(':scope > .cbi-tooltip');
			if (tip) {
				tip.style.left = '';
				tip.style.right = '';
				tip.style.top = '';
				tip.style.bottom = '';
				tip.style.transform = '';
			}
		};
		document.addEventListener('pointerover', onEnter, true);
		document.addEventListener('focusin', onEnter, true);
		document.addEventListener('pointerout', onLeave, true);
		document.addEventListener('focusout', onLeave, true);
	}
	C._edgeInitTooltipGuard = initTooltipViewportGuard;

	/* ---- Unified overlay scroll-lock + backdrop touch/wheel trap ---- */
	function hasOpenOverlay() {
		if (searchOpen) return true;
		if (document.body && (document.body.classList.contains('cb-nav-open') || document.body.classList.contains('modal-overlay-active'))) return true;
		return !!document.querySelector('#cb-cmd-scrim, .cb-sheet-scrim.show, .cb-sheet.show, .cb-dialog-scrim.show, .cb-dev-dialog.show');
	}
	let overlayLocked = false;
	function syncOverlayLock() {
		const shouldLock = hasOpenOverlay();
		if (shouldLock === overlayLocked) {
			if (shouldLock && !document.documentElement.classList.contains('cb-scroll-lock')) {
				document.documentElement.classList.add('cb-scroll-lock');
				document.body.classList.add('cb-scroll-lock');
			}
			return;
		}
		overlayLocked = shouldLock;
		if (shouldLock) {
			if (!document.documentElement.classList.contains('cb-scroll-lock')) {
				document.documentElement.style.setProperty('--cb-sbw', measureScrollGutter() + 'px');
				document.documentElement.classList.add('cb-scroll-lock');
				document.body.classList.add('cb-scroll-lock');
			}
		} else {
			if (lockDepth === 0) {
				document.documentElement.classList.remove('cb-scroll-lock');
				document.body.classList.remove('cb-scroll-lock');
				document.documentElement.style.removeProperty('--cb-sbw');
			}
		}
	}
	(function initUniversalOverlayLock() {
		if (typeof document === 'undefined' || typeof window === 'undefined' || typeof MutationObserver === 'undefined') return;
		const childObs = new MutationObserver(() => syncOverlayLock());
		const observed = new WeakSet();
		function watchChild(n) {
			if (!n || n.nodeType !== 1 || observed.has(n)) return;
			if (n.matches && n.matches('#cb-cmd-scrim, .cb-sheet-scrim, .cb-sheet, .cb-dialog-scrim, .cb-dev-dialog, #modal_overlay')) {
				observed.add(n);
				childObs.observe(n, { attributes: true, attributeFilter: ['class'] });
			}
		}
		const bodyObs = new MutationObserver((muts) => {
			muts.forEach((m) => {
				if (m.type === 'childList') m.addedNodes.forEach(watchChild);
			});
			syncOverlayLock();
		});
		const htmlObs = new MutationObserver(() => {
			if (overlayLocked && !document.documentElement.classList.contains('cb-scroll-lock')) syncOverlayLock();
		});
		function attach() {
			if (!document.body) return;
			Array.prototype.forEach.call(document.body.children, watchChild);
			bodyObs.observe(document.body, { attributes: true, attributeFilter: ['class'], childList: true });
			htmlObs.observe(document.documentElement, { attributes: true, attributeFilter: ['class'] });
			syncOverlayLock();
		}
		if (document.body) attach();
		else document.addEventListener('DOMContentLoaded', attach, { once: true });

		const OVERLAY_PANEL_SEL = '#modal_overlay, .cb-sidebar, .cb-sheet, .cb-dev-dialog, #cb-cmd-modal';
		function canScrollInner(el, dy) {
			if (!el) return false;
			if (el.scrollHeight <= el.clientHeight + 1) return false;
			if (dy < 0 && el.scrollTop <= 0) return false;
			if (dy > 0 && el.scrollTop + el.clientHeight >= el.scrollHeight - 1) return false;
			return true;
		}
		function hasScrollableAncestor(target, dy) {
			const panel = target && target.closest ? target.closest(OVERLAY_PANEL_SEL) : null;
			if (!panel) return false;
			if (panel.matches('.cb-sidebar') && document.body && !document.body.classList.contains('cb-nav-open')) return false;
			for (let cur = target; cur && cur !== document.documentElement; cur = cur.parentElement) {
				if (cur.nodeType === 1) {
					const st = typeof window.getComputedStyle === 'function' ? window.getComputedStyle(cur) : null;
					const ov = st ? st.overflowY : '';
					if ((ov === 'auto' || ov === 'scroll' || ov === 'overlay') && canScrollInner(cur, dy)) return true;
				}
				if (cur === panel) break;
			}
			return false;
		}
		let touchStartY = 0;
		document.addEventListener('touchstart', (e) => {
			if (e.touches && e.touches.length === 1) touchStartY = e.touches[0].clientY;
		}, { passive: true });
		document.addEventListener('touchmove', (e) => {
			if (!overlayLocked) return;
			const target = e.target && e.target.nodeType === 1 ? e.target : null;
			const dy = e.touches && e.touches.length === 1 ? (touchStartY - e.touches[0].clientY) : 0;
			if (dy === 0) {
				const panel = target && target.closest ? target.closest(OVERLAY_PANEL_SEL) : null;
				if (panel) return;
			}
			if (!hasScrollableAncestor(target, dy) && e.cancelable) e.preventDefault();
		}, { passive: false });
		document.addEventListener('wheel', (e) => {
			if (!overlayLocked) return;
			const target = e.target && e.target.nodeType === 1 ? e.target : null;
			if (!hasScrollableAncestor(target, e.deltaY) && e.cancelable) e.preventDefault();
		}, { passive: false });
	})();

	/* Initial palette is applied inside _edgeInitShell after page/preview setup completes. */

	/* ---- Quick Search Modal (Ctrl+K / mobile button) ---- */
	let searchOpen = false;
	function openSearch() {
		if (searchOpen) return;
		searchOpen = true;
		const items = [];

		const cats = (Array.isArray(C._edgeCategories) && C._edgeCategories.length)
			? C._edgeCategories
			: (C._navModel && Array.isArray(C._navModel.categories) ? C._navModel.categories : []);
		cats.forEach((cat) => {
			(cat.children || []).forEach((ch) => {
				items.push(prepareSearchItem({
					kind: cat.title || 'Page',
					title: ch.title || ch.name,
					sub: ch.path,
					search: (cat.title || '') + ' ' + (ch.title || '') + ' ' + (ch.path || ''),
					run: () => { if (ch.url) window.location.assign(ch.url); }
				}));
			});
		});

		if (!items.length) {
			document.querySelectorAll('#topmenu a[href]').forEach((a) => {
				const title = (a.textContent || '').trim();
				if (!title) return;
				items.push(prepareSearchItem({
					kind: 'Page',
					title: title,
					sub: a.getAttribute('href'),
					search: title,
					run: () => window.location.assign(a.href)
				}));
			});
		}

		items.push(
			prepareSearchItem({
				kind: 'Action',
				title: 'Wi-Fi Walk Test (Room Signal & AP Roaming)',
				sub: 'Live dBm survey for phone & mesh/AP handoff',
				search: 'wifi wireless walk test signal dbm roaming mesh ap survey',
				run: () => openWalkTest()
			}),
			prepareSearchItem({
				kind: 'Action',
				title: 'Toggle Privacy Mask',
				sub: 'Blur WAN/LAN IPs, MACs, and Wi-Fi SSIDs for screenshots',
				search: 'privacy mask blur hide ip mac ssid screenshot',
				run: () => applyPrivacy(!document.body.classList.contains('cb-privacy'))
			}),
			prepareSearchItem({
				kind: 'Action',
				title: 'Toggle OLED Black Surface (' + (getStore(PALETTE_KEY, '') === 'oled' ? 'On' : 'Off') + ')',
				sub: 'Switch between shipping Carbon default and pure OLED black',
				search: 'palette theme oled black dark default appearance',
				run: () => {
					const cur = getStore(PALETTE_KEY, '');
					applyPalette(cur === 'oled' ? '' : 'oled');
				}
			})
		);

		const devs = C._edgeDash && C._edgeDash.st && Array.isArray(C._edgeDash.st.devices) ? C._edgeDash.st.devices : [];
		devs.forEach((d) => {
			const name = d.alias || d.hostname || d.ipaddr || d.macaddr || 'Device';
			const ip = d.ipaddr || d.ip6addr || '';
			const mac = (d.macaddr || '').toUpperCase();
			const wifi = d.wifi ? ('Wi-Fi ' + (d.wifi.band || '') + (d.wifi.signal != null ? ' ' + d.wifi.signal + ' dBm' : '')) : (d.port ? 'Wired ' + d.port : 'Device');
			items.push(prepareSearchItem({
				kind: 'Device',
				title: name,
				sub: [ip, mac, wifi].filter(Boolean).join(' · '),
				search: name + ' ' + (d.hostname || '') + ' ' + ip + ' ' + mac + ' ' + wifi,
				run: () => {
					const devUrl = C._edgeUrls && C._edgeUrls.devices;
					if (devUrl) window.location.assign(devUrl);
				}
			}));
		});

		let activeIdx = 0;
		let filtered = items.slice(0, 12);

		const input = el('input', {
			class: 'cb-cmd-input',
			type: 'search',
			placeholder: 'Search LuCI pages, WireGuard, Wireless, devices…',
			'aria-label': 'Quick Search'
		});
		const closeBtn = el('button', {
			type: 'button',
			class: 'cb-cmd-close',
			'aria-label': 'Close search',
			html: ico('close')
		});
		const listEl = el('div', { class: 'cb-cmd-list', role: 'listbox' });
		const scrim = el('div', { class: 'cb-cmd-scrim' }, [
			el('div', { class: 'cb-cmd-modal', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Quick Search' }, [
				el('div', { class: 'cb-cmd-head' }, [
					icoSpan('search'),
					input,
					el('span', { class: 'cb-kbd-hint', text: 'ESC' }),
					closeBtn
				]),
				listEl
			])
		]);

		const syncViewport = () => {
			if (!window.visualViewport) return;
			const vv = window.visualViewport;
			scrim.style.top = vv.offsetTop + 'px';
			scrim.style.height = vv.height + 'px';
		};

		const close = () => {
			if (!searchOpen) return;
			searchOpen = false;
			document.removeEventListener('keydown', onKey);
			if (window.visualViewport) {
				window.visualViewport.removeEventListener('resize', syncViewport);
				window.visualViewport.removeEventListener('scroll', syncViewport);
			}
			lockPageScroll(false);
			scrim.remove();
		};

		const paint = () => {
			listEl.innerHTML = '';
			if (!filtered.length) {
				listEl.appendChild(el('div', { class: 'cb-empty', text: 'No matching pages or devices' }));
				return;
			}
			filtered.forEach((it, idx) => {
				const btn = el('button', {
					type: 'button',
					class: 'cb-cmd-item' + (idx === activeIdx ? ' active' : ''),
					onClick: () => { close(); it.run(); }
				}, [
					el('div', { class: 'cb-cmd-item-main' }, [
						el('span', { class: 'cb-cmd-item-title', text: it.title }),
						it.sub ? el('span', { class: 'cb-cmd-item-sub', text: it.sub }) : null
					]),
					el('div', { class: 'cb-cmd-item-right' }, [
						el('span', { class: 'cb-cmd-kind', text: it.kind }),
						el('span', { class: 'cb-cmd-item-arrow', 'aria-hidden': 'true', html: ico('chevron') })
					])
				]);
				listEl.appendChild(btn);
			});
		};

		input.addEventListener('input', () => {
			const q = input.value.trim();
			filtered = q ? rankSearchItems(q, items, 16) : items.slice(0, 12);
			activeIdx = 0;
			paint();
		});

		const onKey = (e) => {
			if (e.key === 'Escape') { e.preventDefault(); close(); }
			else if (e.key === 'ArrowDown' && filtered.length) {
				e.preventDefault(); activeIdx = (activeIdx + 1) % filtered.length; paint();
				const act = listEl.children[activeIdx]; if (act) act.scrollIntoView({ block: 'nearest' });
			}
			else if (e.key === 'ArrowUp' && filtered.length) {
				e.preventDefault(); activeIdx = (activeIdx - 1 + filtered.length) % filtered.length; paint();
				const act = listEl.children[activeIdx]; if (act) act.scrollIntoView({ block: 'nearest' });
			}
			else if (e.key === 'Enter' && filtered[activeIdx]) {
				e.preventDefault(); const pick = filtered[activeIdx]; close(); pick.run();
			}
		};

		closeBtn.addEventListener('click', close);
		scrim.addEventListener('click', (e) => { if (e.target === scrim) close(); });
		trapOverlayScroll(scrim, listEl);
		document.addEventListener('keydown', onKey);
		if (window.visualViewport) {
			syncViewport();
			window.visualViewport.addEventListener('resize', syncViewport);
			window.visualViewport.addEventListener('scroll', syncViewport);
		}
		lockPageScroll(true);
		document.body.appendChild(scrim);
		paint();
		input.focus();
	}

	/* ---- Phone-first Wi-Fi Walk Test (uses Carbon's .cb-sheet bottom-sheet) ---- */
	function signalTier(dbm) {
		if (dbm == null || !isFinite(dbm)) return { label: '—', cls: 'off' };
		if (dbm >= -60) return { label: 'Excellent', cls: 'ok' };
		if (dbm >= -70) return { label: 'Good', cls: 'ok' };
		if (dbm >= -80) return { label: 'Fair', cls: 'off' };
		return { label: 'Weak', cls: 'bad' };
	}

	function parseSignalDbm(raw) {
		if (raw == null || raw === '') return null;
		const n = Number(raw);
		return isFinite(n) ? Math.round(n) : null;
	}

	function normalizeWalkBand(radCfg, iw) {
		const b = radCfg && radCfg.band ? String(radCfg.band).trim().toLowerCase() : '';
		if (b === '6g' || b === '6ghz') return '6 GHz';
		if (b === '5g' || b === '5ghz') return '5 GHz';
		if (b === '2g' || b === '2.4g' || b === '2.4ghz') return '2.4 GHz';
		const freq = iw && isFinite(Number(iw.frequency)) ? Number(iw.frequency) : 0;
		if (freq >= 5925) return '6 GHz';
		if (freq >= 4900) return '5 GHz';
		if (freq > 0) return '2.4 GHz';
		const ch = iw && isFinite(Number(iw.channel)) ? Number(iw.channel) : 0;
		if (ch > 14) return '5 GHz';
		if (ch > 0) return '2.4 GHz';
		return '';
	}

	function extractWalkStations(w, stations, devList) {
		const ifaceList = [];
		const seenIface = {};
		const ifaceMeta = {};
		Object.keys(w || {}).forEach((rk) => {
			const rad = w[rk] || {};
			(rad.interfaces || []).forEach((it) => {
				if (!it) return;
				const iw = it.iwinfo || {};
				const ifname = it.ifname || iw.ifname || it.device || '';
				if (!ifname || seenIface[ifname]) return;
				seenIface[ifname] = true;
				ifaceList.push(ifname);
				ifaceMeta[ifname] = {
					ssid: iw.ssid || (it.config && it.config.ssid) || (rad.config && rad.config.ssid) || '',
					bssid: String(iw.bssid || iw.macaddr || '').toUpperCase(),
					band: normalizeWalkBand(rad.config, iw)
				};
			});
		});

		const nameByMac = {};
		(Array.isArray(devList) ? devList : []).forEach((d) => {
			if (d && d.macaddr) nameByMac[String(d.macaddr).toLowerCase()] = d.alias || d.hostname || d.ipaddr || d.macaddr;
		});

		const rawList = Array.isArray(stations) ? stations : [];
		const entries = [];
		const seenKey = {};
		rawList.forEach((st) => {
			if (!st || !st.mac) return;
			const mac = String(st.mac).toLowerCase();
			const ifname = st.ifname || '';
			const key = mac + '@' + ifname;
			if (seenKey[key]) return;
			seenKey[key] = true;
			const meta = ifaceMeta[ifname] || {};
			const sig = parseSignalDbm(st.signal);
			const txRaw = (st.tx && (st.tx.rate || st.tx.bitrate)) || st.tx_rate || 0;
			const rxRaw = (st.rx && (st.rx.rate || st.rx.bitrate)) || st.rx_rate || 0;
			const txMbps = txRaw > 0 ? Math.round(Number(txRaw) / 1000) : null;
			const rxMbps = rxRaw > 0 ? Math.round(Number(rxRaw) / 1000) : null;
			const rate = (txMbps || rxMbps) ? ((rxMbps != null ? rxMbps : '—') + '/' + (txMbps != null ? txMbps : '—') + ' Mbps') : '';
			entries.push({
				key: key,
				mac: mac,
				ifname: ifname,
				name: nameByMac[mac] || mac.toUpperCase(),
				signal: sig,
				band: meta.band || '',
				ssid: meta.ssid || '',
				bssid: meta.bssid || '',
				rate: rate
			});
		});
		entries.sort((a, b) => ((b.signal != null ? b.signal : -999) - (a.signal != null ? a.signal : -999)));
		return { ifnames: ifaceList, ifaceMeta: ifaceMeta, entries: entries };
	}

	function openWalkTest() {
		if (document.getElementById('cb-walk-sheet')) return;
		const P = C._edgeProvider || (C._edgeDash && C._edgeDash.P) || (typeof window !== 'undefined' && window.CarbonPreview && window.CarbonPreview.provider);
		const rooms = ['Living Room', 'Bedroom', 'Study', 'Kitchen', 'Balcony'];
		let selectedRoom = rooms[0];
		let selectedKey = '';
		let selectedMac = '';
		let autoTimer = null;
		let bssidByMac = {};
		let logs = [];
		let latestReading = null;
		let addingRoom = false;

		const scrim = el('div', { class: 'cb-sheet-scrim show' });
		const statusDbm = el('div', { class: 'cb-walk-dbm', html: '—<small>dBm</small>' });
		const statusTier = el('span', { class: 'cb-pill off', text: 'Scanning…' });
		const statusMeta = el('div', { class: 'cb-wg-sub cb-mask', text: 'Connect your phone or laptop to Wi-Fi and walk between rooms.' });
		const clientLb = typeof C.listbox === 'function'
			? C.listbox({
				options: [{ value: '', label: 'Scanning Wi-Fi clients…' }],
				value: '',
				label: 'Track Wi-Fi client',
				className: 'cb-walk-select',
				matchWidth: true,
				onChange: (v) => {
					selectedKey = v || '';
					selectedMac = selectedKey ? selectedKey.split('@')[0] : '';
					sampleOnce();
				}
			})
			: null;
		const clientSel = clientLb ? clientLb.el : el('select', { class: 'cb-walk-select', 'aria-label': 'Track Wi-Fi client' });
		const roomsWrap = el('div', { class: 'cb-walk-rooms' });
		const roomAddWrap = el('div', { class: 'cb-walk-add-row hidden' });
		const roomInput = el('input', {
			type: 'text',
			class: 'cbi-input-text cb-walk-room-input',
			placeholder: 'Room name (e.g. Hallway)',
			maxlength: '32',
			'aria-label': 'New room name'
		});
		const roomConfirmBtn = el('button', { type: 'button', class: 'cbi-button cbi-button-apply', text: 'Add' });
		const roomCancelBtn = el('button', { type: 'button', class: 'cbi-button', text: 'Cancel' });
		roomAddWrap.appendChild(roomInput);
		roomAddWrap.appendChild(roomConfirmBtn);
		roomAddWrap.appendChild(roomCancelBtn);

		const logWrap = el('div', { class: 'cb-walk-log' });
		const autoBtn = el('button', { type: 'button', class: 'cbi-button', text: 'Auto-track: Off' });
		const logBtn = el('button', { type: 'button', class: 'cbi-button cbi-button-apply', text: 'Log Room Sample', disabled: true });
		const exportBtn = el('button', { type: 'button', class: 'cbi-button', text: 'Export JSON', disabled: true });
		const clearBtn = el('button', { type: 'button', class: 'cbi-button cbi-button-reset', text: 'Clear', disabled: true });
		const closeBtn = el('button', { type: 'button', class: 'cb-sheet-close', 'aria-label': 'Close', html: ico('close') });
		const bodyEl = el('div', { class: 'cb-sheet-body' }, [
			el('div', { class: 'cb-walk-live' }, [
				el('div', { style: 'min-width:0' }, [statusDbm, statusMeta]),
				statusTier
			]),
			el('div', { class: 'cb-walk-select-wrap cb-mask' }, [clientSel]),
			roomsWrap,
			roomAddWrap,
			el('div', { class: 'cb-walk-actions' }, [logBtn, autoBtn, exportBtn, clearBtn]),
			logWrap
		]);

		const sheet = el('div', { id: 'cb-walk-sheet', class: 'cb-sheet show', role: 'dialog', 'aria-modal': 'true', 'aria-label': 'Wi-Fi Walk Test' }, [
			el('div', { class: 'cb-sheet-head' }, [
				el('h3', { text: 'Wi-Fi Walk Test' }),
				closeBtn
			]),
			bodyEl
		]);

		const setButtonStates = () => {
			logBtn.disabled = !latestReading;
			exportBtn.disabled = logs.length === 0;
			clearBtn.disabled = logs.length === 0;
		};

		const closeRoomPrompt = () => {
			addingRoom = false;
			roomAddWrap.classList.add('hidden');
			roomInput.value = '';
		};

		const commitRoom = () => {
			const clean = roomInput.value.trim().slice(0, 32);
			if (clean) {
				if (rooms.indexOf(clean) < 0) rooms.push(clean);
				selectedRoom = clean;
				paintRooms();
			}
			closeRoomPrompt();
		};

		roomConfirmBtn.addEventListener('click', commitRoom);
		roomCancelBtn.addEventListener('click', closeRoomPrompt);
		roomInput.addEventListener('keydown', (e) => {
			if (e.key === 'Enter') { e.preventDefault(); commitRoom(); }
			else if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); closeRoomPrompt(); }
		});

		const paintRooms = () => {
			roomsWrap.innerHTML = '';
			rooms.forEach((r) => {
				roomsWrap.appendChild(el('button', {
					type: 'button',
					class: 'cb-walk-room' + (r === selectedRoom ? ' active' : ''),
					text: r,
					onClick: () => { selectedRoom = r; paintRooms(); }
				}));
			});
			roomsWrap.appendChild(el('button', {
				type: 'button',
				class: 'cb-walk-room',
				text: '+ Room',
				onClick: () => {
					addingRoom = !addingRoom;
					roomAddWrap.classList.toggle('hidden', !addingRoom);
					if (addingRoom) roomInput.focus();
				}
			}));
		};

		const paintLogs = () => {
			logWrap.innerHTML = '';
			setButtonStates();
			if (!logs.length) {
				logWrap.appendChild(el('p', { class: 'cb-empty', text: 'Tap "Log Room Sample" in each room to record signal strength and AP/mesh handoff.' }));
				return;
			}
			logs.slice().reverse().forEach((entry) => {
				const tier = signalTier(entry.signal);
				logWrap.appendChild(el('div', { class: 'cb-walk-entry' }, [
					el('div', { style: 'min-width:0' }, [
						el('div', { style: 'font-weight:600;font-size:13px' }, [
							entry.room,
							entry.roamed ? el('span', { class: 'cb-walk-roam', text: 'AP Roamed' }) : null
						]),
						el('div', { class: 'cb-wg-sub cb-mask', text: [entry.band, entry.ssid, entry.rate, entry.bssid ? 'AP ' + entry.bssid : ''].filter(Boolean).join(' · ') })
					]),
					el('span', { class: 'cb-pill sm ' + tier.cls, text: entry.signal != null ? (entry.signal + ' dBm') : '—' })
				]));
			});
		};

		const recordCurrent = (auto) => {
			if (!latestReading) return;
			const mac = latestReading.mac || '';
			const prevBssid = mac ? (bssidByMac[mac] || '') : '';
			const roamed = !!(prevBssid && latestReading.bssid && prevBssid !== latestReading.bssid);
			if (mac && latestReading.bssid) bssidByMac[mac] = latestReading.bssid;
			if (auto && !roamed && logs.length && logs[logs.length - 1].room === selectedRoom && logs[logs.length - 1].mac === mac &&
				logs[logs.length - 1].signal != null && latestReading.signal != null && Math.abs(logs[logs.length - 1].signal - latestReading.signal) < 3)
				return;
			logs.push({
				room: selectedRoom,
				mac: mac,
				client: latestReading.name || '',
				signal: latestReading.signal,
				band: latestReading.band,
				ssid: latestReading.ssid,
				bssid: latestReading.bssid,
				rate: latestReading.rate,
				roamed: roamed,
				at: new Date().toISOString()
			});
			paintLogs();
		};

		let pollActive = true;
		let sampleSeq = 0;
		const setEmptyClient = (tierText, metaText, optLabel) => {
			latestReading = null;
			if (clientLb) clientLb.setOptions([{ value: '', label: optLabel }], '');
			else {
				clientSel.innerHTML = '';
				clientSel.appendChild(el('option', { value: '', text: optLabel }));
			}
			statusDbm.innerHTML = '—<small>dBm</small>';
			statusTier.className = 'cb-pill off';
			statusTier.textContent = tierText;
			statusMeta.textContent = metaText;
			setButtonStates();
		};

		const sampleOnce = async () => {
			if (!pollActive) return;
			if (!P || typeof P.wireless !== 'function' || typeof P.stations !== 'function') {
				setEmptyClient('Unavailable', 'Wireless telemetry is unavailable on this page.', 'Wireless telemetry unavailable');
				return;
			}
			const seq = ++sampleSeq;
			try {
				const w = await P.wireless();
				if (!pollActive || seq !== sampleSeq) return;
				const prep = extractWalkStations(w, [], []);
				if (!prep.ifnames.length) {
					setEmptyClient('No Wi-Fi AP', 'Enable a wireless interface (2.4 / 5 / 6 GHz) to survey signal.', 'No active wireless radios');
					return;
				}
				const stations = await P.stations(prep.ifnames);
				if (!pollActive || seq !== sampleSeq) return;
				if (stations === null) {
					setEmptyClient('Permission denied', 'Station signal access unavailable — log out and log back in.', 'Station permission unavailable');
					return;
				}
				const devList = (C._edgeDash && C._edgeDash.st && C._edgeDash.st.devices) || [];
				const { entries } = extractWalkStations(w, stations, devList);
				if (!entries.length) {
					setEmptyClient('No client', 'Connect a phone or laptop over Wi-Fi to measure live RSSI.', 'No active Wi-Fi clients found');
					return;
				}

				const opts = entries.map((st) => ({
					value: st.key,
					label: st.name + ' (' + [st.band || st.ifname || 'Wi-Fi', st.signal != null ? (st.signal + ' dBm') : '—'].join(' · ') + ')'
				}));

				let picked = (selectedKey && entries.find((e) => e.key === selectedKey)) ||
					(selectedMac && entries.find((e) => e.mac === selectedMac)) ||
					entries[0];
				selectedKey = picked.key;
				selectedMac = picked.mac;

				if (clientLb) {
					clientLb.setOptions(opts, selectedKey);
				} else {
					clientSel.innerHTML = '';
					opts.forEach((o) => clientSel.appendChild(el('option', { value: o.value, text: o.label })));
					clientSel.value = selectedKey;
				}

				latestReading = picked;
				const tier = signalTier(picked.signal);
				statusDbm.innerHTML = (picked.signal != null ? picked.signal : '—') + '<small>dBm</small>';
				statusTier.className = 'cb-pill ' + tier.cls;
				statusTier.textContent = tier.label;
				statusMeta.textContent = [picked.ssid, picked.band, picked.rate, picked.bssid ? 'BSSID ' + picked.bssid : ''].filter(Boolean).join(' · ') || 'Connected Wi-Fi station';
				setButtonStates();
				if (autoTimer) recordCurrent(true);
			} catch (e) {
				if (!pollActive || seq !== sampleSeq) return;
				setEmptyClient('Error', 'Unable to read Wi-Fi stations right now.', 'Scan failed — retrying');
			}
		};

		if (!clientLb && clientSel.addEventListener) {
			clientSel.addEventListener('change', () => {
				selectedKey = clientSel.value || '';
				selectedMac = selectedKey ? selectedKey.split('@')[0] : '';
				sampleOnce();
			});
		}
		logBtn.addEventListener('click', () => recordCurrent(false));
		attachHoldAction(clearBtn, {
			hintText: 'Hold to clear samples',
			nudgeLabel: 'Hold…',
			onConfirm: () => { logs = []; bssidByMac = {}; paintLogs(); }
		});
		autoBtn.addEventListener('click', () => {
			if (autoTimer) {
				clearInterval(autoTimer);
				autoTimer = null;
				autoBtn.textContent = 'Auto-track: Off';
				autoBtn.classList.remove('cbi-button-positive');
			} else {
				autoTimer = setInterval(() => { if (!document.hidden) sampleOnce(); }, 2500);
				autoBtn.textContent = 'Auto-track: On (2.5s)';
				autoBtn.classList.add('cbi-button-positive');
			}
		});
		exportBtn.addEventListener('click', () => {
			if (!logs.length) return;
			const payload = JSON.stringify({
				generated: new Date().toISOString(),
				samples: logs.map((l) => ({
					room: l.room,
					signal: l.signal,
					band: l.band,
					ssid: l.ssid,
					bssid: l.bssid,
					roamed: l.roamed,
					rate: l.rate,
					at: l.at
				}))
			}, null, 2);
			const blob = new Blob([payload], { type: 'application/json' });
			const url = URL.createObjectURL(blob);
			const a = document.createElement('a');
			a.href = url;
			a.download = 'wifi-walk-test.json';
			a.click();
			setTimeout(() => URL.revokeObjectURL(url), 4000);
		});

		const onVis = () => { if (!document.hidden && pollActive) sampleOnce(); };
		const close = () => {
			pollActive = false;
			if (autoTimer) clearInterval(autoTimer);
			clearInterval(liveTimer);
			document.removeEventListener('visibilitychange', onVis);
			if (clientLb && typeof clientLb.close === 'function') clientLb.close();
			document.removeEventListener('keydown', onKey);
			lockPageScroll(false);
			scrim.remove();
			sheet.remove();
			document.body.classList.remove('cb-sheet-open');
		};
		const onKey = (e) => { if (e.key === 'Escape') close(); };
		closeBtn.addEventListener('click', close);
		scrim.addEventListener('click', close);
		trapOverlayScroll(scrim, bodyEl);
		document.addEventListener('keydown', onKey);
		document.addEventListener('visibilitychange', onVis);

		paintRooms();
		paintLogs();
		lockPageScroll(true);
		document.body.appendChild(scrim);
		document.body.appendChild(sheet);
		document.body.classList.add('cb-sheet-open');
		sampleOnce();
		const liveTimer = setInterval(() => { if (!document.hidden) sampleOnce(); }, 2500);
	}

	C._edgeNormalizeWalkBand = normalizeWalkBand;
	C._edgeExtractWalkStations = extractWalkStations;
	C._edgeWalkTest = openWalkTest;

	/* ---- WireGuard Tunnels Card (read-only via luci.wireguard.getWgInstances) ---- */
	function fmtAge(epochSec) {
		if (!epochSec || epochSec <= 0) return 'No handshake';
		const diff = Math.max(0, Math.floor(Date.now() / 1000) - Number(epochSec));
		if (diff < 60) return diff + 's ago';
		if (diff < 3600) return Math.floor(diff / 60) + 'm ago';
		return Math.floor(diff / 3600) + 'h ago';
	}

	function decorateCardLinks(root) {
		const scope = root || document;
		scope.querySelectorAll('.cb-card-link').forEach((lnk) => {
			if (lnk.querySelector('.cb-link-arrow')) return;
			lnk.appendChild(el('span', { class: 'cb-link-arrow', 'aria-hidden': 'true', html: ico('chevron') }));
		});
	}

	function mountWireGuard(ctx) {
		const P = C._edgeProvider;
		if (!P || typeof P.wireguard !== 'function' || !ctx || !ctx.dash) return;
		const list = el('ul', { class: 'cb-wg-list' });
		const vpnLink = (C._edgeUrls && (C._edgeUrls.wireguard || C._edgeUrls.pbr))
			? el('a', { class: 'cb-card-link', href: C._edgeUrls.wireguard || C._edgeUrls.pbr, text: 'Manage' })
			: null;
		const cardEl = el('div', { class: 'cb-card span-12 hidden', id: 'cb-edge-wg-card' }, [
			el('div', { class: 'cb-card-head' }, [
				el('h3', { text: 'WireGuard VPN' }),
				vpnLink
			]),
			list
		]);

		const firstDetail = ctx.dash.querySelector('.cb-clients, .cb-wireless, .cb-interfaces');
		if (firstDetail) ctx.dash.insertBefore(cardEl, firstDetail);
		else ctx.dash.appendChild(cardEl);
		decorateCardLinks(cardEl);

		const paintWg = async () => {
			if (document.hidden || !document.body.contains(cardEl)) return;
			try {
				const raw = await P.wireguard();
				let entries = (raw && typeof raw === 'object') ? Object.keys(raw).map((k) => Object.assign({ _name: k }, raw[k] || {})) : [];
				if (!entries.length && typeof P.interfaces === 'function') {
					const ifaces = await P.interfaces().catch(() => null);
					const wgIfaces = (Array.isArray(ifaces) ? ifaces : []).filter((iface) => iface && iface.proto === 'wireguard');
					if (wgIfaces.length) {
						entries = wgIfaces.map((iface) => ({
							_name: iface.interface || iface.device || 'wg0',
							name: iface.interface || iface.device || 'wg0',
							_up: !!iface.up,
							_configuredOnly: true,
							peers: []
						}));
					}
				}
				if (!entries.length) {
					cardEl.classList.add('hidden');
					return;
				}
				cardEl.classList.remove('hidden');
				list.innerHTML = '';
				entries.forEach((wg) => {
					const peers = Array.isArray(wg.peers) ? wg.peers : [];
					const peer = peers[0] || null;
					const hs = peer ? Number(peer.latest_handshake || 0) : 0;
					const ageSec = hs > 0 ? Math.max(0, Math.floor(Date.now() / 1000) - hs) : Infinity;
					const up = hs > 0 && ageSec < 300;
					const rx = peer && peer.transfer_rx != null ? ctx.fmt.bytesStr(Number(peer.transfer_rx)) : '0 B';
					const tx = peer && peer.transfer_tx != null ? ctx.fmt.bytesStr(Number(peer.transfer_tx)) : '0 B';
					const ep = peer && peer.endpoint ? peer.endpoint : '';
					const name = wg.name || wg._name || 'wg0';
					const subParts = wg._configuredOnly
						? [wg._up ? 'No handshake · Configured tunnel' : 'Configured tunnel · Waiting for uplink']
						: [
							ep ? ep : null,
							fmtAge(hs),
							'↓ ' + rx + ' · ↑ ' + tx
						].filter(Boolean);
					const badgeText = wg._configuredOnly ? (wg._up ? 'Idle' : 'Standby') : (up ? 'Connected' : 'Idle');
					list.appendChild(el('li', null, [
						el('div', { class: 'cb-wg-main' }, [
							el('span', { class: 'cb-wg-title' }, [
								el('span', { text: name }),
								el('span', { class: 'cb-pill sm ' + (up ? 'ok' : 'off'), text: badgeText })
							]),
							el('span', { class: 'cb-wg-sub cb-mask', text: subParts.join(' · ') })
						]),
						el('div', { class: 'cb-wg-aside' }, [
							peers.length ? el('span', { class: 'cb-card-note', text: peers.length + (peers.length === 1 ? ' peer' : ' peers') }) : null
						])
					]));
				});
			} catch (e) {
				cardEl.classList.add('hidden');
			}
		};

		paintWg();
		setInterval(paintWg, 10000);
	}

	function bindDomEnhancements() {
		bindDestructiveHolds(document);
		decoratePasswordToggles(document);
		initTooltipViewportGuard();
		if (typeof MutationObserver === 'function' && document.body && C._edgeHoldObsTarget !== document.body) {
			if (C._edgeHoldObs) C._edgeHoldObs.disconnect();
			C._edgeHoldObsTarget = document.body;
			C._edgeHoldObs = new MutationObserver(() => {
				bindDestructiveHolds(document);
				decoratePasswordToggles(document);
			});
			C._edgeHoldObs.observe(document.body, { childList: true, subtree: true });
		}
	}

	/* ---- Lifecycle hooks called by carbon.js ---- */
	C._edgeInitShell = function () {
		applyPrivacy(getStore(PRIVACY_KEY, '0') === '1');
		bindDomEnhancements();
		const toolbar = document.querySelector('.cb-toolbar');
		if (!toolbar || document.getElementById('cb-edge-tools')) return;

		const syncToolbarHeight = () => {
			if (!document.documentElement || !toolbar.getBoundingClientRect) return;
			const h = Math.round(toolbar.offsetHeight || toolbar.getBoundingClientRect().height || 52);
			if (h > 0) document.documentElement.style.setProperty('--cb-toolbar-h', h + 'px');
		};
		syncToolbarHeight();
		if (typeof ResizeObserver === 'function' && !toolbar._cbHeightObs) {
			toolbar._cbHeightObs = new ResizeObserver(syncToolbarHeight);
			toolbar._cbHeightObs.observe(toolbar);
		} else if (!C._edgeToolbarResizeBound) {
			C._edgeToolbarResizeBound = true;
			window.addEventListener('resize', syncToolbarHeight);
		}

		const isDemoOled = typeof window !== 'undefined' && !!window.CarbonDemoDefaultOled;
		const firstRouterBoot = (!isStaticPreview() || isDemoOled) && !hasStoredKey(PALETTE_KEY) && !hasStoredKey('carbon.appearance');
		const defPal = defaultPalette();
		const initialPal = firstRouterBoot ? 'oled' : getStore(PALETTE_KEY, (defPal === 'oled' && document.documentElement.getAttribute('data-darkmode') === 'true') ? 'oled' : 'default');
		applyPalette(initialPal, { syncAppearance: firstRouterBoot, restoreAppearance: false });
		const curPal = PALETTES.indexOf(getStore(PALETTE_KEY, defPal)) >= 0 ? getStore(PALETTE_KEY, defPal) : defPal;
		const isPriv = document.body.classList.contains('cb-privacy');

		const searchBtn = el('button', {
			type: 'button', id: 'cb-edge-search', class: 'cb-tool-btn',
			title: 'Quick Search (Ctrl+K)', 'aria-label': 'Quick Search',
			onClick: openSearch
		}, [
			icoSpan('search'),
			el('span', { class: 'cb-tool-label', text: 'Search' })
		]);

		const palActive = curPal === 'oled' && document.documentElement.getAttribute('data-darkmode') === 'true';
		const palBtn = el('button', {
			type: 'button', id: 'cb-edge-palette', class: 'cb-tool-btn' + (palActive ? ' active' : ''),
			'aria-pressed': palActive ? 'true' : 'false',
			title: palActive ? 'OLED Black ON (click for shipping Carbon default)' : 'OLED Black OFF (using shipping Carbon default; click for OLED Black)',
			'aria-label': 'Toggle OLED Black',
			onClick: () => {
				const c = getStore(PALETTE_KEY, defaultPalette());
				const darkActive = document.documentElement.getAttribute('data-darkmode') === 'true';
				applyPalette(c === 'oled' && darkActive ? 'default' : 'oled', { syncAppearance: true, restoreAppearance: true });
			}
		}, [
			icoSpan('palette'),
			el('span', { class: 'cb-tool-label', text: PALETTE_LABEL[curPal] || 'OLED' })
		]);

		const appHost = document.getElementById('cb-appearance');
		if (appHost) {
			appHost.addEventListener('click', () => {
				const syncFromAppearance = () => {
					/* Explicit Auto / Light / Dark switch selects shipping Carbon appearance cleanly */
					applyPalette('default', { syncAppearance: false, restoreAppearance: false });
				};
				if (typeof window.requestAnimationFrame === 'function') window.requestAnimationFrame(syncFromAppearance);
				else window.setTimeout(syncFromAppearance, 0);
			});
		}

		const privBtn = el('button', {
			type: 'button', id: 'cb-edge-privacy', class: 'cb-tool-btn' + (isPriv ? ' active' : ''),
			'aria-pressed': isPriv ? 'true' : 'false',
			title: isPriv ? 'Privacy mask ON (IPs, MACs, SSIDs blurred)' : 'Privacy mask OFF (click to mask IPs/MACs/SSIDs)',
			'aria-label': 'Toggle Privacy Mask',
			onClick: () => applyPrivacy(!document.body.classList.contains('cb-privacy'))
		}, [
			icoSpan(isPriv ? 'eyeOff' : 'eye'),
			el('span', { class: 'cb-tool-label', text: isPriv ? 'Masked' : 'Privacy' })
		]);

		const box = el('div', { id: 'cb-edge-tools', class: 'cb-edge-tools' }, [searchBtn, palBtn, privBtn]);
		const appearance = document.getElementById('cb-appearance');
		if (appearance && appearance.parentNode === toolbar) {
			toolbar.insertBefore(box, appearance);
		} else {
			toolbar.appendChild(box);
		}

		if (!C._edgeKeyBound) {
			C._edgeKeyBound = true;
			document.addEventListener('keydown', (e) => {
				if ((e.ctrlKey || e.metaKey) && String(e.key).toLowerCase() === 'k') {
					e.preventDefault();
					openSearch();
				}
			});
		}
	};

	function attachWalkButton(ctx) {
		const wirelessHead = ctx && ctx.view && ctx.view.wireless && ctx.view.wireless.el
			? ctx.view.wireless.el.querySelector('.cb-card-head')
			: null;
		if (wirelessHead && !wirelessHead.querySelector('.cb-walk-btn')) {
			const walkBtn = el('button', {
				type: 'button',
				class: 'cb-walk-btn',
				title: 'Open phone-first Wi-Fi Walk Test',
				onClick: openWalkTest
			}, [
				icoSpan('wifi'),
				el('span', { text: 'Walk Test' })
			]);
			const existingLink = wirelessHead.querySelector('.cb-card-link');
			let actions = wirelessHead.querySelector('.cb-card-actions');
			if (!actions) {
				actions = el('div', { class: 'cb-card-actions' });
				actions.appendChild(walkBtn);
				if (existingLink) actions.appendChild(existingLink);
				wirelessHead.appendChild(actions);
			} else {
				actions.insertBefore(walkBtn, actions.firstChild);
			}
		}
	}

	C._edgeRender = function (view, dash) {
		if (C._edgeDash) {
			C._edgeDash.view = view || C._edgeDash.view;
			C._edgeDash.dash = dash || C._edgeDash.dash;
			attachWalkButton(C._edgeDash);
			decorateCardLinks(C._edgeDash.dash || document);
		}
	};

	C._edgeMount = function (ctx) {
		mountWireGuard(ctx);
		attachWalkButton(ctx);
		decorateCardLinks((ctx && ctx.dash) || document);
	};
})(window, document);
