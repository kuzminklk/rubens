#!/usr/bin/env bash
#
# Capture QA screenshots of every public route in every locale with headless
# Google Chrome, then optimise them to lightweight progressive JPEGs.
#
# Two modes:
#   default        one frame per route/locale/viewport at 1440×2400 desktop and
#                  390×2600 mobile — the committed evidence set in docs/qa/screenshots/
#   --review       full-page capture (tall probe, auto-trimmed) sliced into
#                  readable segments in the git-ignored .cache/qa-review/,
#                  used for the complete visual review of long pages
#
# Usage:
#   bash scripts/screenshots.sh                     # evidence sweep (starts dev server)
#   bash scripts/screenshots.sh --review            # full-page review sweep
#   bash scripts/screenshots.sh --only home,tours   # subset by route slug
#   bash scripts/screenshots.sh --locale ru,en      # subset by locale
#   bash scripts/screenshots.sh --no-server         # reuse a server already on :3110
#   bash scripts/screenshots.sh --motion            # capture animations instead of stills
#   bash scripts/screenshots.sh --quality 85        # JPEG quality (default 78)
#   bash scripts/screenshots.sh --keep-png          # keep raw PNGs in .cache/screenshots
#
# Output (default): docs/qa/screenshots/<locale>/<route>-<desktop|mobile>.jpg
#   plus desktop-hero.jpg / mobile-hero.jpg (ru home, used by README.md)
# Output (--review): .cache/qa-review/<locale>/<route>-<desktop|mobile>-NN.jpg
#
# The server is started on port 3110 and stopped on exit (including Ctrl-C / errors).
# Only bash, curl, Google Chrome and Python 3 + Pillow are required.
#
set -euo pipefail

ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"

PORT="${SCREENSHOT_PORT:-3110}"
BASE_URL="${SCREENSHOT_BASE_URL:-http://127.0.0.1:${PORT}}"
OUT_DIR="${SCREENSHOT_OUT_DIR:-docs/qa/screenshots}"
REVIEW_DIR="${SCREENSHOT_REVIEW_DIR:-.cache/qa-review}"
TMP_DIR="${SCREENSHOT_TMP_DIR:-.cache/screenshots}"
LOG_FILE="${TMP_DIR}/server.log"

# Fixed evidence frames (requested QA canvas) and review probe canvases.
DESKTOP_SIZE="1440,2400"
MOBILE_SIZE="390,2600"
REVIEW_DESKTOP="1440,12000"
REVIEW_MOBILE="390,18000"
QUALITY="${SCREENSHOT_QUALITY:-78}"
LOCALES="${SCREENSHOT_LOCALES:-ru be en}"
START_SERVER=1
KEEP_PNG=0
REDUCED_MOTION=1
REVIEW_MODE=0
ROUTE_FILTER=""
CHROME="${CHROME_BIN:-google-chrome}"

# Public routes: route path -> screenshot slug.
ROUTES=(
	""
	"/tours"
	"/destinations"
	"/destinations/turkey"
	"/destinations/egypt"
	"/destinations/poland"
	"/destinations/georgia"
	"/destinations/europe-by-bus"
	"/destinations/belarus"
	"/excursions"
	"/about"
	"/faq"
	"/contact"
	"/privacy"
)

usage() {
	cat <<'EOF'
Capture QA screenshots of every public route in every locale with headless
Google Chrome, then optimise them to lightweight progressive JPEGs.

Usage:
  bash scripts/screenshots.sh                     # evidence sweep (starts dev server)
  bash scripts/screenshots.sh --review            # full-page review sweep
  bash scripts/screenshots.sh --only home,tours   # subset by route slug
  bash scripts/screenshots.sh --locale ru,en      # subset by locale
  bash scripts/screenshots.sh --no-server         # reuse a server already on :3110
  bash scripts/screenshots.sh --motion            # capture animations instead of stills
  bash scripts/screenshots.sh --quality 85        # JPEG quality (default 78)
  bash scripts/screenshots.sh --keep-png          # keep raw PNGs in .cache/screenshots

Default output (committed evidence):
  docs/qa/screenshots/<locale>/<route>-<desktop|mobile>.jpg
  docs/qa/screenshots/desktop-hero.jpg   (ru home desktop, used by README.md)
  docs/qa/screenshots/mobile-hero.jpg    (ru home mobile)

Review output (git-ignored, full page sliced for reading):
  .cache/qa-review/<locale>/<route>-<desktop|mobile>-NN.jpg

Routes: home, tours, destinations, destination-<slug> (6), excursions, about,
faq, contact, privacy. The server is started on port 3110 and stopped on exit
(including Ctrl-C / errors). Requires bash, curl, Google Chrome, Python+Pillow.
EOF
}

die() {
	printf 'error: %s\n' "$*" >&2
	exit 1
}

while [[ $# -gt 0 ]]; do
	case "$1" in
		--review)
			REVIEW_MODE=1
			shift
			;;
		--no-server)
			START_SERVER=0
			shift
			;;
		--keep-png)
			KEEP_PNG=1
			shift
			;;
		--motion)
			REDUCED_MOTION=0
			shift
			;;
		--locale | --locales)
			[[ $# -ge 2 ]] || die "--$1 needs a value"
			LOCALES="${2//,/ }"
			shift 2
			;;
		--only | --routes)
			[[ $# -ge 2 ]] || die "--$1 needs a value"
			ROUTE_FILTER=",${2// /},"
			shift 2
			;;
		--quality)
			[[ $# -ge 2 ]] || die "--quality needs a value"
			QUALITY="$2"
			shift 2
			;;
		--base-url)
			[[ $# -ge 2 ]] || die "--base-url needs a value"
			BASE_URL="${2%/}"
			START_SERVER=0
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
[[ -n "$LOCALES" ]] || die "no locales selected"

route_slug() {
	case "$1" in
		"") printf 'home' ;;
		/destinations/*) printf 'destination-%s' "${1#/destinations/}" ;;
		*) printf '%s' "${1#/}" ;;
	esac
}

# ---------------------------------------------------------------- dependencies
command -v "$CHROME" >/dev/null 2>&1 || die "Google Chrome not found ($CHROME). Set CHROME_BIN."
command -v curl >/dev/null 2>&1 || die "curl not found"
command -v timeout >/dev/null 2>&1 || die "timeout not found (coreutils)"
command -v python3 >/dev/null 2>&1 || die "python3 not found"
python3 -c 'import PIL' >/dev/null 2>&1 || die "Python Pillow not installed (pip install Pillow)"

if [[ "$REVIEW_MODE" -eq 1 ]]; then
	mkdir -p "$TMP_DIR" "$REVIEW_DIR"
	TOTAL_EXPECTED="$REVIEW_DIR"
else
	mkdir -p "$TMP_DIR" "$OUT_DIR"
	TOTAL_EXPECTED="$OUT_DIR"
fi

# ------------------------------------------------------------------ dev server
SERVER_PID=""
SERVER_GROUP=0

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
		find "$TMP_DIR" -maxdepth 1 -name '*.png' -delete 2>/dev/null || true
	fi
	rm -rf "$TMP_DIR"/profile.* 2>/dev/null || true
}
trap cleanup EXIT INT TERM

curl_ok() {
	curl -fsS -o /dev/null --max-time 10 "$BASE_URL/ru" 2>/dev/null
}

# The workspace is shared: another teammate may hold the Next.js dev-server lock
# on the same directory. In that case fall back to the server recorded in the lock.
adopt_running_server() {
	local lock=".next/dev/lock"
	[[ -f "$lock" ]] || return 1
	local app_url
	app_url="$(python3 - "$lock" <<'PY' 2>/dev/null || true
import json, sys
try:
    print(json.load(open(sys.argv[1], encoding="utf-8")).get("appUrl", ""))
except Exception:
    pass
PY
)"
	[[ -n "$app_url" ]] || return 1
	BASE_URL="${app_url%/}"
	curl_ok
}

if [[ "$START_SERVER" -eq 1 ]]; then
	if curl_ok; then
		printf 'Using the server already running at %s\n' "$BASE_URL"
	else
		printf 'Starting dev server: pnpm dev --port %s\n' "$PORT"
		mkdir -p .cache
		if command -v setsid >/dev/null 2>&1; then
			setsid pnpm dev --port "$PORT" >"$LOG_FILE" 2>&1 &
			server_pid=$!
			SERVER_GROUP=1
		else
			pnpm dev --port "$PORT" >"$LOG_FILE" 2>&1 &
			server_pid=$!
		fi
		SERVER_PID="$server_pid"
		printf '%s\n' "$SERVER_PID" >"${TMP_DIR}/server.pid"

		ready=0
		for _ in $(seq 1 120); do
			if curl_ok; then
				ready=1
				break
			fi
			if ! kill -0 "$SERVER_PID" 2>/dev/null; then
				break
			fi
			sleep 1
		done
		if [[ "$ready" -ne 1 ]]; then
			if grep -q 'Another next dev server is already running' "$LOG_FILE" 2>/dev/null; then
				stop_server
				if adopt_running_server; then
					printf 'Using the dev server already running at %s\n' "$BASE_URL"
					ready=1
				fi
			fi
		fi
		if [[ "$ready" -ne 1 ]]; then
			tail -n 30 "$LOG_FILE" >&2 || true
			die "dev server did not become ready at ${BASE_URL} within 120s (log: ${LOG_FILE})"
		fi
		printf 'Dev server ready at %s\n' "$BASE_URL"
	fi
else
	curl_ok || die "no server answering at ${BASE_URL} (start one or drop --no-server)"
	printf 'Using the server at %s\n' "$BASE_URL"
fi

# -------------------------------------------------------------------- helpers
warm_up() {
	local url="$1"
	curl -fsS -o /dev/null --max-time 120 "$url" 2>/dev/null || true
}

capture_chrome() {
	local width="$1"
	local height="$2"
	local url="$3"
	local png="$4"
	local profile
	profile="$(mktemp -d "${TMP_DIR}/profile.XXXXXX")"

	local args=(
		--headless=new
		--no-sandbox
		--disable-gpu
		--hide-scrollbars
		--disable-dev-shm-usage
		--disable-extensions
		--mute-audio
		--no-first-run
		--no-default-browser-check
		--disable-background-networking
		--force-device-scale-factor=1
		--window-size="${width},${height}"
		--virtual-time-budget=8000
		--user-data-dir="$profile"
		--screenshot="$png"
	)
	if [[ "$REDUCED_MOTION" -eq 1 ]]; then
		args+=(--force-prefers-reduced-motion)
	fi

	rm -f "$png"
	timeout 180 "$CHROME" "${args[@]}" "$url" >/dev/null 2>&1 || true
	rm -rf "$profile"
	[[ -s "$png" ]]
}

optimise_png_to_jpeg() {
	local png="$1"
	local jpg="$2"
	python3 - "$png" "$jpg" "$QUALITY" <<'PY'
import sys
from PIL import Image

source, target, quality = sys.argv[1], sys.argv[2], int(sys.argv[3])
with Image.open(source) as image:
    image.load()
    if image.mode in {"RGBA", "LA", "P"}:
        background = Image.new("RGB", image.size, (242, 233, 218))
        converted = image.convert("RGBA")
        background.paste(converted, mask=converted.getchannel("A"))
        image = background
    else:
        image = image.convert("RGB")
    image.save(target, "JPEG", quality=quality, optimize=True, progressive=True)
PY
}

# Tall capture -> trim the empty tail -> slice into readable segments.
# Prints "<content-width> <content-height> <slice-count>" on stdout.
slice_review_png() {
	local png="$1"
	local prefix="$2"
	local min_height="$3"
	local slice_height="$4"
	python3 - "$png" "$prefix" "$min_height" "$slice_height" "$QUALITY" <<'PY'
import sys
from PIL import Image

source, prefix, min_height, slice_height, quality = (
    sys.argv[1],
    sys.argv[2],
    int(sys.argv[3]),
    int(sys.argv[4]),
    int(sys.argv[5]),
)
with Image.open(source) as raw:
    image = raw.convert("RGB")
width, height = image.size
pixels = image.load()
step = 2 if width > 800 else 1
pad = 48
last = -1
for y in range(height - 1, -1, -1):
    dark = 0
    for x in range(0, width, step):
        pixel = pixels[x, y]
        if max(pixel) < 130:
            dark += 1
            if dark > 12:
                break
    if dark > 12:
        last = y
        break
content = height if last < 0 else min(height, last + 1 + pad)
content = max(content, min_height)
content = min(content, height)
trimmed = image.crop((0, 0, width, content))
segments = 0
for top in range(0, content, slice_height):
    bottom = min(content, top + slice_height)
    segments += 1
    trimmed.crop((0, top, width, bottom)).save(
        f"{prefix}-{segments:02d}.jpg",
        "JPEG",
        quality=quality,
        optimize=True,
        progressive=True,
    )
overview = trimmed.copy()
overview.thumbnail((1000, 4000))
overview.save(f"{prefix}-full.jpg", "JPEG", quality=70, optimize=True, progressive=True)
print(width, content, segments)
PY
}

format_size() {
	du -h "$1" 2>/dev/null | cut -f1
}

# ------------------------------------------------------------------- capture
printf 'Mode:   %s\n' "$([[ "$REVIEW_MODE" -eq 1 ]] && echo 'full-page review (sliced, .cache only)' || echo 'evidence frames')"
printf 'Server: %s   JPEG quality: %s   Reduced motion: %s\n' "$BASE_URL" "$QUALITY" \
	"$([[ "$REDUCED_MOTION" -eq 1 ]] && echo yes || echo no)"

CAPTURED=0
FAILED=0
TOTAL=0
RU_HOME_DESKTOP=""
RU_HOME_MOBILE=""
LOCALE_COUNT=0
for _ in $LOCALES; do LOCALE_COUNT=$((LOCALE_COUNT + 1)); done

for locale in $LOCALES; do
	for route in "${ROUTES[@]}"; do
		slug="$(route_slug "$route")"
		if [[ -n "$ROUTE_FILTER" && "$ROUTE_FILTER" != *",${slug},"* ]]; then
			continue
		fi
		TOTAL=$((TOTAL + 2))
	done
done
[[ "$TOTAL" -gt 0 ]] || die "no routes selected (check --only / --locale)"

for locale in $LOCALES; do
	if [[ "$REVIEW_MODE" -eq 1 ]]; then
		mkdir -p "${REVIEW_DIR}/${locale}"
	else
		mkdir -p "${OUT_DIR}/${locale}"
	fi
	for route in "${ROUTES[@]}"; do
		slug="$(route_slug "$route")"
		if [[ -n "$ROUTE_FILTER" && "$ROUTE_FILTER" != *",${slug},"* ]]; then
			continue
		fi
		url="${BASE_URL}/${locale}${route}"
		warm_up "$url"

		for mode in desktop mobile; do
			png="${TMP_DIR}/${locale}-${slug}-${mode}.png"

			if [[ "$REVIEW_MODE" -eq 1 ]]; then
				# Full page: probe canvas is very tall, layout stays width-driven.
				if [[ "$mode" == "desktop" ]]; then
					size="$REVIEW_DESKTOP"
					prefix="${REVIEW_DIR}/${locale}/${slug}-desktop"
					min_h=2400
					slice_h=2400
				else
					size="$REVIEW_MOBILE"
					prefix="${REVIEW_DIR}/${locale}/${slug}-mobile"
					min_h=2600
					slice_h=2600
				fi
				printf '[%2d/%2d] %-7s %-22s ' "$((CAPTURED + 1))" "$TOTAL" "$locale" "$slug-$mode"
				if capture_chrome "${size%,*}" "${size#*,}" "$url" "$png"; then
					if result="$(slice_review_png "$png" "$prefix" "$min_h" "$slice_h")"; then
						CAPTURED=$((CAPTURED + 1))
						printf 'page %s h=%spx, %s slices\n' "$(awk '{print $1}' <<<"$result")" \
							"$(awk '{print $2}' <<<"$result")" "$(awk '{print $3}' <<<"$result")"
						if [[ "$KEEP_PNG" -eq 0 ]]; then rm -f "$png"; fi
					else
						FAILED=$((FAILED + 1))
						printf 'SLICE FAILED\n'
					fi
				else
					FAILED=$((FAILED + 1))
					printf 'SCREENSHOT FAILED\n'
				fi
				continue
			fi

			if [[ "$mode" == "desktop" ]]; then
				size="$DESKTOP_SIZE"
			else
				size="$MOBILE_SIZE"
			fi
			jpg="${OUT_DIR}/${locale}/${slug}-${mode}.jpg"

			printf '[%2d/%2d] %-7s %-30s ' "$((CAPTURED + 1))" "$TOTAL" "$locale" "$slug-$mode"
			if capture_chrome "${size%,*}" "${size#*,}" "$url" "$png"; then
				if optimise_png_to_jpeg "$png" "$jpg"; then
					CAPTURED=$((CAPTURED + 1))
					printf '%s\n' "$(format_size "$jpg")"
					if [[ "$locale" == "ru" && "$slug" == "home" ]]; then
						if [[ "$mode" == "desktop" ]]; then
							RU_HOME_DESKTOP="$jpg"
						else
							RU_HOME_MOBILE="$jpg"
						fi
					fi
					if [[ "$KEEP_PNG" -eq 0 ]]; then rm -f "$png"; fi
				else
					FAILED=$((FAILED + 1))
					printf 'JPEG conversion FAILED\n'
					rm -f "$jpg"
				fi
			else
				FAILED=$((FAILED + 1))
				printf 'SCREENSHOT FAILED\n'
			fi
		done
	done
done

if [[ "$REVIEW_MODE" -eq 0 ]]; then
	if [[ -n "$RU_HOME_DESKTOP" && -f "$RU_HOME_DESKTOP" ]]; then
		cp -f "$RU_HOME_DESKTOP" "${OUT_DIR}/desktop-hero.jpg"
	fi
	if [[ -n "$RU_HOME_MOBILE" && -f "$RU_HOME_MOBILE" ]]; then
		cp -f "$RU_HOME_MOBILE" "${OUT_DIR}/mobile-hero.jpg"
	fi
fi

printf '\nCaptured %d/%d screenshot sets' "$CAPTURED" "$TOTAL"
if [[ "$FAILED" -gt 0 ]]; then
	printf ' — %d FAILED\n' "$FAILED"
	exit 1
fi
printf ' into %s\n' "$TOTAL_EXPECTED"
du -sh "$TOTAL_EXPECTED" 2>/dev/null || true
