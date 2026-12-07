#!/usr/bin/env python3
"""Generate the classical brand raster assets and SVG sources.

Identity: «Rubens — The Classical Gallery». An engraved R monogram inside a
double hairline ring, with a small gallery-red lozenge at the base, printed on
ivory. Pure geometry — no fonts, no gradients, no ids — so the favicon, the app
icons and the SVG sources render identically everywhere.

Outputs (all committed):
    public/brand/favicon.svg      64x64 ivory field with the ink seal
    public/brand/icon.png         512x512 app icon (ivory, ink seal, red lozenge)
    public/brand/apple-icon.png   180x180 apple touch icon
    public/brand/mark.svg         transparent ink seal (for light surfaces)
    public/brand/grain.png        160x160 tileable paper-grain overlay

The geometry mirrors src/components/brand/Seal.tsx — keep the two in sync.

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

IVORY = (242, 237, 227)  # --raw-ivory
INK = (20, 18, 16)  # --raw-ink
RED = (138, 46, 34)  # --raw-gallery-red

RING_R = 30.0
RING_INNER_R = 26.6
LOZENGE = [(32.0, 51.4), (34.2, 54.0), (32.0, 56.6), (29.8, 54.0)]


def transform(x: float, y: float) -> tuple[float, float]:
    """Seal monogram offset: optically centred in the ring."""
    return (x + 3.2, y + 1.4)


def monogram_fills() -> list[list[tuple[float, float]]]:
    """Filled polygons of the R monogram in Seal geometry (viewBox 64)."""
    scale = 0.88
    polys: list[list[tuple[float, float]]] = []

    def scaled(points: list[tuple[float, float]]) -> list[tuple[float, float]]:
        return [transform(x * scale, y * scale) for x, y in points]

    def arc_points(
        cx: float,
        cy: float,
        radius: float,
        start_deg: float,
        end_deg: float,
        steps: int = 40,
    ) -> list[tuple[float, float]]:
        points = []
        for index in range(steps + 1):
            angle = math.radians(start_deg + (end_deg - start_deg) * index / steps)
            points.append((cx + radius * math.cos(angle), cy + radius * math.sin(angle)))
        return points

    # Top serif, stem, bottom serif.
    polys.append(scaled([(10, 12), (29, 12), (29, 16), (10, 16)]))
    polys.append(scaled([(17.5, 12), (23.5, 12), (23.5, 49), (17.5, 49)]))
    polys.append(scaled([(9.5, 45), (28.5, 45), (28.5, 49), (9.5, 49)]))

    # Bowl: outer east arc + bottom strip + inner east arc + top strip.
    bowl: list[tuple[float, float]] = [(23, 12)]
    bowl += arc_points(32, 26.5, 14.5, -90, 90)
    bowl += [(23, 41), (23, 35)]
    bowl += arc_points(31.5, 26.5, 8.5, 90, -90)
    bowl += [(23, 18)]
    polys.append(scaled(bowl))

    # Leg.
    x1, y1, x2, y2 = 33.5, 38.5, 44.5, 49.0
    length = math.hypot(x2 - x1, y2 - y1)
    nx, ny = -(y2 - y1) / length * 3, (x2 - x1) / length * 3
    polys.append(
        scaled(
            [
                (x1 + nx, y1 + ny),
                (x2 + nx, y2 + ny),
                (x2 - nx, y2 - ny),
                (x1 - nx, y1 - ny),
            ]
        )
    )
    return polys


def draw_seal(canvas: Image.Image, *, scale: float, ink=INK, lozenge=RED) -> None:
    """Paint the seal (rings + monogram + lozenge) at pixels per viewBox unit."""
    draw = ImageDraw.Draw(canvas)
    centre = 32 * scale
    for radius, width in ((RING_R * scale, max(1, round(1.1 * scale))), (RING_INNER_R * scale, max(1, round(0.6 * scale)))):
        draw.ellipse(
            [centre - radius, centre - radius, centre + radius, centre + radius],
            outline=ink,
            width=width,
        )
    for poly in monogram_fills():
        draw.polygon([(x * scale, y * scale) for x, y in poly], fill=ink)
    draw.polygon([(x * scale, y * scale) for x, y in LOZENGE], fill=lozenge)


def render_icon(size: int) -> Image.Image:
    """Ivory field with the ink seal, supersampled four times for clean edges."""
    canvas = Image.new("RGB", (size * 4, size * 4), IVORY)
    draw_seal(canvas, scale=size * 4 / 64)
    return canvas.resize((size, size), Image.LANCZOS)


def seal_markup(*, background: str | None, title: str) -> str:
    polys = "\n".join(
        "\t\t<polygon points=\"{}\"/>".format(
            " ".join(f"{x:.2f},{y:.2f}" for x, y in poly)
        )
        for poly in monogram_fills()
    )
    lozenge = " ".join(f"{x:.2f},{y:.2f}" for x, y in LOZENGE)
    backdrop = f'\t<rect width="64" height="64" fill="{background}"/>\n' if background else ""
    return (
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" '
        'width="64" height="64">\n'
        f"\t<title>{title}</title>\n"
        f"{backdrop}"
        f'\t<circle cx="32" cy="32" r="30" fill="none" stroke="#141210" stroke-width="1.1"/>\n'
        f'\t<circle cx="32" cy="32" r="26.6" fill="none" stroke="#141210" stroke-width="0.6" opacity="0.55"/>\n'
        '\t<g fill="#141210">\n' + polys + "\n\t</g>\n"
        f'\t<polygon points="{lozenge}" fill="#8a2e22"/>\n'
        "</svg>\n"
    )


def grain_tile(size: int = 160, seed: int = 20120506) -> Image.Image:
    """Deterministic, tileable paper grain: sparse dark specks on transparency."""
    rnd = random.Random(seed)
    image = Image.new("RGBA", (size, size))
    pixels = image.load()
    for y in range(size):
        for x in range(size):
            if rnd.random() < 0.64:
                pixels[x, y] = (0, 0, 0, 0)
                continue
            alpha = min(110, max(4, int(rnd.gauss(36, 22))))
            shade = rnd.randint(10, 80)
            pixels[x, y] = (shade, shade, shade, alpha)
    return image


def main() -> None:
    BRAND.mkdir(parents=True, exist_ok=True)

    (BRAND / "favicon.svg").write_text(
        seal_markup(background="#f2ede3", title="Рубенс — галерея путешествий"), encoding="utf-8"
    )
    (BRAND / "mark.svg").write_text(
        seal_markup(background=None, title="Рубенс — печать"), encoding="utf-8"
    )

    render_icon(512).save(BRAND / "icon.png", optimize=True)
    render_icon(180).save(BRAND / "apple-icon.png", optimize=True)
    grain_tile().save(BRAND / "grain.png", optimize=True)

    print("wrote public/brand/{favicon.svg, mark.svg, icon.png, apple-icon.png, grain.png}")


if __name__ == "__main__":
    main()
