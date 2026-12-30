#!/usr/bin/env python3
"""Package the static preview and the actual theme assets for GitHub Pages."""
from pathlib import Path
import shutil

ROOT = Path(__file__).resolve().parent.parent
OUTPUT = ROOT / "dist" / "demo"
THEME_PREFIX = "../htdocs/luci-static/carbon-edge/"
VERSION = (ROOT / "root" / "usr" / "share" / "carbon-edge" / "version").read_text(encoding="utf-8").strip()


def build():
    # Clean only the generated demo directory, never a symlink or an external path.
    if OUTPUT.is_symlink() or OUTPUT.resolve() != ROOT.resolve() / "dist" / "demo":
        raise RuntimeError(f"Unsafe demo output directory: {OUTPUT}")
    if OUTPUT.exists():
        shutil.rmtree(OUTPUT)
    OUTPUT.mkdir(parents=True)
    for name in ("index.html", "login.html", "form.html", "lang.js", "mock.js", "demo.js", "demo.css"):
        content = (ROOT / "preview" / name).read_text(encoding="utf-8")
        if name.endswith(".html"):
            content = content.replace(THEME_PREFIX, "assets/carbon-edge/")
            # Same cache-busting version parameter the theme header adds.
            content = content.replace('assets/carbon-edge/carbon.js"', f'assets/carbon-edge/carbon.js?v={VERSION}"')
            content = content.replace('assets/carbon-edge/topology.js"', f'assets/carbon-edge/topology.js?v={VERSION}"')
            content = content.replace('assets/carbon-edge/edge.js"', f'assets/carbon-edge/edge.js?v={VERSION}"')
        if name == "index.html":
            content = content.replace(
                '<script src="demo.js"></script>',
                '<script>window.CarbonHideLanguageSwitch = true;</script>\n\t<script src="demo.js"></script>'
            )
        (OUTPUT / name).write_text(content, encoding="utf-8")
    assets = OUTPUT / "assets" / "carbon-edge"
    assets.mkdir(parents=True)
    for name in ("carbon.css", "carbon.js", "topology.js", "edge.js", "brands.js", "logo.svg"):
        shutil.copyfile(ROOT / "htdocs" / "luci-static" / "carbon-edge" / name, assets / name)
    shutil.copytree(ROOT / "htdocs" / "luci-static" / "carbon-edge" / "i18n", assets / "i18n")
    shutil.copyfile(ROOT / "LICENSE", OUTPUT / "LICENSE")
    (OUTPUT / ".nojekyll").touch()
    print(f"Built Carbon Edge demo: {OUTPUT}")


if __name__ == "__main__":
    build()
