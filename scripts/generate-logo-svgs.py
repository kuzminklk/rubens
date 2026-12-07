#!/usr/bin/env python3
"""Generate the Rubens logo system as production SVGs.

Concept — «The Portal»: a solid classical archway holding a rising sun over the
horizon, with five fine rays that disappear at small sizes. The arch is the
gallery frame and the gateway; the sun is the journey. The wordmark is Prata
(OFL) converted to outlines, so every file is self-contained and print-ready.

One geometry source feeds:
    public/brand/logo/*.svg          primary lockups, emblem, wordmark, app icon,
                                     avatar and a one-page usage sheet
    public/brand/icons/ui/*.svg      16 interface icons on a 24 px grid
    public/brand/icons/collection/*  6 engraved travel marks (formats)
    public/brand/favicon.svg         simplified icon for 16 px
    src/components/brand/icon-paths.ts   path data for the React <Icon> component

The raster icons (PNG) and Open Graph cards are produced by
scripts/generate-brand-assets.py and scripts/generate-og.py from the same
geometry; keep them in sync.

Requirements: Python 3.10+ (no third-party packages for this script).
Run:  python3 scripts/generate-logo-svgs.py
"""

from __future__ import annotations

import html
import json
import subprocess
from pathlib import Path
from typing import Iterable

ROOT = Path(__file__).resolve().parent.parent
OUT_LOGO = ROOT / "public" / "brand" / "logo"
OUT_UI = ROOT / "public" / "brand" / "icons" / "ui"
OUT_COLLECTION = ROOT / "public" / "brand" / "icons" / "collection"
OUT_BRAND = ROOT / "public" / "brand"
OUT_TS = ROOT / "src" / "components" / "brand" / "icon-paths.ts"

WORDMARK = json.loads((ROOT / "scripts" / "assets" / "wordmark-paths.json").read_text("utf-8"))

INK = "#141210"
IVORY = "#F2EDE3"
RED = "#8A2E22"
GILT = "#A9854F"

# Emblem geometry (viewBox 0 0 64 64) --------------------------------------

ARCH_OUTER = "M8 58V30a24 24 0 0 1 48 0v28h-8V30a16 16 0 0 0-32 0v28z"
HORIZON_Y = 44
HORIZON = f"M16 {HORIZON_Y}H48"
SUN_R = 7.2
RAYS = [
    "M32 16.6v6.4",
    "M23.6 20.2l3.4 5.2",
    "M40.4 20.2l-3.4 5.2",
    "M18.4 30.2l4.9 3.1",
    "M45.6 30.2l-4.9 3.1",
]


def emblem(
    wall: str = INK,
    sun: str = RED,
    horizon: str = INK,
    rays: bool = True,
    rays_color: str = INK,
    simplified: bool = False,
) -> str:
    """Return the emblem as inline SVG markup (no wrapper, viewBox is 0 0 64 64)."""
    radius = SUN_R + 1.2 if simplified else SUN_R
    left = 32 - radius
    right = 32 + radius
    # Half-sun resting on the horizon: a pure path, no clipPath (no ids, print-safe).
    half_sun = f"M{left:.2f} {HORIZON_Y}a{radius:.2f} {radius:.2f} 0 0 1 {radius * 2:.2f} 0Z"
    parts = [
        f'<path fill="{wall}" fill-rule="evenodd" d="{ARCH_OUTER}"/>',
        f'<path fill="{sun}" d="{half_sun}"/>',
        f'<path d="{HORIZON}" stroke="{horizon}" stroke-width="1.7" stroke-linecap="butt"/>',
    ]
    if rays and not simplified:
        parts.append(
            f'<g stroke="{rays_color}" stroke-width="1.1" stroke-linecap="round">'
            + "".join(f'<path d="{ray}"/>' for ray in RAYS)
            + "</g>"
        )
    return "".join(parts)


def svg(width: int, height: int, body: str, view_box: str = "0 0 64 64", background: str | None = None) -> str:
    bg = f'<rect width="{view_box.split()[2]}" height="{view_box.split()[3]}" fill="{background}"/>' if background else ""
    return (
        f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{view_box}" width="{width}" height="{height}" '
        f'role="img" aria-label="Rubens">'
        f"{bg}{body}</svg>\n"
    )


def emblem_only_svg(
    *,
    width: int = 64,
    height: int = 64,
    wall: str = INK,
    sun: str = RED,
    horizon: str = INK,
    rays: bool = True,
    rays_color: str = INK,
    simplified: bool = False,
) -> str:
    body = emblem(wall=wall, sun=sun, horizon=horizon, rays=rays, rays_color=rays_color, simplified=simplified)
    return svg(width, height, body)


# Wordmark and lockups -------------------------------------------------------


def wordmark_group(key: str, cap: float, x: float, baseline: float, color: str) -> str:
    data = WORDMARK[key]
    scale = cap / data["cap"]
    return (
        f'<g transform="translate({x} {baseline}) scale({scale:.6f})" fill="{color}">'
        f'<path d="{data["path"]}"/></g>'
    )


def wordmark_svg(key: str, cap: int = 120, color: str = INK) -> str:
    data = WORDMARK[key]
    width = data["width"] * (cap / data["cap"])
    height = cap * 1.17
    body = wordmark_group(key, cap, 0, cap, color)
    return svg(int(round(width)), int(round(height)), body, view_box=f"0 0 {width:.2f} {height:.2f}")


def microline_group(cap: float, x: float, baseline: float, color: str) -> str:
    data = WORDMARK["microline"]
    scale = cap / data["cap"]
    width = data["width"] * scale
    return (
        f'<g transform="translate({x} {baseline}) scale({scale:.6f})" fill="{color}">'
        f'<path d="{data["path"]}"/></g>'
    )


def lockup_horizontal(key: str, dark: bool = False, emblem_size: float = 64.0) -> tuple[str, float, float]:
    wall = IVORY if dark else INK
    sun = RED
    horizon = IVORY if dark else INK
    rays_color = IVORY if dark else INK
    text = IVORY if dark else INK
    rule = IVORY if dark else INK
    micro = IVORY if dark else INK

    gap = 22.0
    cap = 27.0
    word = WORDMARK[key]
    word_width = word["width"] * cap / word["cap"]
    micro_cap = 5.6
    micro_width = WORDMARK["microline"]["width"] * micro_cap / WORDMARK["microline"]["cap"]

    total_width = emblem_size + gap + max(word_width, micro_width) + 4
    total_height = emblem_size

    baseline = emblem_size / 2 - 2.5
    rule_y = baseline + 8.6
    micro_baseline = rule_y + 11.2

    body = (
        f'<g transform="translate(0 0)">{emblem(wall=wall, sun=sun, horizon=horizon, rays=True, rays_color=rays_color)}</g>'
        f'{wordmark_group(key, cap, emblem_size + gap, baseline, text)}'
        f'<path d="M{emblem_size + gap} {rule_y:.2f}h{word_width:.2f}" stroke="{rule}" stroke-width="0.9"/>'
        f'{microline_group(micro_cap, emblem_size + gap, micro_baseline, micro)}'
    )
    return body, total_width, total_height


def lockup_stacked(key: str, dark: bool = False) -> tuple[str, float, float]:
    wall = IVORY if dark else INK
    text = IVORY if dark else INK
    emblem_size = 64.0
    cap = 22.0
    word = WORDMARK[key]
    word_width = word["width"] * cap / word["cap"]
    micro_cap = 5.0
    micro_width = WORDMARK["microline"]["width"] * micro_cap / WORDMARK["microline"]["cap"]
    width = max(emblem_size, word_width, micro_width) + 8

    emblem_x = (width - emblem_size) / 2
    baseline = emblem_size + 10 + cap
    rule_y = baseline + 7.2
    micro_baseline = rule_y + 10.4
    word_x = (width - word_width) / 2
    micro_x = (width - micro_width) / 2

    body = (
        f'<g transform="translate({emblem_x:.2f} 0)">{emblem(wall=wall, sun=RED, horizon=IVORY if dark else INK, rays=True, rays_color=IVORY if dark else INK)}</g>'
        f'{wordmark_group(key, cap, word_x, baseline, text)}'
        f'<path d="M{word_x:.2f} {rule_y:.2f}h{word_width:.2f}" stroke="{text}" stroke-width="0.9"/>'
        f'{microline_group(micro_cap, micro_x, micro_baseline, text)}'
    )
    return body, width, micro_baseline + 3


def write(name: str, content: str) -> None:
    (OUT_LOGO / name).write_text(content, encoding="utf-8")
    print(f"✓ {name}")


# App icon / avatar ---------------------------------------------------------


def app_icon(size: int = 1024, radius_ratio: float = 0.18, padding_ratio: float = 0.12) -> str:
    pad = size * padding_ratio
    inner = size - 2 * pad
    scale = inner / 64
    body = (
        f'<rect width="{size}" height="{size}" rx="{int(size * radius_ratio)}" fill="{INK}"/>'
        f'<g transform="translate({pad} {pad}) scale({scale:.4f})">'
        f'{emblem(wall=IVORY, sun=RED, horizon=IVORY, rays=True, rays_color=IVORY)}'
        "</g>"
    )
    return svg(size, size, body, view_box=f"0 0 {size} {size}")


def avatar(size: int = 1024) -> str:
    pad = size * 0.15
    scale = (size - 2 * pad) / 64
    body = (
        f'<rect width="{size}" height="{size}" fill="{INK}"/>'
        f'<circle cx="{size / 2}" cy="{size / 2}" r="{size / 2}" fill="{INK}"/>'
        f'<g transform="translate({pad} {pad}) scale({scale:.4f})">'
        f'{emblem(wall=IVORY, sun=RED, horizon=IVORY, rays=True, rays_color=IVORY)}'
        "</g>"
    )
    return svg(size, size, body, view_box=f"0 0 {size} {size}")


# Interface icons (24 px grid, 1.5 px stroke) --------------------------------

UI_ICONS: dict[str, str] = {
    "arrow-ne": "M7 17 17 7M9 7h8v8",
    "arrow-e": "M4 12h15M13 6l6 6-6 6",
    "chevron-down": "m6 9 6 6 6-6",
    "menu": "M4 8h16M4 16h16",
    "close": "m6 6 12 12M18 6 6 18",
    "phone": "M6.8 4.2h3l1.6 3.9-2 1.4a12.5 12.5 0 0 0 5.1 5.1l1.4-2 3.9 1.6v3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 4.8 6.4a2 2 0 0 1 2-2.2Z",
    "mail": "M3.5 6.5h17v11h-17zM3.5 7.5 12 13l8.5-5.5",
    "pin": "M12 21s7-6.1 7-11a7 7 0 1 0-14 0c0 4.9 7 11 7 11ZM12 12.2a2.6 2.6 0 1 0 0-5.2 2.6 2.6 0 0 0 0 5.2Z",
    "clock": "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 7.2V12l3.4 2.1",
    "globe": "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM3.3 9h17.4M3.3 15h17.4M12 3c2.6 2.6 3.9 5.6 3.9 9S14.6 18.4 12 21c-2.6-2.6-3.9-5.6-3.9-9S9.4 5.6 12 3Z",
    "instagram": "M7.2 3.8h9.6a3.4 3.4 0 0 1 3.4 3.4v9.6a3.4 3.4 0 0 1-3.4 3.4H7.2a3.4 3.4 0 0 1-3.4-3.4V7.2a3.4 3.4 0 0 1 3.4-3.4ZM12 8.3a3.7 3.7 0 1 0 0 7.4 3.7 3.7 0 0 0 0-7.4ZM17.1 6.9h.01",
    "vk": "M3.2 8.2c.3 4.6 2.7 7.4 7.6 7.4h.6v-3c1.9.2 3.3 1.5 3.9 3h1.9c-.4-2.1-1.5-3.6-2.8-4.4 1.1-1 2-2.4 2.4-4h-1.8c-.5 1.6-1.8 3-3.6 3.2V7.2h-1.3v3.5c-1.7-.4-2.9-1.9-3.2-3.5Z",
    "external": "M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5",
    "copy": "M9 9h10v11H9zM5 15V4h10",
    "check": "m4.5 12.5 5 5 10-11",
    "send": "M21 3 3 10.5l7 2.6L12.5 21 21 3Z",
    "map": "M3.5 6.5 9 4.2l6 2.3 5.5-2.3v13.3L15 19.8l-6-2.3-5.5 2.3zM9 4.2v13.3M15 6.5v13.3",
}

# Engraved collection marks (travel formats), 24 px grid --------------------

COLLECTION_ICONS: dict[str, str] = {
    "sunrise": "M3.5 18.5h17M6 18.5a6 6 0 0 1 12 0M12 6.5v3M6 9.2l2.1 2.1M18 9.2l-2.1 2.1M12 12.5v2",
    "coach": "M4 5.5h16v11H4zM4 11h16M7 8h4M9 16.5v2M15 16.5v2M17.5 8.5h.01",
    "landmark": "M3.5 19.5h17M5.5 19.5v-7M9.8 19.5v-7M14.2 19.5v-7M18.5 19.5v-7M4 12.5h16M12 4l8 5H4z",
    "bag": "M5 8.5h14l-1.2 11H6.2zM8.8 8.5V6.8a3.2 3.2 0 0 1 6.4 0v1.7",
    "leaf": "M20 4c-8.5.4-14 4.6-14 10.5 0 2.2 1 4 2.7 5.2C14.3 18.2 18.6 13 20 4ZM5.5 20.5 12 14",
    "compass": "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM15.5 8.5l-2.1 4.9-4.9 2.1 2.1-4.9z",
}


def icon_svg(paths: Iterable[str], size: int = 24, color: str = INK, stroke: float = 1.5) -> str:
    body = f'<g fill="none" stroke="{color}" stroke-width="{stroke}" stroke-linecap="round" stroke-linejoin="round">'
    body += "".join(f'<path d="{d}"/>' for d in paths)
    body += "</g>"
    return svg(size, size, body, view_box="0 0 24 24")


def build_icons() -> None:
    for name, d in UI_ICONS.items():
        (OUT_UI / f"{name}.svg").write_text(icon_svg([d]), encoding="utf-8")
    for name, d in COLLECTION_ICONS.items():
        (OUT_COLLECTION / f"{name}.svg").write_text(icon_svg([d], size=32, stroke=1.25), encoding="utf-8")
    print(f"✓ {len(UI_ICONS)} interface icons, {len(COLLECTION_ICONS)} collection marks")

    lines = [
        "/* Generated by scripts/generate-logo-svgs.py — do not edit by hand.",
        "   Stroke icon path data on a 24×24 grid (1.5 px stroke, round caps).",
        "   Consumed by the <Icon> component; standalone SVGs live in",
        "   public/brand/icons/{ui,collection}/. */",
        "",
        "export type UIIconName =",
    ]
    lines += [f"\t| '{name}'" for name in UI_ICONS]
    lines.append(";")
    lines.append("")
    lines.append("export type CollectionIconName =")
    lines += [f"\t| '{name}'" for name in COLLECTION_ICONS]
    lines.append(";")
    lines.append("")
    lines.append("export type IconName = UIIconName | CollectionIconName;")
    lines.append("")
    lines.append("export const UI_ICON_PATHS: Record<UIIconName, string> = {")
    for name, d in UI_ICONS.items():
        lines.append(f"\t'{name}': '{d}',")
    lines.append("};")
    lines.append("")
    lines.append("export const COLLECTION_ICON_PATHS: Record<CollectionIconName, string> = {")
    for name, d in COLLECTION_ICONS.items():
        lines.append(f"\t'{name}': '{d}',")
    lines.append("};")
    lines.append("")
    OUT_TS.write_text("\n".join(lines), encoding="utf-8")
    print(f"✓ {OUT_TS.relative_to(ROOT)}")


# One-page usage sheet -------------------------------------------------------


def usage_sheet() -> str:
    """A4-ish landscape artboard documenting variants, clear space and sizes."""
    w, h = 1400, 990
    body = [f'<rect width="{w}" height="{h}" fill="{IVORY}"/>']

    def text(x: int, y: int, value: str, size: int = 18, color: str = INK, tracking: float = 0, family: str = "sans-serif", weight: int = 400) -> None:
        body.append(
            f'<text x="{x}" y="{y}" fill="{color}" font-family="{family}" font-size="{size}" '
            f'font-weight="{weight}" letter-spacing="{tracking}">{html.escape(value)}</text>'
        )

    text(70, 78, "RUBENS — LOGO SHEET", 30, INK, 1.5, "sans-serif", 600)
    text(70, 110, "THE PORTAL · CLASSICAL ARCHWAY WITH A RISING SUN · V2 · 2026", 14, "#5f5547", 2.2)

    # Primary lockup, large
    body.append(f'<g transform="translate(70 170) scale(1.55)">{emblem()}</g>')
    data = WORDMARK["wordmark_ru"]
    body.append(f'<g transform="translate(240 290) scale({120/data["cap"]:.6f})" fill="{INK}"><path d="{data["path"]}"/></g>')
    body.append(f'<path d="M240 305h{data["width"]*120/data["cap"]:.2f}" stroke="{INK}" stroke-width="1"/>')
    micro = WORDMARK["microline"]
    body.append(f'<g transform="translate(240 329) scale({7/micro["cap"]:.6f})" fill="{INK}"><path d="{micro["path"]}"/></g>')
    text(70, 400, "PRIMARY HORIZONTAL LOCKUP · INK ON IVORY · CLEAR SPACE ≥ HALF THE EMBLEM HEIGHT", 12, "#5f5547", 1.8)

    # Inverse lockup on ink panel
    body.append(f'<rect x="70" y="440" width="600" height="180" fill="{INK}"/>')
    body.append(f'<g transform="translate(110 478) scale(1.15)">{emblem(wall=IVORY, sun=RED, horizon=IVORY, rays_color=IVORY)}</g>')
    body.append(f'<g transform="translate(240 560) scale({78/data["cap"]:.6f})" fill="{IVORY}"><path d="{data["path"]}"/></g>')
    body.append(f'<path d="M240 573h{data["width"]*78/data["cap"]:.2f}" stroke="{IVORY}" stroke-width="1"/>')
    body.append(f'<g transform="translate(240 592) scale({5.5/micro["cap"]:.6f})" fill="{IVORY}"><path d="{micro["path"]}"/></g>')
    text(70, 650, "INVERSE LOCKUP · IVORY + SPOT RED ON INK · USE IN BLACK ROOMS", 12, "#5f5547", 1.8)

    # Emblem sizes and application
    for index, size in enumerate((160, 96, 48, 32, 16)):
        x = 760 + index * 118
        body.append(f'<g transform="translate({x} 190) scale({size/64:.4f})">{emblem() if size >= 48 else emblem(simplified=True)}</g>')
        text(x, 240 + (160 - size), f"{size} PX", 11, "#5f5547", 1.2)
    text(760, 170, "EMBLEM — MINIMUM 16 PX / 8 MM", 12, "#5f5547", 1.8)

    # App icon previews
    body.append(f'<g transform="translate(760 300) scale(0.16)">{app_icon()}</g>')
    body.append(f'<g transform="translate(950 300) scale(0.06)">{app_icon()}</g>')
    text(760, 490, "APP ICON · FAVICON · AVATAR", 12, "#5f5547", 1.8)

    # Colour chips
    chips = [(INK, "INK"), (IVORY, "IVORY"), (RED, "GALLERY RED"), (GILT, "GILT · ACCENT ONLY")]
    for index, (color, label) in enumerate(chips):
        y = 560 + index * 52
        body.append(f'<rect x="760" y="{y}" width="36" height="24" fill="{color}" stroke="{INK}" stroke-width="0.8"/>')
        text(808, y + 18, label, 12, INK, 1.5)
    text(760, 545, "COLOURWAYS", 12, "#5f5547", 1.8)

    # Wordmark alone
    body.append(f'<g transform="translate(70 720) scale({54/data["cap"]:.6f})" fill="{INK}"><path d="{data["path"]}"/></g>')
    text(70, 800, "WORDMARK · PRATA OUTLINES · OFL 1.1 · DO NOT RETYPESET OR TRACK TIGHTER THAN 0.08 EM", 12, "#5f5547", 1.8)

    # Don'ts
    text(760, 760, "DO NOT", 13, RED, 2, "sans-serif", 600)
    donts = [
        "recolour outside the palette or add gradients",
        "stretch, rotate or add effects/shadows",
        "place the emblem on a busy painting (use a plate)",
        "recreate the old engraved R seal",
        "set the wordmark in another typeface",
    ]
    for index, line in enumerate(donts):
        text(760, 784 + index * 22, "— " + line, 12, INK, 0)
    text(70, 900, "RUBENS · VOLKOVYSK · BELARUS · SINCE 2012", 11, "#5f5547", 2.4)
    text(70, 940, "Fonts: Prata & Golos Text (SIL OFL 1.1, outline data in scripts/assets/wordmark-paths.json).", 10, "#5f5547", 0.4)
    return svg(w, h, "".join(body), view_box=f"0 0 {w} {h}")


def main() -> int:
    for directory in (OUT_LOGO, OUT_UI, OUT_COLLECTION, OUT_BRAND):
        directory.mkdir(parents=True, exist_ok=True)

    # Emblem variants
    write("rubens-emblem.svg", emblem_only_svg())
    write("rubens-emblem-mono.svg", emblem_only_svg(wall=INK, sun=INK, horizon=INK, rays_color=INK))
    write("rubens-emblem-inverse.svg", emblem_only_svg(wall=IVORY, sun=RED, horizon=IVORY, rays_color=IVORY))
    write("rubens-emblem-inverse-mono.svg", emblem_only_svg(wall=IVORY, sun=IVORY, horizon=IVORY, rays_color=IVORY))
    write("rubens-emblem-simplified.svg", emblem_only_svg(simplified=True))
    write("rubens-emblem-simplified-inverse.svg", emblem_only_svg(wall=IVORY, sun=RED, horizon=IVORY, simplified=True))

    # Wordmarks
    write("rubens-wordmark-ru.svg", wordmark_svg("wordmark_ru"))
    write("rubens-wordmark-en.svg", wordmark_svg("wordmark_en"))

    # Lockups
    for key, suffix in (("wordmark_ru", "ru"), ("wordmark_en", "en")):
        body, width, height = lockup_horizontal(key, dark=False)
        write(f"rubens-lockup-horizontal-{suffix}.svg", svg(int(round(width)), int(round(height)), body, view_box=f"0 0 {width:.2f} {height:.2f}"))
        body, width, height = lockup_horizontal(key, dark=True)
        write(f"rubens-lockup-horizontal-{suffix}-inverse.svg", svg(int(round(width)), int(round(height)), body, view_box=f"0 0 {width:.2f} {height:.2f}"))
        body, width, height = lockup_stacked(key, dark=False)
        write(f"rubens-lockup-stacked-{suffix}.svg", svg(int(round(width)), int(round(height)), body, view_box=f"0 0 {width:.2f} {height:.2f}"))
        body, width, height = lockup_stacked(key, dark=True)
        write(f"rubens-lockup-stacked-{suffix}-inverse.svg", svg(int(round(width)), int(round(height)), body, view_box=f"0 0 {width:.2f} {height:.2f}"))

    # App icon, avatar, usage sheet
    write("rubens-app-icon.svg", app_icon())
    write("rubens-app-icon-maskable.svg", app_icon(padding_ratio=0.17))
    write("rubens-avatar.svg", avatar())
    write("rubens-logo-sheet.svg", usage_sheet())

    # Brand surfaces used by the site
    (OUT_BRAND / "favicon.svg").write_text(
        svg(64, 64, f'<rect width="64" height="64" rx="12" fill="{INK}"/>'
                    f'<g transform="translate(7.5 7.5) scale(0.765)">'
                    f'{emblem(wall=IVORY, sun=RED, horizon=IVORY, rays=False, simplified=True)}</g>',
            view_box="0 0 64 64"),
        encoding="utf-8",
    )
    (OUT_BRAND / "mark.svg").write_text(emblem_only_svg(), encoding="utf-8")
    print("✓ public/brand/favicon.svg, public/brand/mark.svg")

    build_icons()

    # Format the generated TypeScript module with the repo's Prettier so the
    # committed file stays `pnpm format:check` clean. Optional: if Prettier is
    # not installed (e.g. docs-only checkout) the module is still valid TS.
    prettier = ROOT / "node_modules" / ".bin" / "prettier"
    if prettier.exists():
        subprocess.run(
            [str(prettier), "--write", str(OUT_TS)],
            check=False,
            capture_output=True,
        )
    else:
        print("note: Prettier not found — icon-paths.ts left unformatted")

    return 0


if __name__ == "__main__":
    raise SystemExit(main())
