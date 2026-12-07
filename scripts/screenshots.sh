#!/usr/bin/env bash
#
# Capture the committed QA screenshot set of every public route in every locale,
# then optimise the PNGs into lightweight progressive JPEGs.
#
# Desktop frames are 1440×2400; mobile frames are a TRUE 390×2600 mobile viewport
# captured through the Chrome DevTools Protocol (Emulation.setDeviceMetricsOverride,
# mobile: true). Plain `google-chrome --headless --window-size=390,…` must not be
# used for mobile: headless Chrome clamps the layout viewport to ~500 px, which
# produces misleading "mobile" screenshots.
#
# Output (committed evidence):
#   docs/qa/screenshots/<locale>/<route>-<desktop|mobile>.jpg
#   docs/qa/screenshots/<locale>/404-<desktop|mobile>.jpg   (with --include-404)
#   docs/qa/screenshots/desktop-hero.jpg / mobile-hero.jpg  (ru home, used by README)
#
# Usage:
#   bash scripts/screenshots.sh                              # start dev server on :3110
#   bash scripts/screenshots.sh --base-url https://rubens-eight.vercel.app
#   bash scripts/screenshots.sh --locales ru --only home     # subset
#   bash scripts/screenshots.sh --include-404                # add the localized 404
#   bash scripts/screenshots.sh --measure                    # overflow audit only
#   bash scripts/screenshots.sh --keep-png                   # keep raw PNGs
#   bash scripts/screenshots.sh --no-server                  # reuse a server on :3110
#
# Requirements: bash, curl, Node.js 20+, Google Chrome, Python 3 + Pillow.
# Never runs a build; all QA tooling is dependency-free (see tests/audit/).
#
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

PORT="${SCREENSHOT_PORT:-3110}"
BASE_URL=""
OUT_DIR="${SCREENSHOT_OUT_DIR:-docs/qa/screenshots}"
SHOTS_DIR="${SCREENSHOT_TMP_DIR:-.cache/shots}"
LOG_FILE=".cache/screenshots-server.log"
QUALITY="${SCREENSHOT_QUALITY:-78}"
LOCALES_VALUE="ru,be,en"
ONLY=""
INCLUDE_404=0
MEASURE=0
KEEP_PNG=0
START_SERVER=1
CHROME="${CHROME_BIN:-google-chrome}"
SERVER_PID=""
SERVER_GROUP=0

usage() {
	cat <<'EOF'
Capture the committed QA screenshot set (1440×2400 desktop + true 390×2600 CDP
mobile) for every route × locale, then optimise the PNGs to progressive JPEGs.

Usage:
  bash scripts/screenshots.sh                              # start dev server on :3110
  bash scripts/screenshots.sh --base-url https://rubens-eight.vercel.app
  bash scripts/screenshots.sh --locales ru --only home     # subset
  bash scripts/screenshots.sh --include-404                # add the localized 404
  bash scripts/screenshots.sh --measure                    # overflow audit only
  bash scripts/screenshots.sh --keep-png                   # keep raw PNGs
  bash scripts/screenshots.sh --no-server                  # reuse a server on :3110

Output:
  docs/qa/screenshots/<locale>/<route>-<desktop|mobile>.jpg
  docs/qa/screenshots/<locale>/404-<desktop|mobile>.jpg    (with --include-404)
  docs/qa/screenshots/desktop-hero.jpg / mobile-hero.jpg   (ru home)

Requirements: bash, curl, Node.js 20+, Google Chrome, Python 3 + Pillow.
EOF
}

die() {
	printf 'error: %s\n' "$*" >&2
	exit 1
}

while [[ $# -gt 0 ]]; do
	case "$1" in
		--base-url)
			[[ $# -ge 2 ]] || die "--base-url needs a value"
			BASE_URL="${2%/}"
			START_SERVER=0
			shift 2
			;;
		--locales | --locale)
			[[ $# -ge 2 ]] || die "--$1 needs a value"
			LOCALES_VALUE="${2// /}"
			shift 2
			;;
		--only | --routes)
			[[ $# -ge 2 ]] || die "--$1 needs a value"
			ONLY="$2"
			shift 2
			;;
		--include-404)
			INCLUDE_404=1
			shift
			;;
		--measure)
			MEASURE=1
			START_SERVER=0
			[[ -n "$BASE_URL" ]] || die "--measure needs --base-url"
			shift
			;;
		--keep-png)
			KEEP_PNG=1
			shift
			;;
		--no-server)
			START_SERVER=0
			shift
			;;
		--quality)
			[[ $# -ge 2 ]] || die "--quality needs a value"
			QUALITY="$2"
			shift 2
			;;
		-h | --help)
			usage
			exit 0
			;;
		*)
			printf 'error: unknown option %s\n\n' "$1" >&2
			usage >&2
			exit 2
			;;
	esac
done

[[ "$QUALITY" =~ ^[0-9]+$ ]] && ((QUALITY >= 1 && QUALITY <= 95)) || die "--quality must be 1..95"
[[ -n "$BASE_URL" ]] || BASE_URL="http://127.0.0.1:${PORT}"

# ---------------------------------------------------------------- dependencies
command -v node >/dev/null 2>&1 || die "Node.js is required (CDP screenshots + audit)"
command -v curl >/dev/null 2>&1 || die "curl is required"
command -v "$CHROME" >/dev/null 2>&1 || die "Google Chrome not found ($CHROME). Set CHROME_BIN."
command -v python3 >/dev/null 2>&1 || die "python3 is required (JPEG conversion)"
python3 -c 'import PIL' >/dev/null 2>&1 || die "Python Pillow is required (pip install Pillow)"

# ------------------------------------------------------------------ dev server
curl_ok() {
	curl -fsS -o /dev/null --max-time 10 "$BASE_URL/ru" 2>/dev/null
}

stop_server() {
	if [[ -n "$SERVER_PID" ]]; then
		if [[ "$SERVER_GROUP" -eq 1 ]]; then
			kill -- "-${SERVER_PID}" 2>/dev/null || true
		fi
		kill "$SERVER_PID" 2>/dev/null || true
		wait "$SERVER_PID" 2>/dev/null || true
		SERVER_PID=""
		printf 'Stopped dev server.\n'
	fi
}

cleanup() {
	stop_server
	if [[ "$KEEP_PNG" -eq 0 ]]; then
		rm -f "$SHOTS_DIR"/*.png 2>/dev/null || true
	fi
}
trap cleanup EXIT INT TERM

# Prefer an already-running server; if the Next dev-server lock belongs to a
# teammate, fall back to the app URL recorded in `.next/dev/lock`.
adopt_running_server() {
	local app_url
	app_url="$(node -e 'try{const l=require("fs").readFileSync(".next/dev/lock","utf8");process.stdout.write(JSON.parse(l).appUrl||"")}catch{}' 2>/dev/null || true)"
	[[ -n "$app_url" ]] || return 1
	BASE_URL="${app_url%/}"
	curl_ok
}

if [[ "$MEASURE" -eq 1 ]]; then
	curl_ok || die "no server answering at ${BASE_URL}"
	exec node tests/audit/cdp-capture.mjs \
		--mode measure --base "$BASE_URL" --locales "$LOCALES_VALUE" ${ONLY:+--only "$ONLY"}
fi

if [[ "$START_SERVER" -eq 1 ]]; then
	if curl_ok; then
		printf 'Using the server already running at %s\n' "$BASE_URL"
	else
		printf 'Starting dev server: pnpm dev --port %s\n' "$PORT"
		mkdir -p .cache
		if command -v setsid >/dev/null 2>&1; then
			setsid pnpm dev --port "$PORT" >"$LOG_FILE" 2>&1 &
			SERVER_GROUP=1
		else
			pnpm dev --port "$PORT" >"$LOG_FILE" 2>&1 &
		fi
		SERVER_PID=$!
		ready=0
		for _ in $(seq 1 120); do
			if curl_ok; then
				ready=1
				break
			fi
			sleep 1
		done
		if [[ "$ready" -ne 1 ]] && grep -q 'Another next dev server is already running' "$LOG_FILE" 2>/dev/null; then
			stop_server
			if adopt_running_server; then
				ready=1
				printf 'Using the dev server already running at %s\n' "$BASE_URL"
			fi
		fi
		if [[ "$ready" -ne 1 ]]; then
			tail -n 20 "$LOG_FILE" >&2 || true
			die "dev server did not become ready at ${BASE_URL} (log: ${LOG_FILE})"
		fi
		printf 'Dev server ready at %s\n' "$BASE_URL"
	fi
else
	curl_ok || die "no server answering at ${BASE_URL} (start one or pass --base-url)"
	printf 'Using the server at %s\n' "$BASE_URL"
fi

# ------------------------------------------------------------------- captures
mkdir -p "$SHOTS_DIR"
printf 'Capturing %s locale(s) %s\n' "$LOCALES_VALUE" "${ONLY:+(only: $ONLY)}"

node tests/audit/cdp-capture.mjs \
	--base "$BASE_URL" --out "$SHOTS_DIR" --locales "$LOCALES_VALUE" ${ONLY:+--only "$ONLY"}

if [[ "$INCLUDE_404" -eq 1 ]]; then
	printf 'Capturing the localized 404 pages\n'
	node tests/audit/cdp-capture.mjs \
		--base "$BASE_URL" --out "$SHOTS_DIR" --locales "$LOCALES_VALUE" --pages 404
fi

# ------------------------------------------------- JPEG optimisation (Pillow)
mkdir -p "$OUT_DIR"
SCREENSHOT_IN="$SHOTS_DIR" SCREENSHOT_OUT="$OUT_DIR" SCREENSHOT_QUALITY="$QUALITY" \
	SCREENSHOT_LOCALES="$LOCALES_VALUE" python3 - <<'PY'
import os
import pathlib
import shutil

from PIL import Image

shots = pathlib.Path(os.environ['SCREENSHOT_IN'])
out = pathlib.Path(os.environ['SCREENSHOT_OUT'])
quality = int(os.environ['SCREENSHOT_QUALITY'])
locales = [item.strip() for item in os.environ['SCREENSHOT_LOCALES'].split(',') if item.strip()]

if not shots.exists():
    raise SystemExit(f'no capture directory at {shots}')

for locale in locales:
    (out / locale).mkdir(parents=True, exist_ok=True)

converted = 0
for png in sorted(shots.glob('*.png')):
    parts = png.stem.split('-')
    locale = parts[0]
    if locale not in locales or len(parts) < 3:
        continue
    slug = '-'.join(parts[1:-1])
    mode = parts[-1]
    if mode not in {'desktop', 'mobile'}:
        continue
    with Image.open(png) as image:
        image = image.convert('RGB')
        target = (390, 2600) if mode == 'mobile' else (1440, 2400)
        if image.size != target:
            image = image.resize(target, Image.LANCZOS)
        image.save(
            out / locale / f'{slug}-{mode}.jpg',
            'JPEG',
            quality=quality,
            optimize=True,
            progressive=True,
        )
        converted += 1

if 'ru' in locales and (out / 'ru' / 'home-desktop.jpg').exists():
    shutil.copyfile(out / 'ru' / 'home-desktop.jpg', out / 'desktop-hero.jpg')
    shutil.copyfile(out / 'ru' / 'home-mobile.jpg', out / 'mobile-hero.jpg')

print(f'Optimised {converted} screenshot(s) into {out}')
PY

if [[ "$KEEP_PNG" -eq 0 ]]; then
	rm -f "$SHOTS_DIR"/*.png 2>/dev/null || true
fi

echo 'Screenshot set ready in '"$OUT_DIR"
du -sh "$OUT_DIR" 2>/dev/null || true
