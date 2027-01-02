# Contributing to Carbon Edge (`luci-theme-carbon-edge`)

Developers, OpenWrt tinkerers, and everyday users are warmly welcome to find bugs, propose improvements, refine layouts, expand device/brand detection, and submit Pull Requests so Carbon Edge keeps getting cleaner and stronger.

---

## Where to Contribute

- **Report UI, layout, or compatibility bugs:** [Open an Issue](https://github.com/Biraj2004/luci-theme-carbon-edge/issues) with:
  - OpenWrt version (`23.05`, `24.10`, `25.12`, or `SNAPSHOT`) and router model
  - Carbon Edge release (`v1.0.0-r32`, etc.)
  - Browser & viewport size (`Desktop 1440px`, `Tablet 768px`, `Phone 390px`), plus a screenshot (**enable the Privacy Mask first** so your WAN/LAN IPs and MACs stay hidden)
- **Fix bugs or add UX polish:** Fork the repo, create a topic branch, and open a Pull Request against `main`.
- **Add device brands, IEEE OUIs, or translations:** Edit [scripts/gen-brands.py](scripts/gen-brands.py) or `po/<lang>/carbon.po` and regenerate the bundles.

---

## Repository Structure

```text
styles/                         Modular CSS layers (tokens -> shell -> dashboard -> responsive -> 20-carbon-edge.css)
htdocs/luci-static/carbon-edge/ Built CSS (carbon.css), runtime UI (carbon.js, topology.js, edge.js, brands.js), i18n/
htdocs/luci-static/resources/   LuCI menu adapter (menu-carbon-edge.js) & Carbon Edge Settings view
ucode/template/themes/          OpenWrt LuCI header/footer ucode templates (isolated carbon-edge namespace)
root/                           UCI defaults, rpcd plugins (luci.carbon_edge_topology, _names, _update), ACLs & keys
scripts/                        build-css.py, gen-i18n.py, gen-brands.py, check-version.sh, minify.mjs & installers
tests/                          Unit tests (*.test.js), shell/ucode harnesses (*.sh), and Playwright browser suite
docs/                           English installation, APK signing, online updater & release notes
```

---

## Local Development & Rebuilding Assets

Install Node dependencies once:

```sh
npm ci
npx playwright install chromium   # optional if pointing CARBON_TEST_BROWSER to local Chrome/Brave
```

Whenever you edit modular files, regenerate the built bundles before committing:

| What You Edited | Command to Rebuild | Verify Cleanly |
|---|---|---|
| `styles/*.css` | `python3 -I scripts/build-css.py` | `python3 -I scripts/build-css.py --check` |
| `po/*.po` or JS `N_()` strings | `python3 -I scripts/gen-i18n.py` | `python3 -I scripts/gen-i18n.py --check` |
| `scripts/gen-brands.py` | `python3 -I scripts/gen-brands.py` | `node --check htdocs/luci-static/carbon-edge/brands.js` |

---

## Running Checks Before Opening a Pull Request

```sh
# 1. CSS, i18n, version & syntax checks
python3 -I scripts/build-css.py --check
python3 -I scripts/gen-i18n.py --check
sh scripts/check-version.sh
node --check htdocs/luci-static/carbon-edge/carbon.js
node --check htdocs/luci-static/carbon-edge/edge.js
node --check htdocs/luci-static/carbon-edge/topology.js

# 2. Unit & browser suites
npm test
npm run test:browser
```

*(On Windows hosts without POSIX `sh`, run the JS unit files `node --test tests/carbon-edge.test.js tests/carbon.test.js tests/menu-carbon.test.js tests/topology-plugin.test.js tests/topology.test.js` and `npm run test:browser`; GitHub Actions runs all Linux shell/ucode/SDK suites automatically on every PR.)*

---

## Design & Safety Guardrails

1. **Preserve strict theme isolation:** Everything must stay inside the `carbon-edge` / `carbon_edge` namespace (`/luci-static/carbon-edge`, `/etc/config/carbon_edge`, `luci.carbon_edge_*`) so stock `Bootstrap` and official `Carbon` remain untouched side-by-side.
2. **Zero daemons & zero flash wear:** Never add background cron jobs, polling daemons, continuous syslog logging, or idle writes to router flash.
3. **Keep core LuCI functional across viewports:** Changes must hold `0px` horizontal overflow across `390px` phones, `768px` tablets, and desktop `Standard`/`Full` content widths, and preserve upstream [`mrjoechen/luci-theme-carbon`](https://github.com/mrjoechen/luci-theme-carbon) Apache-2.0 attribution.
4. **English documentation & tested commits:** Keep docs clear English and add regression tests in `tests/` for any bug fix or behavioral change.
