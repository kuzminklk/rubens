#!/usr/bin/env python3
"""Generate the Rubens brand raster assets and SVG sources.

Identity: «Рубенс — the art of travel». A crimson stamp field holds a parchment
R monogram whose leg ends in an ochre route dot. The monogram is pure geometry
(no font dependency), so the favicon, the app icons and the SVG sources all
render identically without a webfont.

Outputs (all committed):
    public/brand/favicon.svg      64x64 monogram on crimson, ink-safe at 16 px
    public/brand/icon.png         512x512 app icon
    public/brand/apple-icon.png   180x180 apple touch icon
    public/brand/mark.svg         seal monogram on transparent (rings + R + dot)
    public/brand/grain.png        160x160 tileable paper-grain overlay

The geometry mirrors src/components/brand/RubensMark.tsx — keep the two in sync.

Dependency: Pillow (tested with 10.2).
Run:  python3 scripts/generate-brand-assets.py
"""

from __future__ import annotations

import math
import random
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parent.parent
BRAND = ROOT / "public" / "brand"

PARCHMENT = (242, 233, 218)  # --raw-parchment
INK = (23, 19, 14)  # --raw-ink
CRIMSON = (166, 61, 42)  # --raw-crimson
OCHRE = (217, 163, 59)  # --raw-ochre

# Icon composition: the seal monogram (viewBox 64) scaled around its optical
# centre and nudged so the 16 px favicon fills its square without clipping.
ZOOM = 1.14
NUDGE = (1.2, -0.6)

RING_R = 30.0
RING_DASHED_R = 26.6
DOT = (46.5, 50.0, 3.2)


def transform(x: float, y: float) -> tuple[float, float]:
    """Apply the icon zoom/nudge used for the favicon and app icons."""
    return (32 + (x - 32) * ZOOM + NUDGE[0], 32 + (y - 32) * ZOOM + NUDGE[1])


def arc_points(
    cx: float,
    cy: float,
    radius: float,
    start_deg: float,
    end_deg: float,
    steps: int = 48,
) -> list[tuple[float, float]]:
    """Sample a circular arc in screen coordinates (y grows downwards)."""
    points = []
    for index in range(steps + 1):
        angle = math.radians(start_deg + (end_deg - start_deg) * index / steps)
        points.append((cx + radius * math.cos(angle), cy + radius * math.sin(angle)))
    return points


def monogram_fills() -> list[list[tuple[float, float]]]:
    """Filled polygons of the R monogram, in viewBox 64 coordinates."""
    polys: list[list[tuple[float, float]]] = []

    # Top serif, stem and bottom serif.
    polys.append([(10, 12), (29, 12), (29, 16), (10, 16)])
    polys.append([(17.5, 12), (23.5, 12), (23.5, 49), (17.5, 49)])
    polys.append([(9.5, 45), (28.5, 45), (28.5, 49), (9.5, 49)])

    # Bowl: outer arc (east) + bottom strip + inner arc (east) + top strip.
    bowl: list[tuple[float, float]] = [(23, 12)]
    bowl += arc_points(32, 26.5, 14.5, -90, 90)
    bowl += [(23, 41), (23, 35)]
    bowl += arc_points(31.5, 26.5, 8.5, 90, -90)
    bowl += [(23, 18)]
    polys.append(bowl)

    # Leg: a 6-unit stroked segment from the bowl to the baseline.
    x1, y1, x2, y2 = 33.5, 38.5, 44.5, 49.0
    length = math.hypot(x2 - x1, y2 - y1)
    nx, ny = -(y2 - y1) / length * 3, (x2 - x1) / length * 3
    polys.append(
        [
            (x1 + nx, y1 + ny),
            (x2 + nx, y2 + ny),
            (x2 - nx, y2 - ny),
            (x1 - nx, y1 - ny),
        ]
    )
    return polys


def draw_monogram(
    draw: ImageDraw.ImageDraw,
    *,
    scale: float,
    colour: tuple[int, int, int],
    dot_colour: tuple[int, int, int] | None = OCHRE,
    zoom: float = 1.0,
) -> None:
    """Paint the monogram at `scale` pixels per viewBox unit."""

    def point(x: float, y: float) -> tuple[float, float]:
        if zoom != 1.0:
            x, y = transform(x, y)
        return (x * scale, y * scale)

    for poly in monogram_fills():
        draw.polygon([point(x, y) for x, y in poly], fill=colour)

    if dot_colour is not None:
        cx, cy, radius = DOT
        if zoom != 1.0:
            cx, cy = transform(cx, cy)
        draw.ellipse(
            [
                (cx - radius) * scale,
                (cy - radius) * scale,
                (cx + radius) * scale,
                (cy + radius) * scale,
            ],
            fill=dot_colour,
        )


def render_icon(size: int) -> Image.Image:
    """Crimson field with the parchment monogram, supersampled for clean edges.

    The monogram must not collide with the seal rings, so raster icons omit the
    rings and let the letterform fill the square.
    """
    canvas = Image.new("RGB", (size * 4, size * 4), CRIMSON)
    draw = ImageDraw.Draw(canvas)
    draw_monogram(draw, scale=size * 4 / 64, colour=PARCHMENT, zoom=ZOOM)
    return canvas.resize((size, size), Image.LANCZOS)


def polygon_svg(poly: list[tuple[float, float]]) -> str:
    """Compact <polygon> points attribute for the generated SVG sources."""
    return " ".join(f"{x:.2f},{y:.2f}" for x, y in poly)


def favicon_svg() -> str:
    """The 64-unit monogram on a crimson field, ink-safe at 16 px."""
    polys = monogram_fills()
    transform_group = (
        f"translate({NUDGE[0]} {NUDGE[1]}) translate(32 32) scale({ZOOM}) translate(-32 -32)"
    )
    paths = "\n".join(
        f'\t\t\t<polygon points="{polygon_svg(poly)}"/>' for poly in polys
    )
    dot_x, dot_y = transform(DOT[0], DOT[1])
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" '
        'width="64" height="64">\n'
        "\t<title>Рубенс — искусство путешествовать</title>\n"
        '\t<rect width="64" height="64" fill="#a63d2a"/>\n'
        f'\t<g transform="{transform_group}">\n'
        '\t\t<g fill="#f2e9da">\n'
        f"{paths}\n"
        "\t\t</g>\n"
        f'\t\t<circle cx="{dot_x:.2f}" cy="{dot_y:.2f}" r="3.2" fill="#d9a33b"/>\n'
        "\t</g>\n"
        "</svg>\n"
    )


def mark_svg() -> str:
    """Seal monogram on transparent — rings and letterform in ink, ochre dot."""
    polys = monogram_fills()
    paths = "\n".join(
        f'\t\t<polygon points="{polygon_svg(poly)}"/>' for poly in polys
    )
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" '
        'width="64" height="64">\n'
        "\t<title>Рубенс — печать</title>\n"
        '\t<circle cx="32" cy="32" r="30" fill="none" stroke="#17130e" stroke-width="1"/>\n'
        '\t<circle cx="32" cy="32" r="26.6" fill="none" stroke="#17130e" '
        'stroke-width="0.8" stroke-dasharray="2 3.2" opacity="0.55"/>\n'
        '\t<g transform="translate(2.4 -0.6)" fill="#17130e">\n'
        f"{paths}\n"
        "\t</g>\n"
        '\t<g transform="translate(2.4 -0.6)">\n'
        "\t\t<circle cx=\"46.5\" cy=\"50\" r=\"3.2\" fill=\"#d9a33b\" "
        'stroke="#17130e" stroke-width="1.4"/>\n'
        "\t</g>\n"
        "</svg>\n"
    )


def grain_tile(size: int = 160, seed: int = 20120506) -> Image.Image:
    """Deterministic, tileable paper grain: sparse dark specks on transparency."""
    rnd = random.Random(seed)
    image = Image.new("RGBA", (size, size))
    pixels = image.load()
    for y in range(size):
        for x in range(size):
            roll = rnd.random()
            if roll < 0.62:
                pixels[x, y] = (0, 0, 0, 0)
                continue
            alpha = min(120, max(4, int(rnd.gauss(42, 26))))
            shade = rnd.randint(10, 90)
            pixels[x, y] = (shade, shade, shade, alpha)
    return image


def main() -> None:
    BRAND.mkdir(parents=True, exist_ok=True)

    (BRAND / "favicon.svg").write_text(favicon_svg(), encoding="utf-8")
    (BRAND / "mark.svg").write_text(mark_svg(), encoding="utf-8")

    render_icon(512).save(BRAND / "icon.png", optimize=True)
    render_icon(180).save(BRAND / "apple-icon.png", optimize=True)

    grain = grain_tile()
    grain.save(BRAND / "grain.png", optimize=True)

    print(
        "wrote public/brand/{favicon.svg, mark.svg, icon.png, apple-icon.png, grain.png}"
    )


if __name__ == "__main__":
    main()
