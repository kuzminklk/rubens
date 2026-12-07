#!/usr/bin/env python3
"""Generate the per-locale Open Graph images: public/og/{ru,be,en}.png (1200x630).

Composition: parchment field, hairline gallery frame, the Rubens seal + chunky
wordmark, a Prata all-caps tagline («Искусство путешествовать» / «Мастацтва
вандраваць» / «The art of travel»), a Caveat «since 2012» annotation and the
compass-sun illustration — the same identity the site renders in the hero.

This script reuses the monogram geometry from scripts/generate-brand-assets.py
(loaded by path) so the OG seal, the favicon and src/components/brand/RubensMark
stay one drawing.

Fonts are the four self-hosted Google Fonts of the site (Prata, Unbounded, Golos
Text, Caveat — all OFL, all with Cyrillic coverage). They are cached in
.cache/og-fonts and downloaded from the google/fonts repository on first run;
set OG_FONT_DIR to a directory with prata.ttf, unbounded.ttf, golos.ttf and
caveat.ttf to build offline. Fonts are never shipped as webfonts by this script:
the live site loads them through next/font/google at build time.

Run:  python3 scripts/generate-og.py
"""

from __future__ import annotations

import importlib.util
import math
import os
import urllib.request
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "og"
CACHE = ROOT / ".cache" / "og-fonts"

# Shared brand geometry (single source of truth for the monogram).
_spec = importlib.util.spec_from_file_location(
    "rubens_brand_assets", ROOT / "scripts" / "generate-brand-assets.py"
)
assert _spec and _spec.loader
brand = importlib.util.module_from_spec(_spec)
_spec.loader.exec_module(brand)

PARCHMENT = (242, 233, 218)
INK = (23, 19, 14)
CRIMSON = (166, 61, 42)
OCHRE = (217, 163, 59)
PAPER_WARM = (237, 225, 205)
OLIVE = (94, 98, 71)
PINE = (31, 59, 51)

WIDTH, HEIGHT = 1200, 630
MARGIN = 36
FRAME = 36
LEFT = 88
RIGHT = WIDTH - LEFT
BASE = 556  # bottom meta row baseline
BOTTOM_RULE = 522

FONTS = {
    "prata": (
        "prata.ttf",
        "https://raw.githubusercontent.com/google/fonts/main/ofl/prata/Prata-Regular.ttf",
    ),
    "unbounded": (
        "unbounded.ttf",
        "https://raw.githubusercontent.com/google/fonts/main/ofl/unbounded/"
        "Unbounded%5Bwght%5D.ttf",
    ),
    "golos": (
        "golos.ttf",
        "https://raw.githubusercontent.com/google/fonts/main/ofl/golostext/"
        "GolosText%5Bwght%5D.ttf",
    ),
    "caveat": (
        "caveat.ttf",
        "https://raw.githubusercontent.com/google/fonts/main/ofl/caveat/"
        "Caveat%5Bwght%5D.ttf",
    ),
}

COPY = {
    "ru": {
        "wordmark": "РУБЕНС",
        "eyebrow": "ТУРАГЕНТСТВО · ВОЛКОВЫСК",
        "tagline": ["ИСКУССТВО", "ПУТЕШЕСТВОВАТЬ"],
        "script": "с 2012",
        "legal": "ООО «Рубенс» · УНП 591407841",
        "code": "RU / 001",
    },
    "be": {
        "wordmark": "РУБЕНС",
        "eyebrow": "ТУРАГЕНЦТВА · ВАЎКАВЫСК",
        "tagline": ["МАСТАЦТВА", "ВАНДРАВАЦЬ"],
        "script": "з 2012",
        "legal": "ТАА «Рубенс» · УНП 591407841",
        "code": "BE / 001",
    },
    "en": {
        "wordmark": "RUBENS",
        "eyebrow": "TRAVEL AGENCY · VOLKOVYSK",
        "tagline": ["THE ART", "OF TRAVEL"],
        "script": "since 2012",
        "legal": "RUBENS LLC · UNP 591407841",
        "code": "EN / 001",
    },
}

_font_cache: dict[tuple[str, int, int], ImageFont.FreeTypeFont] = {}


def ensure_fonts() -> dict[str, Path]:
    CACHE.mkdir(parents=True, exist_ok=True)
    override = os.environ.get("OG_FONT_DIR")
    paths: dict[str, Path] = {}
    for key, (filename, url) in FONTS.items():
        target = CACHE / filename
        if not target.exists():
            source = Path(override) / filename if override else None
            if source and source.exists():
                target.write_bytes(source.read_bytes())
            else:
                print(f"downloading {key} font…")
                request = urllib.request.Request(
                    url, headers={"User-Agent": "rubens-build/1.0 (og generator)"}
                )
                with urllib.request.urlopen(request, timeout=120) as response:  # noqa: S310
                    target.write_bytes(response.read())
        paths[key] = target
    return paths


def load(paths: dict[str, Path], key: str, size: int, weight: int = 400):
    cache_key = (key, size, weight)
    if cache_key in _font_cache:
        return _font_cache[cache_key]
    font = ImageFont.truetype(str(paths[key]), size)
    try:
        font.set_variation_by_axes([weight])
    except Exception:  # noqa: BLE001 - static fonts ignore the axis
        pass
    _font_cache[cache_key] = font
    return font


def mix(colour: tuple[int, int, int], alpha: float) -> tuple[int, int, int]:
    """Blend ink over parchment at `alpha` for hairlines and faded marks."""
    return tuple(
        round(INK[index] * alpha + PARCHMENT[index] * (1 - alpha)) for index in range(3)
    )


def tracked_width(draw: ImageDraw.ImageDraw, text: str, font, tracking: float) -> float:
    return sum(draw.textlength(char, font=font) for char in text) + tracking * (
        len(text) - 1
    )


def tracked_text(
    draw: ImageDraw.ImageDraw,
    xy: tuple[float, float],
    text: str,
    font,
    fill,
    tracking: float,
) -> None:
    x, y = xy
    for char in text:
        draw.text((x, y), char, font=font, fill=fill, anchor="ls")
        x += draw.textlength(char, font=font) + tracking


def fit_size(
    paths: dict[str, Path],
    key: str,
    weight: int,
    text: str,
    max_width: float,
    start_size: int,
    tracking: float = 0.0,
) -> int:
    scratch = ImageDraw.Draw(Image.new("RGB", (8, 8)))
    size = start_size
    while size > 8:
        font = load(paths, key, size, weight)
        if tracked_width(scratch, text, font, tracking * size / start_size) <= max_width:
            return size
        size -= 2
    return size


def bezier(
    p0: tuple[float, float],
    p1: tuple[float, float],
    p2: tuple[float, float],
    steps: int = 64,
) -> list[tuple[float, float]]:
    points = []
    for index in range(steps + 1):
        t = index / steps
        x = (1 - t) ** 2 * p0[0] + 2 * (1 - t) * t * p1[0] + t * t * p2[0]
        y = (1 - t) ** 2 * p0[1] + 2 * (1 - t) * t * p1[1] + t * t * p2[1]
        points.append((x, y))
    return points


def dashed_bezier(
    draw: ImageDraw.ImageDraw,
    p0,
    p1,
    p2,
    *,
    fill,
    width: int,
    dash: float = 7,
    gap: float = 9,
) -> None:
    points = bezier(p0, p1, p2)
    distance = 0.0
    drawing = True
    for index in range(1, len(points)):
        x0, y0 = points[index - 1]
        x1, y1 = points[index]
        segment = math.hypot(x1 - x0, y1 - y0)
        if segment == 0:
            continue
        start = 0.0
        while start < segment:
            end = start + (dash if drawing else gap)
            if drawing:
                a = start / segment
                b = min(1.0, end / segment)
                draw.line(
                    [
                        (x0 + (x1 - x0) * a, y0 + (y1 - y0) * a),
                        (x0 + (x1 - x0) * b, y0 + (y1 - y0) * b),
                    ],
                    fill=fill,
                    width=width,
                )
            start = end
            distance += end - max(0.0, start - (end - (dash if drawing else gap)))
            drawing = not drawing


def dashed_circle(
    draw: ImageDraw.ImageDraw,
    cx: float,
    cy: float,
    radius: float,
    *,
    fill,
    width: int,
    dash_deg: float = 4,
    gap_deg: float = 6,
) -> None:
    angle = 0.0
    while angle < 360:
        draw.arc(
            [cx - radius, cy - radius, cx + radius, cy + radius],
            start=angle,
            end=angle + dash_deg,
            fill=fill,
            width=width,
        )
        angle += dash_deg + gap_deg


def star_points(
    cx: float,
    cy: float,
    outer: float,
    inner: float,
    offset_deg: float = -90,
) -> list[tuple[float, float]]:
    points = []
    for index in range(8):
        angle = math.radians(offset_deg + index * 45)
        radius = outer if index % 2 == 0 else inner
        points.append((cx + radius * math.cos(angle), cy + radius * math.sin(angle)))
    return points


def draw_seal(
    canvas: Image.Image,
    x: float,
    y: float,
    size: float,
    *,
    ring_colour=CRIMSON,
    mark_colour=INK,
    dot_colour=OCHRE,
) -> None:
    draw = ImageDraw.Draw(canvas)
    cx, cy = x + size / 2, y + size / 2
    radius = size / 2 - 2
    draw.ellipse(
        [cx - radius, cy - radius, cx + radius, cy + radius],
        outline=ring_colour,
        width=3,
    )
    dashed_circle(
        draw,
        cx,
        cy,
        radius * 0.886,
        fill=mix(1, 0.55) if ring_colour == INK else mix(ring_colour, 0.55),
        width=2,
        dash_deg=5,
        gap_deg=7,
    )
    scale = size / 64 * 0.96
    for poly in brand.monogram_fills():
        points = [
            (
                cx + (px + brand.NUDGE[0] - 32) * scale,
                cy + (py + brand.NUDGE[1] - 32) * scale,
            )
            for px, py in poly
        ]
        draw.polygon(points, fill=mark_colour)
    dot_x, dot_y, dot_radius = brand.DOT
    dot_x += brand.NUDGE[0]
    dot_y += brand.NUDGE[1]
    draw.ellipse(
        [
            cx + (dot_x - 32) * scale - dot_radius * scale,
            cy + (dot_y - 32) * scale - dot_radius * scale,
            cx + (dot_x - 32) * scale + dot_radius * scale,
            cy + (dot_y - 32) * scale + dot_radius * scale,
        ],
        fill=dot_colour,
    )


def draw_compass_sun(canvas: Image.Image, cx: float, cy: float, radius: float) -> None:
    draw = ImageDraw.Draw(canvas)

    # Dashed orbit + twelve tick marks.
    dashed_circle(draw, cx, cy, radius * 1.4, fill=mix(1, 0.42), width=3, dash_deg=3, gap_deg=5)
    for index in range(12):
        angle = math.radians(index * 30 - 90)
        inner = radius * 1.07
        outer = radius * 1.22
        draw.line(
            [
                (cx + inner * math.cos(angle), cy + inner * math.sin(angle)),
                (cx + outer * math.cos(angle), cy + outer * math.sin(angle)),
            ],
            fill=INK,
            width=3,
        )

    # Sun disc.
    draw.ellipse(
        [cx - radius, cy - radius, cx + radius, cy + radius],
        fill=OCHRE,
        outline=INK,
        width=4,
    )

    # Cardinal (parchment) and intercardinal (crimson) compass points.
    draw.polygon(
        star_points(cx, cy, radius * 0.94, radius * 0.26),
        fill=PARCHMENT,
        outline=INK,
        width=4,
    )
    draw.polygon(
        star_points(cx, cy, radius * 0.56, radius * 0.2, offset_deg=-45),
        fill=CRIMSON,
        outline=INK,
        width=3,
    )
    draw.ellipse(
        [cx - 12, cy - 12, cx + 12, cy + 12],
        fill=INK,
        outline=INK,
        width=2,
    )
    draw.ellipse([cx - 5, cy - 5, cx + 5, cy + 5], fill=PARCHMENT)

    # Two sprinkle stars.
    draw.polygon(
        star_points(1128, 104, 22, 6),
        fill=CRIMSON,
        outline=INK,
        width=2,
    )


def rotated_text(
    text: str, font, fill, angle: float, padding: int = 24
) -> Image.Image:
    scratch = ImageDraw.Draw(Image.new("RGBA", (8, 8)))
    left, top, right, bottom = scratch.textbbox((0, 0), text, font=font)
    width = right - left + padding * 2
    height = bottom - top + padding * 2
    layer = Image.new("RGBA", (width, height), (0, 0, 0, 0))
    ImageDraw.Draw(layer).text(
        (padding - left, padding - top), text, font=font, fill=fill
    )
    return layer.rotate(angle, expand=True, resample=Image.BICUBIC)


def render(locale: str, paths: dict[str, Path]) -> None:
    copy = COPY[locale]
    canvas = Image.new("RGB", (WIDTH, HEIGHT), PARCHMENT)
    draw = ImageDraw.Draw(canvas)

    # Paper grain: a deterministic fine noise, multiplied at very low strength.
    noise = Image.effect_noise((WIDTH, HEIGHT), 14).convert("RGB")
    canvas = Image.blend(canvas, noise, 0.035)
    draw = ImageDraw.Draw(canvas)

    # Hairline frame + corner cross-hairs.
    draw.rectangle(
        [FRAME, FRAME, WIDTH - FRAME, HEIGHT - FRAME],
        outline=mix(1, 0.55),
        width=2,
    )
    for x, y in [
        (FRAME, FRAME),
        (WIDTH - FRAME, FRAME),
        (FRAME, HEIGHT - FRAME),
        (WIDTH - FRAME, HEIGHT - FRAME),
    ]:
        draw.line([(x - 7, y), (x + 7, y)], fill=INK, width=2)
        draw.line([(x, y - 7), (x, y + 7)], fill=INK, width=2)

    # Header: seal + wordmark + microline.
    draw_seal(canvas, LEFT, 74, 88)
    font_wordmark = load(paths, "unbounded", 46, 700)
    draw.text((LEFT + 112, 126), copy["wordmark"], font=font_wordmark, fill=INK, anchor="ls")
    font_micro = load(paths, "unbounded", 12, 400)
    tracked_text(
        draw,
        (LEFT + 114, 154),
        "VOLKOVYSK · BELARUS · SINCE 2012",
        font_micro,
        mix(1, 0.62),
        3.1,
    )

    # Eyebrow.
    font_eyebrow = load(paths, "unbounded", 13, 500)
    tracked_text(draw, (LEFT, 236), copy["eyebrow"], font_eyebrow, CRIMSON, 4.2)

    # Prata all-caps tagline, scaled to fit the left column.
    max_width = 640
    line_sizes = [
        fit_size(paths, "prata", 400, line, max_width, 82) for line in copy["tagline"]
    ]
    font_tagline = load(paths, "prata", min(line_sizes))
    baseline = 332
    for line in copy["tagline"]:
        draw.text((LEFT, baseline), line, font=font_tagline, fill=INK, anchor="ls")
        baseline += 86

    # Caveat annotation + hand-drawn underline.
    font_script = load(paths, "caveat", 54, 600)
    annotation = rotated_text(copy["script"], font_script, CRIMSON, -7)
    canvas.paste(annotation, (LEFT - 8, 438), annotation)
    swoosh = bezier((LEFT + 10, 507), (LEFT + 95, 517), (LEFT + 190, 494))
    draw.line(swoosh, fill=mix(CRIMSON, 0.55), width=3, joint="curve")

    # Bottom meta row.
    draw.line([(LEFT, BOTTOM_RULE), (RIGHT, BOTTOM_RULE)], fill=mix(1, 0.3), width=2)
    font_meta = load(paths, "unbounded", 11, 400)
    tracked_text(
        draw,
        (LEFT, BASE),
        "VOLKOVYSK · BELARUS",
        font_meta,
        mix(1, 0.68),
        3.4,
    )
    font_legal = load(paths, "golos", 15, 400)
    draw.text((WIDTH / 2, BASE), copy["legal"], font=font_legal, fill=mix(1, 0.72), anchor="ms")
    tracked_text(draw, (RIGHT, BASE), copy["code"], font_meta, mix(1, 0.68), 3.4)

    # Compass-sun: the hero focal illustration.
    draw_compass_sun(canvas, 942, 300, 142)

    OUT.mkdir(parents=True, exist_ok=True)
    canvas.save(OUT / f"{locale}.png", optimize=True)
    print(f"wrote public/og/{locale}.png ({WIDTH}x{HEIGHT})")


def main() -> None:
    paths = ensure_fonts()
    for locale in COPY:
        render(locale, paths)


if __name__ == "__main__":
    main()
