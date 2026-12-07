#!/usr/bin/env python3
"""Asset audit for the «The Portal» logo system.

Dependency-light QA tool (Python 3 + Pillow + Chrome). It verifies the committed
brand pack beyond what the Vitest contract can check without an image decoder:

1. all 45 SVGs in public/brand/logo + public/brand/icons (+ favicon.svg, mark.svg)
   parse as XML, are self-contained, have plausible viewBoxes and the frozen
   emblem geometry; the usage sheet is the only file with text/font labels;
2. PNG rasters decode with the documented dimensions and are non-blank
   (icon.png 512, apple-icon.png 180, og/{ru,be,en}.png 1200×630);
3. the arch + gallery-red sun mark is present in the raster icons and OG cards;
4. a print/usage sheet (`sheet.html` → Chrome screenshot) shows every logo and
   icon SVG rendering self-contained, plus the mark at 16/32/64 px for legibility
   review. Artefacts are written to `.cache/logo-assets/` (git-ignored).

Usage: python3 tests/audit/assets-audit.py [--base-dir .]
Exit code 0 = PASS, 1 = failures, 2 = tooling error.
"""
from __future__ import annotations

import argparse
import json
import os
import pathlib
import subprocess
import sys
import tempfile
import xml.etree.ElementTree as ET

from PIL import Image, ImageChops, ImageStat

BRAND = pathlib.Path("public/brand")
LOGO_DIR = BRAND / "logo"
UI_DIR = BRAND / "icons" / "ui"
COLLECTION_DIR = BRAND / "icons" / "collection"
SHEET_DIR = pathlib.Path(".cache/logo-assets")
GALLERY_RED = (138, 46, 34)
INK = (20, 18, 16)
IVORY = (242, 237, 227)

EMBLEM_ARCH = "M8 58V30a24 24 0 0 1 48 0v28h-8V30a16 16 0 0 0-32 0v28z"
RAYS_MARKERS = ["M32 16.6v6.4", "M23.6 20.2", "M40.4 20.2"]

failures: list[str] = []
warnings: list[str] = []


def check(condition: bool, message: str) -> bool:
    if not condition:
        failures.append(message)
    return condition


def svg_files() -> list[pathlib.Path]:
    files = sorted(LOGO_DIR.glob("*.svg")) + sorted(UI_DIR.glob("*.svg")) + sorted(COLLECTION_DIR.glob("*.svg"))
    files += [BRAND / "favicon.svg", BRAND / "mark.svg"]
    return [path for path in files if path.exists()]


def viewbox(source: str) -> tuple[float, float, float, float] | None:
    import re

    match = re.search(r'viewBox="([^"]+)"', source)
    if not match:
        return None
    try:
        parts = [float(value) for value in match.group(1).replace(",", " ").split()]
    except ValueError:
        return None
    return tuple(parts) if len(parts) == 4 else None  # type: ignore[return-value]


def audit_svgs() -> dict:
    files = svg_files()
    check(len(files) == 45, f"expected 20 + 17 + 6 pack SVGs + favicon + mark = 45, found {len(files)}")
    check(len(list(LOGO_DIR.glob("*.svg"))) == 20, "expected 20 logo SVGs")
    check(len(list(UI_DIR.glob("*.svg"))) == 17, "expected 17 UI icon SVGs")
    check(len(list(COLLECTION_DIR.glob("*.svg"))) == 6, "expected 6 collection icon SVGs")

    for path in files:
        source = path.read_text(encoding="utf-8")
        name = path.name
        try:
            root = ET.fromstring(source)
        except ET.ParseError as error:
            failures.append(f"{name}: XML parse error: {error}")
            continue
        if not root.tag.endswith("svg"):
            failures.append(f"{name}: root element is not <svg>")
        for needle, message in [
            ("<image", "contains a raster image"),
            ("data:image/", "contains a data URI"),
            ("<style", "contains a <style> block"),
            ("<script", "contains a script"),
            ("<foreignObject", "contains foreignObject"),
            ("xlink:href", "uses xlink:href"),
        ]:
            check(needle not in source, f"{name}: {message}")
        if ' id="' in source or " id='" in source:
            failures.append(f"{name}: contains an SVG id")
        if 'href="http' in source or "href='http" in source:
            failures.append(f"{name}: contains an absolute href")
        if path.name != "rubens-logo-sheet.svg":
            check("<text" not in source, f"{name}: contains <text> (only the usage sheet may)")
            check("font-family" not in source, f"{name}: depends on a font family")
        box = viewbox(source)
        if box is None:
            failures.append(f"{name}: missing or invalid viewBox")
        else:
            check(box[2] > 0 and box[3] > 0, f"{name}: degenerate viewBox {box}")
        if path.parent in {LOGO_DIR, BRAND} and path.name not in {"favicon.svg"}:
            if "emblem" in name or "lockup" in name or "avatar" in name or "app-icon" in name or name == "mark.svg":
                check(EMBLEM_ARCH in source, f"{name}: missing the frozen Portal arch geometry")
        if path.name in {"favicon.svg"}:
            check("M24.8" in source or "M23.6" in source, "favicon.svg: missing the sun geometry")
            check(not any(marker in source for marker in RAYS_MARKERS), "favicon.svg: fine rays must be dropped at small sizes")
            check("#8A2E22" in source.upper(), "favicon.svg: missing gallery-red sun")
        if "/icons/ui/" in str(path):
            check('stroke="#141210"' in source or "currentColor" in source, f"{name}: icon stroke colour")
            check('stroke-width="1.5"' in source, f"{name}: UI icons use a 1.5 stroke")
        if "/icons/collection/" in str(path):
            check('stroke-width="1.25"' in source, f"{name}: collection marks use a 1.25 stroke")
            check('width="32"' in source and 'height="32"' in source, f"{name}: collection marks are 32 px files")
    return {"checked": len(files)}


def png_info(path: pathlib.Path) -> Image.Image:
    with Image.open(path) as image:
        image.load()
        return image.convert("RGB")


def has_colour(image: Image.Image, colour: tuple[int, int, int], tolerance: int = 26) -> bool:
    r, g, b = colour
    width, height = image.size
    pixels = image.load()
    step = max(1, min(width, height) // 240)
    for y in range(0, height, step):
        for x in range(0, width, step):
            pixel = pixels[x, y]
            if abs(pixel[0] - r) <= tolerance and abs(pixel[1] - g) <= tolerance and abs(pixel[2] - b) <= tolerance:
                return True
    return False


def is_non_blank(image: Image.Image) -> bool:
    stat = ImageStat.Stat(image)
    deviation = sum(stat.stddev) / 3
    extrema = ImageChops.difference(image, Image.new("RGB", image.size, image.getpixel((0, 0)))).getbbox()
    colours = image.getcolors(maxcolors=256)
    return deviation > 3 and extrema is not None and (colours is None or len(colours) > 3)


def audit_pngs() -> dict:
    expected = {
        BRAND / "icon.png": (512, 512),
        BRAND / "apple-icon.png": (180, 180),
        pathlib.Path("public/og/ru.png"): (1200, 630),
        pathlib.Path("public/og/be.png"): (1200, 630),
        pathlib.Path("public/og/en.png"): (1200, 630),
    }
    for path, size in expected.items():
        if not path.exists():
            failures.append(f"{path}: missing")
            continue
        try:
            image = png_info(path)
        except Exception as error:  # noqa: BLE001 - image decoding is inherently broad
            failures.append(f"{path}: does not decode: {error}")
            continue
        check(image.size == size, f"{path}: size {image.size} != {size}")
        check(is_non_blank(image), f"{path}: image is blank")
        check(has_colour(image, GALLERY_RED), f"{path}: gallery-red sun not found")
        check(has_colour(image, INK, tolerance=24), f"{path}: ink geometry not found")
        if path.name.startswith("ru") or path.name.startswith(("be", "en")):
            colours = image.getcolors(maxcolors=65536)
            richness = len(colours) if colours else 65536
            check(richness > 2000, f"{path}: OG card looks flat ({richness} colours) — painting/wordmark missing")
    return {"checked": len(expected)}


def run_chrome(url: str, out: pathlib.Path, width: int, height: int) -> None:
    chrome = os.environ.get("CHROME_BIN", "google-chrome")
    command = [
        chrome,
        "--headless=new",
        "--no-sandbox",
        "--disable-gpu",
        "--hide-scrollbars",
        "--disable-dev-shm-usage",
        "--force-device-scale-factor=2",
        f"--window-size={width},{height}",
        "--virtual-time-budget=4000",
        f"--screenshot={out}",
        url,
    ]
    subprocess.run(command, check=False, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL, timeout=120)


def build_usage_sheet() -> pathlib.Path:
    SHEET_DIR.mkdir(parents=True, exist_ok=True)
    root = pathlib.Path.cwd()
    logo_files = sorted(LOGO_DIR.glob("*.svg"))
    icon_files = sorted(UI_DIR.glob("*.svg")) + sorted(COLLECTION_DIR.glob("*.svg"))
    rows = []
    for path in logo_files:
        uri = (root / path).as_uri()
        rows.append(
            f'<figure><img src="{uri}" style="height:74px"/><figcaption>{path.name}</figcaption></figure>'
        )
    logo_grid = "".join(rows)
    rows = []
    for path in icon_files:
        uri = (root / path).as_uri()
        rows.append(
            f'<figure><img src="{uri}" style="height:32px" width="32" height="32"/><figcaption>{path.name}</figcaption></figure>'
        )
    icon_grid = "".join(rows)
    icon_png = (root / BRAND / "icon.png").as_uri()
    favicon = (root / BRAND / "favicon.svg").as_uri()
    raster_row = "".join(
        f'<figure><img src="{favicon}" style="width:{size}px;height:{size}px"/><figcaption>favicon {size}</figcaption></figure>'
        for size in (16, 32, 64, 128)
    ) + "".join(
        f'<figure><img src="{icon_png}" style="width:{size}px;height:{size}px"/><figcaption>icon.png {size}</figcaption></figure>'
        for size in (16, 32, 64, 128, 256)
    )
    html = f"""<!doctype html><html><head><meta charset="utf-8"><style>
body {{ margin: 0; background: #f2ede3; color: #141210; font: 12px/1.4 sans-serif; }}
h1 {{ font: 600 22px/1.2 sans-serif; margin: 18px 24px 6px; }}
section {{ padding: 8px 24px 20px; border-bottom: 1px solid #cfc6b5; }}
.grid {{ display: grid; grid-template-columns: repeat(5, 1fr); gap: 12px; }}
.icons {{ grid-template-columns: repeat(9, 1fr); }}
figure {{ margin: 0; text-align: center; }}
figcaption {{ margin-top: 4px; font-size: 10px; word-break: break-all; }}
.ink {{ background: #141210; color: #f2ede3; padding: 18px 24px; }}
.ink img {{ background: transparent; }}
</style></head><body>
<h1>Rubens — «The Portal» logo/icon asset sheet</h1>
<section><h2>Print/stage logo SVGs (20)</h2><div class="grid">{logo_grid}</div></section>
<section><h2>Interface + collection icons (17 + 6)</h2><div class="grid icons">{icon_grid}</div></section>
<section class="ink"><h2 style="color:#f2ede3">Inverse lockups on ink</h2>
<div class="grid icons">
<figure><img src="{(root / LOGO_DIR / 'rubens-lockup-horizontal-ru-inverse.svg').as_uri()}" style="height:64px"/><figcaption>horizontal ru inverse</figcaption></figure>
<figure><img src="{(root / LOGO_DIR / 'rubens-lockup-horizontal-en-inverse.svg').as_uri()}" style="height:64px"/><figcaption>horizontal en inverse</figcaption></figure>
<figure><img src="{(root / LOGO_DIR / 'rubens-emblem-inverse.svg').as_uri()}" style="height:64px"/><figcaption>emblem inverse</figcaption></figure>
<figure><img src="{(root / LOGO_DIR / 'rubens-lockup-stacked-ru-inverse.svg').as_uri()}" style="height:80px"/><figcaption>stacked ru inverse</figcaption></figure>
</div></section>
<section><h2>Mark legibility — favicon.svg and icon.png at small sizes</h2><div class="grid icons">{raster_row}</div></section>
</body></html>"""
    sheet = (SHEET_DIR / "sheet.html").resolve()
    sheet.write_text(html, encoding="utf-8")
    return sheet


def audit_rendering() -> dict:
    sheet = build_usage_sheet()
    png = (SHEET_DIR / "sheet.png").resolve()
    run_chrome(sheet.as_uri(), png, width=1240, height=1500)
    if not png.exists():
        failures.append("usage sheet render failed (Chrome produced no screenshot)")
        return {"sheet": False}
    with Image.open(png) as image:
        converted = image.convert("RGB")
        converted.save(SHEET_DIR / "sheet.jpg", "JPEG", quality=82, optimize=True)
        check(is_non_blank(converted), "usage sheet render is blank")
    # Small-size legibility: the simplified favicon must keep ink coverage + red sun at 16 px.
    favicon_png = (SHEET_DIR / "favicon-raster.png").resolve()
    run_chrome((pathlib.Path.cwd() / BRAND / "favicon.svg").resolve().as_uri(), favicon_png, width=128, height=128)
    if favicon_png.exists():
        with Image.open(favicon_png) as image:
            raster = image.convert("RGB")
            for size in (16, 32):
                small = raster.resize((size, size), Image.LANCZOS)
                small = small.resize((size * 10, size * 10), Image.NEAREST)
                small.save(SHEET_DIR / f"favicon-{size}.png")
                ink_ratio = sum(1 for pixel in small.getdata() if max(pixel) < 90) / (small.width * small.height)
                check(ink_ratio > 0.006, f"favicon at {size}px: mark invisible (ink coverage {ink_ratio:.3f})")
    else:
        warnings.append("could not rasterise favicon.svg with Chrome")
    return {"sheet": True}


def main() -> int:
    parser = argparse.ArgumentParser()
    parser.add_argument("--quiet", action="store_true")
    args = parser.parse_args()
    report = {"svgs": audit_svgs(), "pngs": audit_pngs(), "rendering": audit_rendering()}
    SHEET_DIR.mkdir(parents=True, exist_ok=True)
    report["failures"] = failures
    report["warnings"] = warnings
    (SHEET_DIR / "audit.json").write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    if warnings and not args.quiet:
        for warning in warnings:
            print(f"  ~ {warning}")
    if failures:
        print(f"FAIL: {len(failures)} asset problem(s)")
        for failure in failures:
            print(f"  ✖ {failure}")
        print(f"Report: {SHEET_DIR / 'audit.json'}")
        return 1
    print(f"PASS — {report['svgs']['checked']} SVGs, {report['pngs']['checked']} rasters; "
          f"sheet: {SHEET_DIR / 'sheet.jpg'}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
