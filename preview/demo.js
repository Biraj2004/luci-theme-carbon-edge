/* Static demo controller. No LuCI/RPC calls and no router credentials. */
(function () {
	'use strict';
	const P = window.CarbonPreview, T = P.T, C = window.Carbon;
	const params = new URLSearchParams(location.search);
	const overview = 'admin/status/overview';
	const requested = params.get('page') || (location.hash.startsWith('#admin/') ? location.hash.slice(1) : overview);
	const active = P.paths.includes(requested) ? requested : overview;
	const view = document.getElementById('view');
	const esc = (v) => String(v == null ? '' : v).replace(/[&<>"']/g, (s) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[s]));
	const link = (path, label) => '<a href="' + esc(P.url(path)) + '">' + esc(label) + '</a>';
	const button = (label, action, style) => '<button type="button" class="btn cbi-button cbi-button-' + (style || 'neutral') + '" data-action="' + action + '">' + esc(label) + '</button>';
	const badge = (on) => '<span class="label' + (on ? ' success' : '') + '">' + T(on ? 'Enabled' : 'Disabled', on ? '已启用' : '已禁用') + '</span>';
	const section = (title, content) => '<section class="cbi-section"><h3>' + esc(title) + '</h3>' + content + '</section>';
	const table = (headers, rows) => '<div class="table cbi-section-table" role="table"><div class="tr cbi-section-table-titles" role="row">' + headers.map((v) => '<div class="th" role="columnheader">' + esc(v) + '</div>').join('') + '</div>' + rows.map((row) => '<div class="tr cbi-section-table-row" role="row">' + row.map((v, i) => '<div class="td" role="cell" data-title="' + esc(headers[i]) + '">' + v + '</div>').join('') + '</div>').join('') + '</div>';
	const field = (label, id, input, help) => '<div class="cbi-value"><label class="cbi-value-title" for="' + id + '">' + esc(label) + '</label><div class="cbi-value-field">' + input + (help ? '<div class="cbi-value-description">' + esc(help) + '</div>' : '') + '</div></div>';
	const input = (id, value, attrs) => '<input class="cbi-input-text" id="' + id + '" name="' + id + '" value="' + esc(value) + '" ' + (attrs || '') + '>';
	const pwInput = (id, value, attrs) => '<div class="control-group"><input class="cbi-input-password" id="' + id + '" name="' + id + '" value="' + esc(value) + '" ' + (attrs || '') + '><button type="button" class="btn cbi-button cbi-button-neutral" title="' + esc(T('Reveal/hide password', '显示/隐藏密码')) + '">*</button></div>';
	const check = (id, on) => '<input type="checkbox" id="' + id + '" name="' + id + '"' + (on ? ' checked' : '') + '>';
	const select = (id, options, current) => '<select id="' + id + '" name="' + id + '">' + options.map(([value, label]) => '<option value="' + value + '"' + (String(current) === value ? ' selected' : '') + '>' + esc(label) + '</option>').join('') + '</select>';
	const form = (id, content) => '<form id="' + id + '"><div class="cbi-section-node">' + content + '</div><div class="cbi-page-actions"><button type="submit" class="btn cbi-button cbi-button-apply">' + T('Save & apply', '保存并应用') + '</button><button type="reset" class="btn cbi-button cbi-button-reset">' + T('Reset', '复位') + '</button></div></form>';
	const intro = (title, description) => '<div class="demo-intro"><h2>' + esc(title) + '</h2><p>' + esc(description) + '</p></div>';
	let toastTimer;
	function toast(message) {
		const el = document.getElementById('demo-toast');
		el.textContent = message;
		clearTimeout(toastTimer);
		toastTimer = setTimeout(() => { el.textContent = ''; }, 4500);
	}
	const saved = () => toast(T('Demo settings saved for this tab.', '演示设置已保存到当前标签页。'));
	function download(name, content) {
		const blob = new Blob([content], { type: 'application/json' });
		const url = URL.createObjectURL(blob), a = document.createElement('a');
		a.href = url; a.download = name; a.click();
		setTimeout(() => URL.revokeObjectURL(url), 1000);
	}
	function confirmDemo(title, description, callback) {
		const dialog = document.createElement('dialog');
		dialog.className = 'demo-dialog';
		dialog.setAttribute('aria-labelledby', 'demo-dialog-title');
		dialog.innerHTML = '<h3 id="demo-dialog-title">' + esc(title) + '</h3><p>' + esc(description) + '</p><div class="demo-tools">' + button(T('Cancel', '取消'), 'cancel') + button(T('Confirm', '确认'), 'confirm', 'apply') + '</div>';
		document.body.appendChild(dialog);
		dialog.addEventListener('close', () => dialog.remove());
		dialog.querySelector('[data-action="cancel"]').onclick = () => dialog.close();
		dialog.querySelector('[data-action="confirm"]').onclick = () => { dialog.close(); callback(); };
		dialog.showModal();
	}

	/* [LuCI code, native name, short label, ?lang= value] */
	const DEMO_LANGUAGES = [
		['en', 'English', 'EN', 'en'], ['de', 'Deutsch', 'DE', 'de'], ['es', 'Español', 'ES', 'es'],
		['fr', 'Français', 'FR', 'fr'], ['it', 'Italiano', 'IT', 'it'], ['ja', '日本語', 'JA', 'ja'],
		['ko', '한국어', 'KO', 'ko'], ['pt_br', 'Português do Brasil', 'PT', 'pt-BR'], ['ru', 'Русский', 'RU', 'ru'],
		['tr', 'Türkçe', 'TR', 'tr'], ['vi', 'Tiếng Việt', 'VI', 'vi'],
		['zh_hans', '简体中文', '简', 'zh-Hans'], ['zh_hant', '繁體中文', '繁', 'zh-Hant']
	];
	/* keep a requested catalogue language (?lang=de); demo-only text is English or Chinese */
	if (/^zh/i.test(document.documentElement.lang)) document.documentElement.lang = /hant|tw|hk|mo/i.test(document.documentElement.lang) ? 'zh-Hant' : 'zh-Hans';
	document.body.dataset.page = active.replaceAll('/', '-');
	document.body.className = T('lang_en', 'lang_zh_Hans');
	document.title = P.title(active).filter(Boolean).join(' · ') + ' — Carbon Edge';
	document.querySelector('.cb-brand').href = P.url(overview);
	document.querySelector('.cb-brand-text strong').textContent = P.settings.hostname;
	const defaultLogoSrc = document.querySelector('.cb-brand-logo')?.getAttribute('src') || '../htdocs/luci-static/carbon-edge/logo.svg';
	function applyDemoLogo(src) {
		const finalSrc = src || defaultLogoSrc;
		document.querySelectorAll('.cb-brand-logo, .cb-hero-icon img').forEach((img) => {
			img.src = finalSrc;
			if (src) img.setAttribute('data-custom', '');
			else img.removeAttribute('data-custom');
		});
		document.querySelectorAll('link[rel="icon"], link[rel="apple-touch-icon"]').forEach((lnk) => {
			lnk.href = finalSrc;
			if (src) lnk.removeAttribute('type');
		});
	}
	function wirePasswordToggles(root) {
		if (!root) return;
		root.querySelectorAll('.control-group').forEach((grp) => {
			const inp = grp.querySelector('input[type="password"], input.cbi-input-password');
			const btn = grp.querySelector('button');
			if (!inp || !btn || btn.dataset.demoPwWired) return;
			btn.dataset.demoPwWired = '1';
			btn.addEventListener('click', () => {
				inp.type = inp.type === 'password' ? 'text' : 'password';
			});
		});
		if (typeof C._edgeDecoratePasswordToggles === 'function') C._edgeDecoratePasswordToggles(root);
	}
	if (P.settings.width === 'full' && C.contentWidth && typeof C.contentWidth.set === 'function') C.contentWidth.set('full');
	if (P.settings.logo) applyDemoLogo(P.settings.logo);

	document.getElementById('demo-banner').innerHTML = '<span><strong>CARBON EDGE v' + esc(P.meta.themeVersion) + '</strong>' + T('OpenWrt 25.12.7 · 79 device icons · 177 brands · 12.4k+ OUIs · OLED Black · Ctrl+K Search · Privacy Mask · Walk Test.', 'OpenWrt 25.12.7 · 79 设备图标 · 177 品牌 · 1.24 万+ OUI · OLED 纯黑 · Ctrl+K 搜索 · 隐私遮罩 · 漫游测速。') + '</span><div class="demo-links">' + link('admin/system/carbon-edge', T('Settings', '主题设置')) + link('admin/network/dhcp', T('Devices', '设备')) + link('admin/status/syslog', T('Logs', '系统日志')) + '<a href="https://github.com/Biraj2004/luci-theme-carbon-edge/releases" target="_blank" rel="noopener noreferrer">' + T('Releases ↗', '发布版本 ↗') + '</a><a href="https://github.com/Biraj2004/luci-theme-carbon-edge#readme" target="_blank" rel="noopener noreferrer">' + T('Docs ↗', '文档 ↗') + '</a><a href="https://github.com/Biraj2004/luci-theme-carbon-edge" target="_blank" rel="noopener noreferrer">GitHub ↗</a></div>';
	document.getElementById('indicators').textContent = T('Demo', '演示模式');
	C.initShell({
		logoutUrl: 'login.html?lang=' + document.documentElement.lang,
		language: window.CarbonHideLanguageSwitch ? null : {
			current: document.documentElement.lang,
			/* every bundled catalogue, as LuCI lists installed languages (code → ?lang=) */
			load: () => Promise.resolve({
				options: DEMO_LANGUAGES.map(([code, label, short]) => ({ code: code, label: label, short: short })),
				selected: (DEMO_LANGUAGES.find(([, , , lang]) => lang.toLowerCase() === document.documentElement.lang.toLowerCase()) || DEMO_LANGUAGES[0])[0]
			}),
			set(code) {
				const next = new URL(location.href);
				next.searchParams.set('lang', code === 'auto' ? 'zh-Hans' : DEMO_LANGUAGES.find(([c]) => c === code)[3]);
				next.searchParams.set('page', active);
				location.assign(next.href);
				return new Promise(() => {});
			}
		}
	});
	C.renderNav(P.model(active));
	C.setTitle(P.title(active));
	if (requested !== active) toast(T('Page not found. Showing the overview.', '未找到该演示页面，已显示概览。'));

	async function render() {
		if (active === overview) {
			const board = await P.provider.board();
			view.innerHTML = section(T('System details', '系统详情'), table([T('Property', '项目'), T('Value', '值')], [
				[T('Hostname', '主机名'), esc(board.hostname)], [T('Model', '型号'), esc(board.model)],
				[T('Firmware', '固件'), esc(board.release.description)], [T('Kernel', '内核'), esc(board.kernel)],
				[T('Theme', '主题'), 'Carbon Edge v' + esc(P.meta.themeVersion) + ' · <a href="https://github.com/mrjoechen/luci-theme-carbon" target="_blank" rel="noopener noreferrer">' + T('based on Carbon', '基于 Carbon') + '</a>']
			]));
			const host = document.createElement('div'); host.id = 'cb-dashboard';
			view.before(host);
			C.Dashboard.mount(host, P.provider, { urls: { network: P.url('admin/network/network'), wireless: P.url('admin/network/wireless'), devices: P.url('admin/network/dhcp') } });
			if (P.settings.logo) applyDemoLogo(P.settings.logo);
			C.detailsToggle(host, false);
			return;
		}
		if (active === 'admin/network/network') {
			const interfaces = (await P.provider.interfaces()).filter((it) => it.interface !== 'loopback');
			view.innerHTML = intro(T('Internet & Network', '上网与网络'), T('A sample dual-stack network with LAN, WAN and a guest interface.', '预览 LAN、WAN、IPv6 与访客网络的接口状态。')) + section(T('Interfaces', '网络接口'), table(['', T('Protocol', '协议'), T('Address', '地址'), T('Device', '设备'), T('Status', '状态')], interfaces.map((it) => [
				'<strong>' + esc(it.interface.toUpperCase()) + '</strong>', esc(it.proto), esc((it['ipv4-address'] || it['ipv6-address'] || []).map((a) => a.address + '/' + a.mask).join(', ') || '—'), esc(it.device), badge(it.up)
			]))) + section(T('Quick links', '快速访问'), '<div class="cbi-section-node demo-tools">' + link('admin/network/wireless', T('Configure Wi-Fi →', '配置无线网络 →')) + link('admin/network/dhcp', T('Connected devices →', '已连接设备 →')) + link('admin/network/diagnostics', T('Diagnostics →', '网络诊断 →')) + '</div>');
		}
		if (active === 'admin/network/wireless') {
			const s = P.settings;
			view.innerHTML = intro(T('Wireless', '无线网络'), T('Try editing the network name and channel. Changes only affect this demo tab.', '试着修改网络名称与信道，设置仅对当前演示标签页生效。')) + section(T('Wireless networks', '无线网络'), table([T('Network', '网络'), T('Band / Channel', '频段 / 信道'), T('Security', '加密方式'), T('Status', '状态')], [
				[esc(s.ssid), '2.4 GHz / ' + esc(s.channel), esc(s.encryption === 'psk2' ? 'WPA2-PSK' : 'WPA2/WPA3'), badge(s.enabled)],
				['Carbon-Home-5G', '5 GHz / 149', 'WPA2/WPA3', badge(true)], ['Carbon-Guest', '2.4 GHz / ' + esc(s.channel), 'WPA2-PSK', badge(s.guest)]
			])) + section(T('Interface configuration', '接口配置'), form('wireless-form',
				field(T('Enable 2.4 GHz', '启用 2.4 GHz'), 'enabled', check('enabled', s.enabled)) +
				field(T('Network name (SSID)', '网络名称 (SSID)'), 'ssid', input('ssid', s.ssid, 'required maxlength="32"')) +
				field(T('Demo password', '演示密码'), 'key', pwInput('key', 'carbon-demo', 'type="password" required minlength="8" maxlength="63" autocomplete="off"'), T('8–63 characters. Use a sample password; it is not stored.', '8–63 位字符，请使用示例密码，演示不会保存密码。')) +
				field(T('Encryption', '加密方式'), 'encryption', select('encryption', [['psk2', 'WPA2-PSK'], ['sae-mixed', 'WPA2/WPA3']], s.encryption)) +
				field(T('Channel', '信道'), 'channel', select('channel', [['auto', T('Auto', '自动')], ['1', '1 (2412 MHz)'], ['6', '6 (2437 MHz)'], ['11', '11 (2462 MHz)']], s.channel)) +
				field(T('Guest network', '访客网络'), 'guest', check('guest', s.guest))
			));
			wirePasswordToggles(view);
			document.getElementById('wireless-form').onsubmit = (e) => {
				e.preventDefault(); const f = new FormData(e.target);
				const ssid = f.get('ssid').trim();
				if (!ssid || new TextEncoder().encode(ssid).length > 32) { toast(T('SSID must contain 1–32 UTF-8 bytes.', '网络名称需为 1–32 个 UTF-8 字节。')); return; }
				P.save({ ssid, channel: f.get('channel'), encryption: f.get('encryption'), enabled: f.has('enabled'), guest: f.has('guest') });
				render(); saved();
			};
		}
		if (active === 'admin/network/dhcp') {
			/* same id as LuCI's active-leases table, so Carbon adds brand avatars */
			const leaseTable = (headers, rows) => table(headers, rows).replace('<div class="table ', '<div id="lease_status_table" class="table ');
			const leases = (await P.provider.leases()).dhcp_leases;
			view.innerHTML = intro(T('Connected devices', '已连接设备'), T('16 sample clients on the home network.', '家庭网络中的 16 台模拟客户端。')) + '<div class="demo-tools"><label for="device-search">' + T('Search', '搜索') + '</label>' + input('device-search', '', 'type="search" placeholder="' + T('Name, IP or MAC', '名称、IP 或 MAC 地址') + '"') + '<span id="device-count" role="status"></span></div><div id="device-table"></div>';
			const filter = () => {
				const term = document.getElementById('device-search').value.toLowerCase();
				const rows = leases.filter((l) => [l.hostname, l.ipaddr, l.macaddr].join(' ').toLowerCase().includes(term));
				document.getElementById('device-count').textContent = rows.length + T(' devices', ' 台设备');
				document.getElementById('device-table').innerHTML = section(T('DHCP leases', 'DHCP 租约'), rows.length ? leaseTable([T('Hostname', '主机名'), 'IPv4', 'MAC', T('Lease', '租期')], rows.map((l) => [esc(l.hostname || T('Unknown device', '未知设备')), esc(l.ipaddr), '<span class="cb-mono">' + esc(l.macaddr) + '</span>', l.expires === false ? T('Static', '静态') : Math.round(l.expires / 3600) + T(' hours', ' 小时')])) : '<p class="cbi-section-node">' + T('No matching devices.', '没有匹配的设备。') + '</p>');
			};
			document.getElementById('device-search').oninput = filter; filter();
		}
		if (active === 'admin/system/system') {
			view.innerHTML = intro(T('System', '系统设置'), T('Preview the system configuration form.', '体验系统设置表单的样式与保存反馈。')) + section(T('General settings', '常规设置'), form('system-form',
			field(T('Hostname', '主机名'), 'hostname', input('hostname', P.settings.hostname, 'required maxlength="63" pattern="[A-Za-z0-9](?:[A-Za-z0-9\\-]{0,61}[A-Za-z0-9])?"')) +
				field(T('Model', '型号'), 'model', input('model', 'Carbon Edge AX6000 Demo', 'readonly')) +
				field(T('Timezone', '时区'), 'timezone', input('timezone', 'Asia/Kolkata', 'readonly'))
			));
			document.getElementById('system-form').onsubmit = (e) => {
				e.preventDefault(); P.save({ hostname: new FormData(e.target).get('hostname') });
				document.querySelector('.cb-brand-text strong').textContent = P.settings.hostname; saved();
			};
		}
		if (active === 'admin/system/admin') {
			view.innerHTML = intro(T('Administration', '管理密码'), T('Try form validation using a sample password. Nothing is sent or stored.', '使用示例密码体验表单校验，内容不会发送或保存。')) + section(T('Router password', '路由器密码'), form('password-form',
				field(T('New demo password', '新演示密码'), 'password', pwInput('password', '', 'type="password" required minlength="8" autocomplete="new-password"')) +
				field(T('Confirm password', '确认密码'), 'confirm-password', pwInput('confirm-password', '', 'type="password" required minlength="8" autocomplete="new-password"'))
			));
			wirePasswordToggles(view);
			const f = document.getElementById('password-form'), confirm = document.getElementById('confirm-password');
			f.oninput = () => confirm.setCustomValidity(confirm.value === document.getElementById('password').value ? '' : T('Passwords do not match.', '两次输入的密码不一致。'));
			f.onreset = () => confirm.setCustomValidity('');
			f.onsubmit = (e) => { e.preventDefault(); f.reset(); toast(T('Validation passed. No password was changed.', '校验通过，演示未修改任何密码。')); };
		}
		if (active === 'admin/system/package-manager') {
			const themeVer = (C.version && C.version !== 'dev') ? C.version : P.meta.themeVersion;
			const packages = [ ['luci-theme-carbon-edge', themeVer, true], ['luci-base', '25.040.12345', true], ['dnsmasq', '2.90-r4', true], ['luci-app-ddns', '2.8.2-r1', false], ['luci-app-upnp', '1.0.0-r2', false] ];
			let installed = {};
			try { installed = JSON.parse(sessionStorage.getItem('carbon.demo.packages') || '{}'); } catch (e) { /* defaults */ }
			view.innerHTML = intro(T('Software', '软件包'), T('Browse a small sample catalogue and simulate package installation.', '浏览示例软件包列表，体验模拟安装。')) + '<div class="demo-tools"><label for="package-search">' + T('Filter', '筛选') + '</label>' + input('package-search', '', 'type="search" placeholder="luci"') + '</div><div id="package-table"></div>';
			const draw = () => {
				const rows = packages.filter((p) => p[0].includes(document.getElementById('package-search').value.toLowerCase()));
				document.getElementById('package-table').innerHTML = section(T('Packages', '软件包列表'), rows.length ? table([T('Name', '名称'), T('Version', '版本'), T('Status', '状态')], rows.map(([name, version, initial]) => [esc(name), esc(version), initial || installed[name] ? '<span class="label success">' + T('Installed', '已安装') + '</span>' : '<button type="button" class="btn cbi-button cbi-button-add" data-package="' + name + '">' + T('Install', '安装') + '</button>'])) : '<p>' + T('No matching packages.', '没有匹配的软件包。') + '</p>');
			};
			document.getElementById('package-search').oninput = draw;
			document.getElementById('package-table').onclick = (e) => {
				const btn = e.target.closest('[data-package]'); if (!btn) return;
				installed[btn.dataset.package] = true;
				try { sessionStorage.setItem('carbon.demo.packages', JSON.stringify(installed)); } catch (err) { /* memory only */ }
				draw(); toast(T('Simulated installation complete.', '模拟安装已完成。'));
			}; draw();
		}
		if (active === 'admin/system/flash') {
			view.innerHTML = intro(T('Backup & Upgrade', '备份与升级'), T('Explore the backup controls with a sample configuration file.', '体验备份操作，下载当前演示配置的示例文件。')) + section(T('Backup configuration', '备份配置'), '<div class="cbi-section-node"><p>' + T('The JSON download contains only demo settings. It is not an OpenWrt backup.', '下载的 JSON 仅包含演示设置，不是 OpenWrt 系统备份。') + '</p><div class="demo-tools">' + button(T('Download demo backup', '下载演示备份'), 'backup', 'apply') + button(T('Reset demo settings', '重置演示设置'), 'reset', 'reset') + '</div></div>') + section(T('Firmware', '固件升级'), '<div class="cbi-section-node"><p>' + esc(P.meta.dist) + ' · ARMv8 · ' + esc(P.meta.model) + '</p><p class="demo-muted">' + T('Firmware upload is unavailable in this static demo.', '静态演示不提供固件上传功能。') + '</p><div class="demo-tools"><a class="btn" href="https://github.com/Biraj2004/luci-theme-carbon-edge/releases" target="_blank" rel="noopener noreferrer">' + T('Download Carbon Edge releases ↗', '下载 Carbon Edge 发布版本 ↗') + '</a><a class="btn" href="https://github.com/Biraj2004/luci-theme-carbon-edge#readme" target="_blank" rel="noopener noreferrer">' + T('Documentation ↗', '查看文档 ↗') + '</a></div></div>');
			view.querySelector('[data-action="backup"]').onclick = () => { download('carbon-demo-backup.json', JSON.stringify({ demo: true, settings: P.settings }, null, 2)); toast(T('Demo backup downloaded.', '演示备份已下载。')); };
			view.querySelector('[data-action="reset"]').onclick = () => confirmDemo(T('Reset demo settings?', '重置演示设置？'), T('Restore the sample configuration and package list for this tab.', '恢复当前标签页的示例配置和软件包列表。'), () => {
				try { sessionStorage.removeItem('carbon.demo.settings'); sessionStorage.removeItem('carbon.demo.packages'); } catch (e) { /* no persisted data */ }
				location.assign(P.url(overview));
			});
		}
		if (active === 'admin/system/reboot') {
			view.innerHTML = intro(T('Reboot', '重启'), T('Preview a confirmation dialog and the simulated reboot state.', '体验操作确认弹窗和模拟重启状态。')) + section(T('Restart device', '重启设备'), '<div class="cbi-section-node"><p>' + T('This action only runs a short demo animation.', '此操作仅演示短暂的重启等待效果。') + '</p>' + button(T('Simulate reboot', '模拟重启'), 'reboot', 'negative') + '<p id="reboot-status" role="status"></p></div>');
			const btn = view.querySelector('[data-action="reboot"]');
			btn.onclick = () => confirmDemo(T('Simulate a reboot?', '模拟重启？'), T('The demo will be ready again in two seconds.', '演示将在两秒后恢复就绪。'), () => {
				btn.disabled = true;
				document.getElementById('reboot-status').textContent = T('Restarting the demo…', '正在模拟重启…');
				setTimeout(() => { btn.disabled = false; document.getElementById('reboot-status').textContent = T('Demo ready. All services are online.', '演示已就绪，所有模拟服务均在线。'); }, 2000);
			});
		}
		if (active === 'admin/system/carbon-edge') {
			let hintSeq = 0;
			const hintHtml = (text) => {
				const id = 'cb-demo-hint-' + (++hintSeq);
				return '<span class="cb-hint"><button type="button" class="cb-hint-btn" aria-label="' + esc(T('About this setting', '关于此设置')) + '" aria-describedby="' + id + '" aria-expanded="false">?</button><span class="cb-hint-bubble" id="' + id + '" role="tooltip">' + esc(text) + '</span></span>';
			};
			const setRow = (id, title, labelFor, tip, statusId, statusText, controlHtml, extraHtml, wide) =>
				'<section class="cbi-section cb-set-row' + (wide ? ' cb-set-wide' : '') + '"' + (id ? ' id="' + id + '"' : '') + '>' +
					'<div class="cb-set-label"><h3>' + (labelFor ? '<label for="' + labelFor + '">' + esc(title) + '</label>' : title) + (tip ? hintHtml(tip) : '') + '</h3>' +
					(statusId || statusText ? '<div class="cb-set-label-stack"><p class="cb-update-note cb-set-sub" role="status" aria-live="polite"' + (statusId ? ' id="' + statusId + '"' : '') + '>' + (statusText || '') + '</p>' + (extraHtml || '') + '</div>' : (extraHtml || '')) +
					'</div>' +
					(controlHtml ? '<div class="cb-set-control">' + controlHtml + '</div>' : '') +
				'</section>';
			const setGroup = (title, rowsHtml) => '<div class="cb-set-group"><h3 class="cb-set-heading">' + esc(title) + '</h3><div class="cb-set-card">' + rowsHtml + '</div></div>';
			const themeVer = (C.version && C.version !== 'dev') ? C.version : P.meta.themeVersion;
			const releaseNotesHtml =
				'<p><strong>Carbon Edge v' + esc(themeVer) + '</strong> — ' + T('Latest Highlights', '最新版本特性') + '</p>' +
				'<ul>' +
				'<li><strong>' + T('79 SVG icons · 177 brands · 12,491 IEEE OUIs', '79 个 SVG 图标 · 177 个品牌 · 12,491 条 IEEE OUI') + ':</strong> ' + T('Offline detection for phones, tablets, laptops, smart TVs (Sony Bravia, Fire TV, Google TV), gaming consoles (PlayStation, Xbox, Steam Deck), printers, and IoT appliances.', '纯离线识别手机、平板、笔记本、智能电视（Sony Bravia / Fire TV / Google TV）、游戏主机、打印机及智能家居设备。') + '</li>' +
				'<li><strong>' + T('Live Neighbor Online Parity & Rule-Based Filtering', '实时邻居在线状态与规则化接口过滤') + ':</strong> ' + T('Overview cards filter directly by Wired first, frequency-ordered SSIDs (5 GHz before 2.4 GHz), and VPN LAN last.', '概览页支持有线优先、按频段排序的无线 SSID 及末尾 VPN 接口过滤，并与实时拓扑联动。') + '</li>' +
				'<li><strong>' + T('System Controls & Safety', '交互体验与防误触保护') + ':</strong> ' + T('OLED Black default, Ctrl+K typo-tolerant search, Privacy Mask, Eye/Crossed-Eye password reveal, hold-to-confirm red actions, Wi-Fi Walk Test, and SHA-256 + APK signature verification.', '默认 OLED 纯黑、Ctrl+K 容错搜索、隐私遮罩、密码显隐图标、红色操作长按确认、Wi-Fi 漫游测速，以及 SHA-256 与 APK 签名在线校验。') + '</li>' +
				'</ul>';
			const sampleInstallLog = [
				'[demo] luci.carbon_edge_update check: reading https://biraj2004.github.io/luci-theme-carbon-edge/updates/latest.json',
				'[demo] latest release v' + themeVer + ' matched installed v' + themeVer,
				'[demo] APK signature verification: enabled (keys/carbon-edge-apk.pem)',
				'[demo] SHA-256 & byte-size integrity checks: passed (0 local files modified in static preview)'
			].join('\n');

			const logoRow = setRow('cb-set-logo', T('Logo', '图标'), '',
				T('Shown in the sidebar, on the login page, on the overview and as the browser icon. PNG, JPEG, WebP, GIF or SVG up to 256 KB; a square image of at least 128 × 128 pixels looks best. In this static demo, uploads are previewed in your browser tab only.', '显示在侧边栏、登录页、概览页和浏览器标签页。支持 256 KB 以内的 PNG、JPEG、WebP、GIF 或 SVG。静态演示仅在当前标签页内预览。'),
				'cb-logo-status', '',
				'<div class="cb-logo-row"><img id="cb-demo-logo-preview" class="cb-logo-preview" alt="' + esc(T('Current logo', '当前图标')) + '" src="' + esc(P.settings.logo || defaultLogoSrc) + '"><div class="cb-logo-actions"><button type="button" id="cb-demo-logo-upload" class="cbi-button cbi-button-action">' + esc(T('Upload logo…', '上传图标…')) + '</button><button type="button" id="cb-demo-logo-reset" class="cbi-button cbi-button-reset">' + esc(T('Restore default', '恢复默认')) + '</button><input type="file" id="cb-demo-logo-file" hidden accept="image/png,image/jpeg,image/webp,image/gif,image/svg+xml,.svg"></div></div>'
			);
			const widthRow = setRow('cb-set-width', T('Content width', '页面宽度'), 'carbon-demo-width',
				T('Standard keeps a consistent maximum width across pages (1240–1720 px by screen size). Full width fills the available screen width.', '标准模式在所有页面保持一致的 1240–1720 px 最大宽度；全宽模式填满可用视口。'),
				'cb-width-status', '', '<div id="cb-demo-width-slot"></div>'
			);
			const dashRow = setRow('cb-set-dash', T('Dashboard layout', '概览布局'), '',
				T('Choose which panels appear on Overview and arrange them in sections.', '选择概览页显示的卡片并自定义排列顺序。'),
				'cb-dash-status', '',
				'<div class="cb-update-actions"><a class="cbi-button cbi-button-action" href="' + esc(P.url(overview) + '#customize') + '">' + esc(T('Customize on Overview', '前往概览自定义')) + '</a><button type="button" id="cb-demo-dash-reset" class="cbi-button cbi-button-reset">' + esc(T('Restore default', '恢复默认')) + '</button></div>'
			);
			const menuRow = setRow('cb-set-menu', T('Simple menu', '简洁菜单'), '',
				T('Choose which pages appear in the Simple sidebar and arrange their order.', '选择并调整简洁模式下侧边栏展示的常用页面。'),
				'cb-menu-status', '',
				'<div class="cb-update-actions"><button type="button" id="cb-demo-menu-open" class="cbi-button cbi-button-action">' + esc(T('Customize simple menu', '自定义简洁菜单')) + '</button><button type="button" id="cb-demo-menu-reset" class="cbi-button cbi-button-reset">' + esc(T('Restore default', '恢复默认')) + '</button></div>'
			);
			const devNamesRow = setRow('cb-set-devnames', T('Device names', '设备别名'), '',
				T('Give connected devices custom names and icons by MAC address without modifying DHCP static leases.', '按 MAC 地址为已连接设备自定义名称和图标（79 图标与品牌支持），不修改系统静态租约。'),
				'cb-devnames-status', '',
				'<div class="cb-update-actions"><button type="button" id="cb-demo-names-manage" class="cbi-button cbi-button-action">' + esc(T('Manage', '管理')) + '</button><button type="button" id="cb-demo-names-clear" class="cbi-button cbi-button-reset">' + esc(T('Clear all', '全部清除')) + '</button></div>'
			);
			const updatesMainRow = setRow('cb-set-updates',
				'<span class="cb-update-versions"><span>' + esc(T('Installed version', '当前版本')) + ' <strong id="cb-demo-installed">v' + esc(themeVer) + '</strong></span><span>' + esc(T('Latest stable version', '最新稳定版')) + ' <strong id="cb-demo-latest">' + esc(T('Not checked', '尚未检查')) + '</strong></span></span>',
				'',
				T('APK signature, SHA-256 and file size are verified before installation. Your signature checks remain enabled.', '安装前会验证 APK 数字签名、SHA-256 与文件大小，签名校验始终开启。'),
				'cb-upd-status', esc(T('Check the latest stable Carbon Edge release.', '检查最新的 Carbon Edge 稳定版本。')),
				'<div class="cb-update-actions"><button type="button" id="cb-demo-upd-check" class="cbi-button cbi-button-action">' + esc(T('Check for updates', '检查更新')) + '</button><button type="button" id="cb-demo-upd-install" class="cbi-button cbi-button-positive" disabled>' + esc(T('Install update', '安装更新')) + '</button></div>',
				'<p class="cb-set-links cb-update-note cb-set-sub"><a href="https://github.com/Biraj2004/luci-theme-carbon-edge/releases" target="_blank" rel="noopener noreferrer">' + esc(T('Releases on GitHub', 'GitHub 发布页面')) + '</a></p>'
			);
			const notesFold = '<details class="cb-set-row cb-set-fold" id="cb-demo-notes-fold"><summary>' + esc(T('Release notes', '更新日志')) + '</summary><div class="cb-release-notes" tabindex="0" role="region" aria-label="' + esc(T('Release notes', '更新日志')) + '">' + releaseNotesHtml + '</div><p class="cb-set-link"><a href="https://github.com/Biraj2004/luci-theme-carbon-edge/releases" target="_blank" rel="noopener noreferrer">' + esc(T('View releases on GitHub', '前往 GitHub 查看版本详情')) + '</a></p></details>';
			const mirrorRow = setRow('cb-set-mirror', T('Download mirror', '下载镜像'), 'carbon-demo-mirror',
				T('Optional. Enter an HTTPS prefix that proxies GitHub links, for example https://mirror.example.com/. Release metadata and SHA-256 verification still use GitHub.', '可选。填写代理 GitHub 下载链接的 HTTPS 前缀（如 https://mirror.example.com/）。校验仍以 GitHub 元数据为准。'),
				'cb-mirror-status', esc(P.settings.mirror ? T('Saved (demo tab): downloads try the mirror first.', '已保存（演示标签页）：下载优先尝试镜像。') : T('Downloads use GitHub directly.', '直接使用 GitHub 下载。')),
				'<div class="cb-update-field"><input class="cbi-input-text" id="carbon-demo-mirror" type="url" inputmode="url" maxlength="200" placeholder="https://mirror.example.com/" spellcheck="false" autocomplete="off" value="' + esc(P.settings.mirror || '') + '"><button type="button" id="cb-demo-mirror-save" class="cbi-button cbi-button-save">' + esc(T('Save', '保存')) + '</button></div>',
				'', true
			);
			const logFold = '<details class="cb-set-row cb-set-fold"><summary>' + esc(T('Installation log', '安装日志')) + '</summary><pre id="cb-demo-upd-log" style="white-space:pre-wrap;overflow-wrap:anywhere;max-height:16rem;overflow:auto">' + esc(sampleInstallLog) + '</pre></details>';
			const aboutRow = setRow('cb-set-about', 'Carbon Edge', '', '', 'cb-about-status',
				T('Enhanced English LuCI theme for OpenWrt · ', '专为 OpenWrt 强化的英文 LuCI 主题 · ') +
				'<a href="https://github.com/Biraj2004/luci-theme-carbon-edge" target="_blank" rel="noopener noreferrer">GitHub Repository</a> · ' +
				'<a href="https://github.com/Biraj2004/luci-theme-carbon-edge/releases" target="_blank" rel="noopener noreferrer">' + esc(T('Releases', '发布版本')) + '</a> · ' +
				'<a href="https://github.com/Biraj2004/luci-theme-carbon-edge#readme" target="_blank" rel="noopener noreferrer">' + esc(T('Documentation', '使用文档')) + '</a> ' +
				'<span class="cb-foot-upstream">(based on <a href="https://github.com/mrjoechen/luci-theme-carbon" target="_blank" rel="noopener noreferrer">Carbon by mrjoechen</a>, <a href="LICENSE" target="_blank" rel="noopener noreferrer">Apache-2.0</a>)</span>',
				''
			);

			view.innerHTML =
				'<div class="cbi-map cb-update">' +
					'<h2>' + esc(T('Carbon Edge Settings', 'Carbon Edge 设置')) + '</h2>' +
					setGroup(T('Appearance', '外观'), logoRow + widthRow) +
					setGroup(T('Customize', '自定义'), dashRow + menuRow + devNamesRow) +
					setGroup(T('Updates', '在线更新'), updatesMainRow + notesFold + mirrorRow + logFold) +
					setGroup(T('About', '关于'), aboutRow) +
				'</div>';

			/* Bind "?" toggletips identically to carbon-edge.js */
			view.querySelectorAll('.cb-hint').forEach((wrap) => {
				const btn = wrap.querySelector('.cb-hint-btn');
				if (!btn) return;
				const outside = (e) => { if (!wrap.contains(e.target)) setOpen(false); };
				const setOpen = (on) => {
					wrap.classList.toggle('open', on);
					btn.setAttribute('aria-expanded', on ? 'true' : 'false');
					if (on) document.addEventListener('pointerdown', outside, true);
					else document.removeEventListener('pointerdown', outside, true);
				};
				btn.addEventListener('click', () => setOpen(!wrap.classList.contains('open')));
				btn.addEventListener('keydown', (e) => { if (e.key === 'Escape') setOpen(false); });
			});

			/* 1. Logo preview upload & reset */
			const logoImg = document.getElementById('cb-demo-logo-preview');
			const logoStatus = document.getElementById('cb-logo-status');
			const logoUploadBtn = document.getElementById('cb-demo-logo-upload');
			const logoResetBtn = document.getElementById('cb-demo-logo-reset');
			const logoInput = document.getElementById('cb-demo-logo-file');
			const syncLogoState = () => {
				const custom = !!P.settings.logo;
				logoImg.src = P.settings.logo || defaultLogoSrc;
				logoResetBtn.disabled = !custom;
			};
			logoUploadBtn.onclick = () => logoInput.click();
			logoResetBtn.onclick = () => { P.save({ logo: '' }); logoStatus.textContent = T('The default logo is restored.', '已恢复默认图标。'); applyDemoLogo(''); syncLogoState(); };
			logoInput.onchange = () => {
				const file = logoInput.files && logoInput.files[0];
				logoInput.value = '';
				if (!file) return;
				if (!/\.(png|jpe?g|gif|webp|svg)$/i.test(file.name)) { logoStatus.textContent = T('Unsupported file. Use PNG, JPEG, WebP, GIF or SVG.', '不支持的文件格式，请使用 PNG、JPEG、WebP、GIF 或 SVG。'); return; }
				if (!file.size || file.size > 262144) { logoStatus.textContent = T('The logo must be at most 256 KB.', '图标文件不能超过 256 KB。'); return; }
				const reader = new FileReader();
				reader.onload = () => {
					const dataUrl = String(reader.result || '');
					P.save({ logo: dataUrl });
					logoStatus.textContent = T('Logo saved for this demo tab.', '已保存为当前演示标签页图标。');
					applyDemoLogo(dataUrl);
					syncLogoState();
				};
				reader.readAsDataURL(file);
			};
			syncLogoState();

			/* 2. Content width listbox */
			const widthSlot = document.getElementById('cb-demo-width-slot');
			const widthStatus = document.getElementById('cb-width-status');
			const widthOptions = [{ value: 'standard', label: T('Standard', '标准宽度') }, { value: 'full', label: T('Full width', '全宽模式') }];
			const curWidth = P.settings.width === 'full' ? 'full' : 'standard';
			if (typeof C.listbox === 'function') {
				const lb = C.listbox({
					options: widthOptions, value: curWidth, label: T('Content width', '页面宽度'), matchWidth: true,
					onChange: (next) => {
						const v = next === 'full' ? 'full' : 'standard';
						if (C.contentWidth && typeof C.contentWidth.set === 'function') C.contentWidth.set(v);
						P.save({ width: v });
						widthStatus.textContent = T('Saved.', '已保存。');
					}
				});
				lb.el.id = 'carbon-demo-width';
				widthSlot.replaceWith(lb.el);
			}

			/* 3. Dashboard layout */
			const dashStatus = document.getElementById('cb-dash-status');
			const dashReset = document.getElementById('cb-demo-dash-reset');
			const syncDashState = () => {
				let custom = false;
				try { custom = !!localStorage.getItem('carbon.dashboard'); } catch (e) { /* ignore */ }
				dashStatus.textContent = custom ? T('Using a custom dashboard layout.', '正在使用自定义概览布局。') : T('Using the default dashboard layout.', '正在使用默认概览布局。');
				dashReset.disabled = !custom;
			};
			dashReset.onclick = () => { try { localStorage.removeItem('carbon.dashboard'); } catch (e) { /* ignore */ } syncDashState(); toast(T('Default dashboard layout restored.', '已恢复默认概览布局。')); };
			syncDashState();

			/* 4. Simple menu */
			const menuStatus = document.getElementById('cb-menu-status');
			const menuOpen = document.getElementById('cb-demo-menu-open');
			const menuReset = document.getElementById('cb-demo-menu-reset');
			const syncMenuState = () => {
				let custom = false;
				try { custom = !!localStorage.getItem('carbon.simpleMenu'); } catch (e) { /* ignore */ }
				menuStatus.textContent = custom ? T('Using a custom simple menu.', '正在使用自定义简洁菜单。') : T('Using the default simple menu.', '正在使用默认简洁菜单。');
				menuReset.disabled = !custom;
			};
			menuOpen.onclick = () => { if (typeof C.openSimpleMenuCustomizer === 'function') C.openSimpleMenuCustomizer(menuOpen); };
			menuReset.onclick = () => {
				try { localStorage.removeItem('carbon.simpleMenu'); } catch (e) { /* ignore */ }
				if (typeof C.setSimpleMenuAttr === 'function') C.setSimpleMenuAttr('');
				syncMenuState();
				toast(T('Default simple menu restored.', '已恢复默认简洁菜单。'));
			};
			document.addEventListener('carbon:simple-menu-change', syncMenuState);
			syncMenuState();

			/* 5. Device names */
			const namesStatus = document.getElementById('cb-devnames-status');
			const namesManage = document.getElementById('cb-demo-names-manage');
			const namesClear = document.getElementById('cb-demo-names-clear');
			const syncNamesState = () => {
				const dn = C.deviceNames;
				const n = dn ? dn.count(dn.get()) : 0;
				namesStatus.textContent = n === 0 ? T('No custom device names.', '暂无自定义设备名称。') : (n === 1 ? T('1 custom device name.', '已设置 1 个自定义设备名称。') : T(n + ' custom device names.', '已设置 ' + n + ' 个自定义设备名称。'));
				namesManage.disabled = !(typeof C.openDeviceNamesManager === 'function');
				namesClear.disabled = n === 0;
			};
			namesManage.onclick = () => { if (typeof C.openDeviceNamesManager === 'function') C.openDeviceNamesManager(namesManage); };
			namesClear.onclick = () => confirmDemo(T('Clear all custom device names?', '清除所有自定义设备名称？'), T('Devices will return to their detected names.', '设备将恢复为自动识别名称。'), async () => {
				if (C.deviceNames) await C.deviceNames.resetAll();
				syncNamesState();
				toast(T('All custom device names cleared.', '已清除所有自定义设备名称。'));
			});
			document.addEventListener('carbon:device-names-change', syncNamesState);
			syncNamesState();

			/* 6. Online updates simulation + live updates/latest.json fetch */
			const checkBtn = document.getElementById('cb-demo-upd-check');
			const latestEl = document.getElementById('cb-demo-latest');
			const updStatus = document.getElementById('cb-upd-status');
			const updLog = document.getElementById('cb-demo-upd-log');
			checkBtn.onclick = async () => {
				checkBtn.disabled = true;
				updStatus.textContent = T('Checking for updates…', '正在检查更新…');
				let foundTag = 'v' + themeVer;
				let assetNames = [];
				try {
					const onPages = /^https?:$/i.test(location.protocol) && /\.github\.io$/i.test(location.hostname);
					if (onPages) {
						const res = await fetch('updates/latest.json', { cache: 'no-store' });
						if (res.ok) {
							const data = await res.json();
							if (data && data.tag_name) foundTag = data.tag_name;
							if (data && Array.isArray(data.assets)) assetNames = data.assets.map((a) => a.name + ' (' + Math.round((a.size || 0) / 1024) + ' KB)');
						}
					}
				} catch (e) { /* offline file:// or local src preview uses fallback */ }
				latestEl.textContent = foundTag;
				updStatus.textContent = T('You are using the latest version.', '您正在使用最新版本。');
				if (assetNames.length) updLog.textContent = sampleInstallLog + '\n[feed] ' + foundTag + ' assets: ' + assetNames.join(', ');
				checkBtn.disabled = false;
				toast(T('Update check complete: ', '检查更新完成：') + foundTag);
			};

			/* 7. Download mirror validation */
			const mirrorInput = document.getElementById('carbon-demo-mirror');
			const mirrorSave = document.getElementById('cb-demo-mirror-save');
			const mirrorStatus = document.getElementById('cb-mirror-status');
			const MIRROR_RE = /^https:\/\/[A-Za-z0-9]([A-Za-z0-9.-]*[A-Za-z0-9])?(:[0-9]{1,5})?(\/[A-Za-z0-9._~%+-]+)*\/?$/;
			mirrorSave.onclick = () => {
				const v = mirrorInput.value.trim();
				if (v && !MIRROR_RE.test(v)) {
					mirrorStatus.textContent = T('Enter an HTTPS mirror prefix such as https://mirror.example.com/.', '请输入 HTTPS 镜像前缀，例如 https://mirror.example.com/。');
					return;
				}
				P.save({ mirror: v });
				mirrorInput.value = v;
				mirrorStatus.textContent = v ? T('Saved (demo tab): downloads try the mirror first.', '已保存（演示标签页）：下载优先尝试镜像。') : T('Saved. Downloads use GitHub directly.', '已保存，直接使用 GitHub 下载。');
				toast(T('Mirror setting saved for this demo tab.', '镜像设置已保存到当前演示标签页。'));
			};
		}
		if (active === 'admin/status/syslog') {
			view.innerHTML = intro(T('System Log', '系统日志'), T('A sample of typical network and system events.', '预览网络与系统事件的示例日志。')) + section(T('Recent events', '最近事件'), '<div class="cbi-section-node"><pre class="demo-output">' + esc([
				'09:41:00 daemon.notice netifd: Interface \'wan\' is now up',
				'09:41:01 daemon.info dnsmasq[1]: using nameserver 1.1.1.1#53',
				'09:41:02 daemon.notice hostapd: phy1-ap0: AP-ENABLED',
				'09:42:16 daemon.info dnsmasq-dhcp[1]: DHCPACK(br-lan) 192.168.1.23 iPhone-15-Pro',
				'09:43:08 daemon.info dnsmasq-dhcp[1]: DHCPACK(br-lan) 192.168.1.31 MacBook-Air',
				'09:44:00 user.info carbon: Demo data loaded; no router connected'
			].join('\n')) + '</pre></div>');
		}
		if (active === 'admin/network/diagnostics') {
			view.innerHTML = intro(T('Diagnostics', '网络诊断'), T('Run a simulated ping. No network request is made.', '运行模拟 Ping，不发送实际网络请求。')) + section('Ping', '<form id="ping-form" class="cbi-section-node"><div class="demo-tools"><label for="ping-host">' + T('Host', '目标主机') + '</label>' + input('ping-host', 'openwrt.org', 'required maxlength="253" pattern="[A-Za-z0-9.:\\-]+"') + '<button class="btn cbi-button cbi-button-apply" type="submit">' + T('Run ping', '执行 Ping') + '</button></div><pre id="ping-output" class="demo-output" role="status">' + T('Ready.', '就绪。') + '</pre></form>');
			document.getElementById('ping-form').onsubmit = (e) => {
				e.preventDefault(); const btn = e.target.querySelector('button'), out = document.getElementById('ping-output');
				const host = document.getElementById('ping-host').value; btn.disabled = true; out.textContent = T('Simulating ping…', '正在模拟 Ping…');
				setTimeout(() => { btn.disabled = false; out.textContent = 'PING ' + host + ' (192.0.2.1) — DEMO\n64 bytes: seq=0 ttl=56 time=12.4 ms\n64 bytes: seq=1 ttl=56 time=11.8 ms\n64 bytes: seq=2 ttl=56 time=12.1 ms\n\n3 packets transmitted, 3 received, 0% packet loss'; }, 900);
			};
		}
	}
	render().catch((error) => { view.textContent = T('Unable to load the demo. Please reload.', '演示加载失败，请刷新页面。'); console.error(error); }).finally(() => view.setAttribute('aria-busy', 'false'));
})();
