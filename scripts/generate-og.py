#!/usr/bin/env python3
"""Generate the per-locale Open Graph images: public/og/{ru,be,en}.png (1200x630).

Classical-gallery composition: ivory wall, hairline frame, the Portal emblem and
Prata wordmark, the locale tagline in large Prata caps, and a framed plate of
Rubens' «Landscape with a Rainbow» with its Latin museum-label caption in
Cormorant Garamond italic. No cartoon, no gradients, no external requests.

Artwork metadata is read from the committed ``src/content/art.ts`` (single
source of truth for the plate); fonts are the three OFL families the site self-
hosts, downloaded once into ``.cache/og-fonts`` (gitignored). Set OG_FONT_DIR to
a directory containing prata.ttf, golos.ttf, cormorant.ttf and
cormorant-italic.ttf to build offline. Fonts are only used at generation time —
the website serves its own webfonts via next/font.

The Portal emblem geometry mirrors ``scripts/generate-logo-svgs.py`` and
``src/components/brand/Emblem.tsx``; the painting plate metadata comes from
``src/content/art.ts``.

Run:  python3 scripts/generate-og.py
"""

from __future__ import annotations

import math
import os
import re
import urllib.request
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "og"
CACHE = ROOT / ".cache" / "og-fonts"

IVORY = (242, 237, 227)
IVORY_WARM = (233, 225, 210)
INK = (20, 18, 16)
INK_MUTED = (110, 100, 86)
RED = (138, 46, 34)
GILT = (169, 133, 79)

# Portal emblem geometry (frozen; mirror of generate-logo-svgs.py / Emblem.tsx).
ARCH_OUTER_R = 24.0
ARCH_INNER_R = 16.0
ARCH_SPRING = 30.0
HORIZON_Y = 44.0
SUN_R = 7.2
RAYS = [
    ((32.0, 16.6), (32.0, 23.0)),
    ((23.6, 20.2), (27.0, 25.4)),
    ((40.4, 20.2), (37.0, 25.4)),
    ((18.4, 30.2), (23.3, 33.3)),
    ((45.6, 30.2), (40.7, 33.3)),
]

WIDTH, HEIGHT = 1200, 630
MARGIN = 28
LEFT = 88
RIGHT = WIDTH - 88
PLATE_X = 700
PLATE_Y = 74
PLATE_W = 448
MAT = 12

FONTS = {
    "prata": (
        "prata.ttf",
        "https://raw.githubusercontent.com/google/fonts/main/ofl/prata/Prata-Regular.ttf",
    ),
    "golos": (
        "golos.ttf",
        "https://raw.githubusercontent.com/google/fonts/main/ofl/golostext/"
        "GolosText%5Bwght%5D.ttf",
    ),
    "cormorant": (
        "cormorant.ttf",
        "https://raw.githubusercontent.com/google/fonts/main/ofl/cormorantgaramond/"
        "CormorantGaramond%5Bwght%5D.ttf",
    ),
    "cormorant-italic": (
        "cormorant-italic.ttf",
        "https://raw.githubusercontent.com/google/fonts/main/ofl/cormorantgaramond/"
        "CormorantGaramond-Italic%5Bwght%5D.ttf",
    ),
}

COPY = {
    "ru": {
        "wordmark": "РУБЕНС",
        "eyebrow": "ТУРАГЕНТСТВО · ВОЛКОВЫСК",
        "tagline": ["ИСКУССТВО", "ПУТЕШЕСТВОВАТЬ"],
        "legal": "ООО «Рубенс» · УНП 591407841",
        "code": "RU / 001",
    },
    "be": {
        "wordmark": "РУБЕНС",
        "eyebrow": "ТУРАГЕНЦТВА · ВАЎКАВЫСК",
        "tagline": ["МАСТАЦТВА", "ВАНДРАВАЦЬ"],
        "legal": "ТАА «Рубенс» · УНП 591407841",
        "code": "BE / 001",
    },
    "en": {
        "wordmark": "RUBENS",
        "eyebrow": "TRAVEL AGENCY · VOLKOVYSK",
        "tagline": ["THE ART", "OF TRAVEL"],
        "legal": "Rubens LLC · UNP 591407841",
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
    return tuple(round(INK[i] * alpha + IVORY[i] * (1 - alpha)) for i in range(3))


def tracked_width(draw: ImageDraw.ImageDraw, text: str, font, tracking: float) -> float:
    return sum(draw.textlength(char, font=font) for char in text) + tracking * (len(text) - 1)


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


def tracked_text_right(
    draw: ImageDraw.ImageDraw,
    xy: tuple[float, float],
    text: str,
    font,
    fill,
    tracking: float,
) -> None:
    width = tracked_width(draw, text, font, tracking)
    tracked_text(draw, (xy[0] - width, xy[1]), text, font, fill, tracking)


def fit_size(
    paths: dict[str, Path],
    key: str,
    weight: int,
    text: str,
    max_width: float,
    start_size: int,
) -> int:
    scratch = ImageDraw.Draw(Image.new("RGB", (8, 8)))
    size = start_size
    while size > 8:
        if tracked_width(scratch, text, load(paths, key, size, weight), 0) <= max_width:
            return size
        size -= 1
    return size


def read_hero() -> dict:
    """Read the hero artwork metadata from src/content/art.ts (typed, generated)."""
    source = (ROOT / "src" / "content" / "art.ts").read_text(encoding="utf-8")
    match = re.search(r"""["\']hero["\']:\s*\{(.*?)\n\t\},""", source, re.S)
    if not match:
        raise SystemExit("hero entry not found in src/content/art.ts")
    block = match.group(1)

    def field(name: str, pattern: str) -> str:
        found = re.search(rf"{name}:\s*{pattern}", block)
        if not found:
            raise SystemExit(f"hero.{name} not found in src/content/art.ts")
        return found.group(1)

    return {
        "src": field("src", r"'([^']+)'"),
        "width": int(field("width", r"(\d+)")),
        "height": int(field("height", r"(\d+)")),
        "focal": field("focal", r"'([^']+)'"),
        "caption": field("caption", r'"([^"]+)"'),
        "credit": field("credit", r'"([^"]+)"'),
    }


def arch_mask(size: int, *, inner: bool) -> Image.Image:
    """L mask of the arch wall (outer arch minus inner opening)."""
    mask = Image.new("L", (size, size), 0)
    draw = ImageDraw.Draw(mask)
    unit = size / 64

    def shape(x0: float, x1: float, radius: float, fill: int) -> None:
        draw.rectangle(
            [x0 * unit, ARCH_SPRING * unit, x1 * unit, 58.0 * unit],
            fill=fill,
        )
        cx = (x0 + x1) / 2
        draw.pieslice(
            [
                (cx - radius) * unit,
                (ARCH_SPRING - radius) * unit,
                (cx + radius) * unit,
                (ARCH_SPRING + radius) * unit,
            ],
            start=180,
            end=360,
            fill=fill,
        )

    shape(8.0, 56.0, ARCH_OUTER_R, 255)
    if inner:
        return mask
    inner_mask = arch_mask(size, inner=True)
    return Image.composite(Image.new("L", (size, size), 0), mask, inner_mask)


def draw_emblem(canvas: Image.Image, x: int, y: int, size: int) -> None:
    """Paint the Portal emblem (ink wall/horizon/rays, gallery-red sun) at (x, y)."""
    unit = size / 64
    layer = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    wall = Image.new("RGBA", (size, size), (0, 0, 0, 0))
    wall.paste(INK + (255,), (0, 0), arch_mask(size, inner=False))
    layer.alpha_composite(wall)

    draw = ImageDraw.Draw(layer)
    draw.pieslice(
        [
            (32 - SUN_R) * unit,
            (HORIZON_Y - SUN_R) * unit,
            (32 + SUN_R) * unit,
            (HORIZON_Y + SUN_R) * unit,
        ],
        start=180,
        end=360,
        fill=RED + (255,),
    )
    draw.line(
        [16 * unit, HORIZON_Y * unit, 48 * unit, HORIZON_Y * unit],
        fill=INK + (255,),
        width=max(1, round(1.7 * unit)),
    )
    ray_width = max(1, round(1.1 * unit))
    for (x0, y0), (x1, y1) in RAYS:
        draw.line(
            [x0 * unit, y0 * unit, x1 * unit, y1 * unit],
            fill=INK + (255,),
            width=ray_width,
        )
        radius = ray_width / 2
        for px, py in ((x0, y0), (x1, y1)):
            draw.ellipse(
                [
                    px * unit - radius,
                    py * unit - radius,
                    px * unit + radius,
                    py * unit + radius,
                ],
                fill=INK + (255,),
            )
    canvas.paste(layer, (x, y), layer)


def focal_crop(image: Image.Image, width: int, height: int, focal: str) -> Image.Image:
    x_text, y_text = focal.replace("%", "").split()
    centering = (float(x_text) / 100, float(y_text) / 100)
    return ImageOps.fit(image, (width, height), method=Image.LANCZOS, centering=centering)


def render(locale: str, paths: dict[str, Path], hero: dict) -> None:
    copy = COPY[locale]
    canvas = Image.new("RGB", (WIDTH, HEIGHT), IVORY)

    # Extreme-subtle paper grain, identical in spirit to the site overlay.
    noise = Image.effect_noise((WIDTH, HEIGHT), 12).convert("RGB")
    canvas = Image.blend(canvas, noise, 0.03)
    draw = ImageDraw.Draw(canvas)

    # Hairline gallery frame.
    draw.rectangle(
        [MARGIN, MARGIN, WIDTH - MARGIN, HEIGHT - MARGIN],
        outline=mix(1, 0.45),
        width=1,
    )

    # Header: seal + wordmark + rule + catalogue micro-line.
    draw_emblem(canvas, LEFT, 66, 78)
    font_wordmark = load(paths, "prata", 40, 400)
    tracked_text(draw, (LEFT + 100, 116), copy["wordmark"], font_wordmark, INK, 6.2)
    rule_width = tracked_width(draw, copy["wordmark"], font_wordmark, 6.2)
    draw.line(
        [(LEFT + 100, 132), (LEFT + 100 + rule_width, 132)],
        fill=mix(1, 0.32),
        width=1,
    )
    font_label = load(paths, "golos", 10, 500)
    tracked_text(
        draw,
        (LEFT + 102, 152),
        "VOLKOVYSK · BELARUS · SINCE 2012",
        font_label,
        INK_MUTED,
        2.6,
    )

    # Top-right catalogue label.
    font_top = load(paths, "golos", 9, 500)
    tracked_text_right(
        draw,
        (RIGHT, 56),
        "CATALOGUE · 001",
        font_top,
        mix(1, 0.55),
        2.4,
    )

    # Eyebrow + large Prata tagline.
    font_eyebrow = load(paths, "golos", 11, 500)
    tracked_text(draw, (LEFT, 246), copy["eyebrow"], font_eyebrow, RED, 3.4)

    max_width = PLATE_X - LEFT - 48
    tagline_size = min(
        fit_size(paths, "prata", 400, line, max_width, 62) for line in copy["tagline"]
    )
    font_tagline = load(paths, "prata", tagline_size, 400)
    baseline = 330
    for line in copy["tagline"]:
        tracked_text(draw, (LEFT, baseline), line, font_tagline, INK, 0.8)
        baseline += int(tagline_size * 1.06)

    # A short gilt fleuron under the tagline.
    fleuron_y = baseline + 8
    draw.line([(LEFT, fleuron_y), (LEFT + 96, fleuron_y)], fill=mix(1, 0.25), width=1)
    draw.polygon(
        [
            (LEFT + 106, fleuron_y),
            (LEFT + 112, fleuron_y - 4),
            (LEFT + 118, fleuron_y),
            (LEFT + 112, fleuron_y + 4),
        ],
        outline=GILT,
    )
    draw.line([(LEFT + 128, fleuron_y), (LEFT + 224, fleuron_y)], fill=mix(1, 0.25), width=1)

    # Painting plate: framed crop of the hero artwork + museum label.
    plate_image = Image.open(ROOT / "public" / hero["src"].lstrip("/")).convert("RGB")
    plate_h = round(PLATE_W * 0.66)
    cropped = focal_crop(plate_image, PLATE_W, plate_h, hero["focal"])
    frame_w = PLATE_W + MAT * 2
    frame_h = plate_h + MAT * 2
    draw.rectangle(
        [PLATE_X - 1, PLATE_Y - 1, PLATE_X + frame_w, PLATE_Y + frame_h],
        outline=mix(1, 0.55),
        width=1,
    )
    canvas.paste(cropped, (PLATE_X + MAT, PLATE_Y + MAT))
    draw.rectangle(
        [PLATE_X + MAT, PLATE_Y + MAT, PLATE_X + MAT + PLATE_W - 1, PLATE_Y + MAT + plate_h - 1],
        outline=mix(1, 0.22),
        width=1,
    )

    font_caption = load(paths, "cormorant-italic", 19, 500)
    draw.text(
        (PLATE_X, PLATE_Y + frame_h + 24),
        hero["caption"],
        font=font_caption,
        fill=INK,
        anchor="ls",
    )
    font_credit = load(paths, "golos", 9, 400)
    tracked_text(
        draw,
        (PLATE_X, PLATE_Y + frame_h + 46),
        hero["credit"].upper(),
        font_credit,
        INK_MUTED,
        1.8,
    )
    tracked_text_right(
        draw,
        (PLATE_X + frame_w - 4, PLATE_Y + frame_h + 46),
        "PLATE I",
        font_credit,
        INK_MUTED,
        1.8,
    )

    # Bottom catalogue line: legal data, place, locale code.
    draw.line([(LEFT, 540), (RIGHT, 540)], fill=mix(1, 0.28), width=1)
    font_meta = load(paths, "golos", 11, 400)
    draw.text((LEFT, 572), copy["legal"], font=font_meta, fill=mix(1, 0.72), anchor="ls")
    tracked_text(draw, (LEFT, 596), "", font_meta, INK_MUTED, 0)
    font_code = load(paths, "golos", 10, 500)
    tracked_text_right(draw, (RIGHT, 572), copy["code"], font_code, mix(1, 0.6), 2.4)
    tracked_text_right(
        draw,
        (RIGHT, 596),
        "GALLERY · VOLKOVYSK",
        font_code,
        mix(1, 0.45),
        2.4,
    )

    OUT.mkdir(parents=True, exist_ok=True)
    canvas.save(OUT / f"{locale}.png", optimize=True)
    print(f"wrote public/og/{locale}.png ({WIDTH}x{HEIGHT})")


def main() -> None:
    paths = ensure_fonts()
    hero = read_hero()
    for locale in COPY:
        render(locale, paths, hero)


if __name__ == "__main__":
    main()
