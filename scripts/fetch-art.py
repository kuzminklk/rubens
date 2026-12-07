#!/usr/bin/env python3
"""Fetch and optimise the public-domain classical artwork set for Rubens.

Sources every painting from Wikimedia Commons by exact file title, verifies the
licence is public domain (or CC0), downloads a high-resolution rendition,
generates responsive JPEG renditions (400 / 800 / 1600 / 2400 px wide) into
``public/art/`` and writes ``src/content/art.ts`` plus a credits table used by
``docs/design/image-credits.md``.

The script makes no changes outside ``public/art/``, ``src/content/art.ts`` and
``docs/design/art-sources.md``. Raw downloads are cached in ``.cache/art/``
(git-ignored). Requires Python 3.10+, Pillow and network access to
commons.wikimedia.org.

Usage:
    python3 scripts/fetch-art.py            # fetch + optimise + regenerate data
    python3 scripts/fetch-art.py --check    # only verify cached/downstream files
"""

from __future__ import annotations

import json
import os
import re
import sys
import urllib.parse
import urllib.request
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
RAW_DIR = ROOT / ".cache" / "art"
PUBLIC_DIR = ROOT / "public" / "art"
ART_TS = ROOT / "src" / "content" / "art.ts"
CREDITS = ROOT / "docs" / "design" / "art-sources.md"
USER_AGENT = "RubensWebsite/1.0 (https://rubens-eight.vercel.app; kuzminkdk@gmail.com)"
DEFAULT_SIZES = (1600, 800, 400)
HERO_SIZES = (2400, 1600, 800, 400)
JPEG_QUALITY = 82

# id, exact Commons file title (without the "File:" prefix), museum label fields.
ARTWORKS = [
    {
        "id": "hero",
        "file": "Rubens Peter Paul - Landscape with a Rainbow.jpg",
        "title": "Landscape with a Rainbow",
        "artist": "Peter Paul Rubens",
        "year": "c. 1632–35",
        "focal": "50% 42%",
    },
    {
        "id": "self-portrait",
        "file": "Peter Paul Rubens - Self-Portrait - WGA20380.jpg",
        "title": "Self-Portrait",
        "artist": "Peter Paul Rubens",
        "year": "c. 1623",
        "focal": "50% 35%",
    },
    {
        "id": "turkey",
        "file": "Aivazovsky - View of Constantinople and the Bosphorus.jpg",
        "title": "View of Constantinople and the Bosphorus",
        "artist": "Ivan Aivazovsky",
        "year": "1856",
        "focal": "50% 50%",
    },
    {
        "id": "egypt",
        "file": "The Great Sphinx, Pyramids of Gizeh-1839) by David Roberts, RA.jpg",
        "title": "The Great Sphinx, Pyramids of Gizeh",
        "artist": "David Roberts",
        "year": "1839",
        "focal": "50% 50%",
    },
    {
        "id": "poland",
        "file": "Bellotto View of Warsaw from the Royal Castle.jpg",
        "title": "View of Warsaw from the Royal Castle",
        "artist": "Bernardo Bellotto",
        "year": "1773",
        "focal": "50% 50%",
    },
    {
        "id": "georgia",
        "file": "Aivazovsky Ivan Konstantinovich - Caucasus mountains from the sea (1899).jpg",
        "title": "Caucasus Mountains from the Sea",
        "artist": "Ivan Aivazovsky",
        "year": "1899",
        "focal": "50% 55%",
    },
    {
        "id": "europe",
        "file": "(Venice) Veduta del Canal Grande dalla Punta della Dogana - Bernardo Bellotto.jpg",
        "title": "The Grand Canal from the Punta della Dogana",
        "artist": "Bernardo Bellotto",
        "year": "c. 1740",
        "focal": "50% 50%",
    },
    {
        "id": "belarus",
        "file": "Mirski zamak. Мірскі замак (N. Orda, 1864-76).jpg",
        "title": "Mir Castle",
        "artist": "Napoleon Orda",
        "year": "1864–76",
        "focal": "50% 50%",
    },
    {
        "id": "local",
        "file": "Napoleon Orda, Hniezno.jpg",
        "title": "Hniezno",
        "artist": "Napoleon Orda",
        "year": "19th century",
        "focal": "50% 50%",
    },
    {
        "id": "grodno",
        "file": "Napoleon Orda Grodno nad rzeką Niemnem.jpg",
        "title": "Grodno on the Niemen",
        "artist": "Napoleon Orda",
        "year": "19th century",
        "focal": "50% 50%",
    },
    {
        "id": "belovezha",
        "file": "Shishkin, Ivan - Morning in a Pine Forest.jpg",
        "title": "Morning in a Pine Forest",
        "artist": "Ivan Shishkin",
        "year": "1889",
        "focal": "50% 45%",
    },
    {
        "id": "nesvizh",
        "file": "Nieśwież. Zamek Radziwiłłów. Rysunek Napoleona Ordy.jpg",
        "title": "Nesvizh Castle",
        "artist": "Napoleon Orda",
        "year": "19th century",
        "focal": "50% 50%",
    },
]

API = "https://commons.wikimedia.org/w/api.php"


def api(params: dict) -> dict:
    query = urllib.parse.urlencode(params)
    request = urllib.request.Request(f"{API}?{query}", headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(request, timeout=60) as response:
        return json.load(response)


def fetch_metadata(file_title: str, width: int) -> dict:
    data = api(
        {
            "action": "query",
            "format": "json",
            "titles": f"File:{file_title}",
            "prop": "imageinfo",
            "iiprop": "url|size|extmetadata",
            "iiurlwidth": str(width),
        }
    )
    pages = data.get("query", {}).get("pages", {})
    page = next(iter(pages.values()), {})
    if "missing" in page:
        raise SystemExit(f"Commons file not found: {file_title}")
    info = (page.get("imageinfo") or [{}])[0]
    meta = info.get("extmetadata") or {}

    def field(name: str) -> str:
        return re.sub("<[^>]+>", "", (meta.get(name) or {}).get("value", "")).strip()

    return {
        "file_page": info.get("descriptionurl"),
        "thumb_url": (info.get("thumburl") or info.get("url") or "").split("?")[0],
        "original_width": info.get("width"),
        "original_height": info.get("height"),
        "artist_meta": field("Artist"),
        "license": field("LicenseShortName") or "Public domain",
        "credit_meta": field("Credit"),
        "description_meta": field("ImageDescription"),
    }


def download(url: str, destination: Path) -> None:
    if destination.exists() and destination.stat().st_size > 0:
        return
    destination.parent.mkdir(parents=True, exist_ok=True)
    request = urllib.request.Request(url, headers={"User-Agent": USER_AGENT})
    with urllib.request.urlopen(request, timeout=180) as response:
        destination.write_bytes(response.read())


def main() -> int:
    check_only = "--check" in sys.argv
    PUBLIC_DIR.mkdir(parents=True, exist_ok=True)
    RAW_DIR.mkdir(parents=True, exist_ok=True)
    entries = []
    credit_rows = []

    for artwork in ARTWORKS:
        identifier = artwork["id"]
        meta = fetch_metadata(artwork["file"], 2400)
        licence = meta["license"]
        if not re.search(r"public domain|cc0|pd", licence, re.IGNORECASE):
            raise SystemExit(f"{artwork['file']}: licence is {licence!r}, not public domain")
        raw_path = RAW_DIR / f"{identifier}.jpg"
        if not check_only:
            download(meta["thumb_url"], raw_path)
        if not raw_path.exists():
            raise SystemExit(f"Missing cached original for {identifier}: {raw_path}")

        image = Image.open(raw_path).convert("RGB")
        native_width, native_height = image.size
        sizes = HERO_SIZES if identifier == "hero" else DEFAULT_SIZES
        largest_width = min(max(sizes), native_width)
        generated: list[tuple[int, int, int, str]] = []
        for width in sizes:
            if width > native_width:
                continue
            height = round(native_height * width / native_width)
            out = PUBLIC_DIR / f"{identifier}-{width}.jpg"
            if not check_only:
                resized = image.resize((width, height), Image.LANCZOS)
                resized.save(out, "JPEG", quality=JPEG_QUALITY, optimize=True, progressive=True)
            generated.append((width, height, out.stat().st_size if out.exists() else 0, out.name))

        intrinsic_width = largest_width
        intrinsic_height = round(native_height * largest_width / native_width)
        srcset = ", ".join(f"/art/{name} {width}w" for width, _h, _size, name in generated)
        entry = {
            **artwork,
            "src": f"/art/{identifier}-{largest_width}.jpg",
            "srcSet": srcset,
            "width": intrinsic_width,
            "height": intrinsic_height,
            "caption": f"{artwork['artist']}, {artwork['title']}, {artwork['year']}",
            "credit": "Public domain · Wikimedia Commons",
            "license": licence,
            "source": meta["file_page"],
            "file": artwork["file"],
        }
        entries.append(entry)
        credit_rows.append(
            f"| `{identifier}` | {artwork['artist']} | *{artwork['title']}*, {artwork['year']} "
            f"| {licence} | [Commons]({meta['file_page']}) | `{meta['original_width']}×{meta['original_height']}` |"
        )
        print(
            f"✓ {identifier}: {intrinsic_width}×{intrinsic_height}, "
            + ", ".join(f"{w}w={size // 1024}KB" for w, _h, size, _n in generated)
        )

    if not check_only:
        ART_TS.write_text(build_typescript(entries), encoding="utf-8")
        CREDITS.write_text(build_credits(credit_rows), encoding="utf-8")
        print(f"\nWrote {ART_TS.relative_to(ROOT)} ({len(entries)} artworks)")
        print(f"Wrote {CREDITS.relative_to(ROOT)}")
    return 0


def build_typescript(entries: list[dict]) -> str:
    lines = [
        "/* Generated by scripts/fetch-art.py — do not edit by hand.",
        "   Public-domain classical artwork used as gallery plates.",
        "   Sources and licences: docs/design/image-credits.md. */",
        "",
        "export type ArtId = " + " | ".join(f"'{entry['id']}'" for entry in entries) + ";",
        "",
        "export type Artwork = {",
        "\tid: ArtId;",
        "\ttitle: string;",
        "\tartist: string;",
        "\tyear: string;",
        "\t/** Default rendition (largest generated, ≤2400 px). */",
        "\tsrc: string;",
        "\t/** Responsive sources for the <img srcSet> attribute. */",
        "\tsrcSet: string;",
        "\twidth: number;",
        "\theight: number;",
        "\t/** Latin museum-label caption, e.g. “Peter Paul Rubens, Landscape with a Rainbow, c. 1632–35”. */",
        "\tcaption: string;",
        "\t/** Short credit line under the caption. */",
        "\tcredit: string;",
        "\t/** CSS object-position focus for crops. */",
        "\tfocal: string;",
        "\tlicense: string;",
        "\tsource: string;",
        "};",
        "",
        "export const ART: Record<ArtId, Artwork> = {",
    ]
    for entry in entries:
        lines.extend(
            [
                f"\t{json.dumps(entry['id'])}: {{",
                f"\t\tid: '{entry['id']}',",
                f"\t\ttitle: {json.dumps(entry['title'], ensure_ascii=False)},",
                f"\t\tartist: {json.dumps(entry['artist'], ensure_ascii=False)},",
                f"\t\tyear: {json.dumps(entry['year'], ensure_ascii=False)},",
                f"\t\tsrc: '{entry['src']}',",
                f"\t\tsrcSet: '{entry['srcSet']}',",
                f"\t\twidth: {entry['width']},",
                f"\t\theight: {entry['height']},",
                f"\t\tcaption: {json.dumps(entry['caption'], ensure_ascii=False)},",
                f"\t\tcredit: {json.dumps(entry['credit'], ensure_ascii=False)},",
                f"\t\tfocal: '{entry['focal']}',",
                f"\t\tlicense: {json.dumps(entry['license'], ensure_ascii=False)},",
                f"\t\tsource: '{entry['source']}',",
                "\t},",
            ]
        )
    lines.extend(["};", ""])
    return "\n".join(lines)


def build_credits(rows: list[str]) -> str:
    header = [
        "# Artwork sources — classical gallery set",
        "",
        "All images are **public domain** (PD-Art / PD-old) reproductions of paintings or",
        "lithographs downloaded from Wikimedia Commons, stored locally in `public/art/` by",
        "`scripts/fetch-art.py` and rendered at 400 / 800 / 1600 / 2400 px wide progressive",
        "JPEGs. No image is hotlinked; no Behance or other copyrighted reference asset is",
        "included in the repository.",
        "",
        "| id | Artist | Title, year | Licence | Source | Original size |",
        "| --- | --- | --- | --- | --- | --- |",
    ]
    footer = [
        "",
        "Generation: `python3 scripts/fetch-art.py` (deterministic; requires network access to",
        "Wikimedia Commons and Pillow). The same metadata feeds `src/content/art.ts` and the",
        "plate captions on the website; credits stay in Latin museum-label style to remain",
        "language-neutral across ru/be/en.",
        "",
    ]
    return "\n".join(header + rows + footer)


if __name__ == "__main__":
    raise SystemExit(main())
