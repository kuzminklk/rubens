#!/usr/bin/env node
/* global process, fetch, console, WebSocket */
/**
 * CDP screenshot + measurement capture — no dependencies, Chrome DevTools Protocol
 * over Node's built-in WebSocket.
 *
 * This exists because plain `google-chrome --headless --window-size=390,...` does
 * not emulate a 390 px layout viewport (headless Chrome clamps it to ~500 px), so
 * its "mobile" screenshots are misleading. DevTools `Emulation.setDeviceMetricsOverride`
 * gives a true mobile viewport (mobile: true, deviceScaleFactor 2).
 *
 * Modes:
 *   evidence  capture one PNG per route/locale/viewport at true 1440×2400 desktop
 *             (DPR 1) and 390×2600 mobile (DPR 2, downscaled later to 390 px wide)
 *   measure   measure horizontal overflow and h1/hero geometry per route × width
 *             (default 360/390/768/1024/1440) and print a JSON summary
 *
 * Usage:
 *   node tests/audit/cdp-capture.mjs --base https://rubens-eight.vercel.app --out .cache/shots
 *   node tests/audit/cdp-capture.mjs --mode measure --widths 360,390,768,1024,1440 --only /ru
 *   node tests/audit/cdp-capture.mjs --pages 404          # only /<locale>/no-such-page
 */
import {mkdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {spawn} from 'node:child_process';
import {tmpdir} from 'node:os';

const LOCALES = ['ru', 'be', 'en'];
const DESTINATION_SLUGS = ['turkey', 'egypt', 'poland', 'georgia', 'europe-by-bus', 'belarus'];
const HUB_PATHS = ['/tours', '/destinations', '/excursions', '/about', '/faq', '/contact'];
const PUBLIC_PATHS = ['', ...HUB_PATHS, '/privacy', ...DESTINATION_SLUGS.map((slug) => `/destinations/${slug}`)];

const CHROME = process.env.CHROME_BIN ?? 'google-chrome';
const args = process.argv.slice(2);
const arg = (name, fallback) => {
	const index = args.indexOf(name);
	return index >= 0 && args[index + 1] ? args[index + 1] : fallback;
};

const BASE = (arg('--base', process.env.AUDIT_BASE_URL ?? 'http://127.0.0.1:3110') ?? '').replace(/\/$/, '');
const MODE = arg('--mode', 'evidence');
const OUT_DIR = arg('--out', '.cache/shots');
const WIDTHS = (arg('--widths', '360,390,768,1024,1440') ?? '').split(',').map(Number);
const ONLY = arg('--only', '');
const PAGES_FILTER = arg('--pages', '');
const LOCALE_FILTER = (arg('--locales', LOCALES.join(',')) ?? '')
	.split(',')
	.map((item) => item.trim())
	.filter(Boolean);
const REPORT_PATH = arg('--report', `.cache/qa-audit/cdp-${MODE}.json`);
const DESKTOP = {width: 1440, height: 2400, deviceScaleFactor: 1, mobile: false};
const MOBILE = {width: 390, height: 2600, deviceScaleFactor: 2, mobile: true};

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function routeSlug(path) {
	if (path === '') return 'home';
	if (path.startsWith('/destinations/')) return `destination-${path.slice('/destinations/'.length)}`;
	return path.slice(1);
}

function routes() {
	const list = [];
	for (const locale of LOCALES.filter((item) => LOCALE_FILTER.includes(item))) {
		for (const path of PUBLIC_PATHS) {
			list.push({locale, path, slug: routeSlug(path), url: `${BASE}/${locale}${path}`});
		}
		if (PAGES_FILTER === '404') {
			list.push({locale, path: '/no-such-page', slug: '404', url: `${BASE}/${locale}/no-such-page`});
		}
	}
	if (PAGES_FILTER === '404') return list.filter((route) => route.slug === '404');
	if (!ONLY) return list;
	const filters = ONLY.split(',').map((item) => item.trim()).filter(Boolean);
	return list.filter((route) => filters.some((filter) => route.url.includes(filter) || route.slug.includes(filter)));
}

async function startChrome() {
	const profile = join(tmpdir(), `rubens-cdp-capture-${process.pid}`);
	rmSync(profile, {recursive: true, force: true});
	const child = spawn(
		CHROME,
		[
			'--headless=new',
			'--no-sandbox',
			'--disable-gpu',
			'--hide-scrollbars',
			'--disable-dev-shm-usage',
			'--disable-extensions',
			'--no-first-run',
			'--mute-audio',
			'--remote-debugging-port=0',
			'--force-prefers-reduced-motion',
			`--user-data-dir=${profile}`,
			'about:blank',
		],
		{stdio: 'ignore'},
	);
	const activePort = join(profile, 'DevToolsActivePort');
	for (let attempt = 0; attempt < 150; attempt += 1) {
		try {
			const [port] = readFileSync(activePort, 'utf8').split('\n');
			if (port) return {child, port: Number(port), profile};
		} catch {
			// not ready yet
		}
		await sleep(100);
	}
	child.kill('SIGKILL');
	throw new Error('Chrome did not expose a DevTools port');
}

class Cdp {
	constructor(url) {
		this.ws = new WebSocket(url);
		this.nextId = 0;
		this.pending = new Map();
		this.events = new Map();
		this.ready = new Promise((resolve, reject) => {
			this.ws.onopen = resolve;
			this.ws.onerror = reject;
		});
		this.ws.onmessage = (event) => {
			const message = JSON.parse(event.data);
			if (message.id === undefined) {
				for (const listener of this.events.get(message.method) ?? []) listener(message.params);
				return;
			}
			const pending = this.pending.get(message.id);
			if (!pending) return;
			this.pending.delete(message.id);
			if (message.error) pending.reject(new Error(message.error.message));
			else pending.resolve(message.result);
		};
	}

	async send(method, params = {}) {
		await this.ready;
		this.nextId += 1;
		const id = this.nextId;
		const promise = new Promise((resolve, reject) => this.pending.set(id, {resolve, reject}));
		this.ws.send(JSON.stringify({id, method, params}));
		return promise;
	}

	on(method, listener) {
		const listeners = this.events.get(method) ?? [];
		listeners.push(listener);
		this.events.set(method, listeners);
	}

	close() {
		try {
			this.ws.close();
		} catch {
			// already closed
		}
	}
}

async function openPage(browserPort, url) {
	const response = await fetch(
		`http://127.0.0.1:${browserPort}/json/new?${encodeURIComponent(url)}`,
		{method: 'PUT'},
	);
	const target = await response.json();
	const cdp = new Cdp(target.webSocketDebuggerUrl);
	await cdp.send('Page.enable');
	await cdp.send('Runtime.enable');
	return {cdp, target};
}

async function navigate(cdp, url) {
	const loaded = new Promise((resolve) => {
		const timer = setTimeout(resolve, 20000);
		cdp.on('Page.loadEventFired', () => {
			clearTimeout(timer);
			setTimeout(resolve, 500);
		});
	});
	await cdp.send('Page.navigate', {url});
	await loaded;
}

async function closePage(browserPort, cdp, target) {
	cdp.close();
	await fetch(`http://127.0.0.1:${browserPort}/json/close/${target.id}`).catch(() => {});
}

function measureExpression() {
	return `(() => {
  const doc = document.documentElement;
  const viewport = window.innerWidth;
  const pageWidth = Math.max(doc.scrollWidth, document.body ? document.body.scrollWidth : 0);
  const h1 = document.querySelector('h1');
  const rect = (element) => element ? {
    left: Math.round(element.getBoundingClientRect().left),
    right: Math.round(element.getBoundingClientRect().right),
    width: Math.round(element.getBoundingClientRect().width),
  } : null;
  const spans = h1 ? [...h1.querySelectorAll('span')].map((span) => rect(span)) : [];
  const fonts = {
    display: h1 ? getComputedStyle(h1).fontFamily : null,
    body: getComputedStyle(document.body).fontFamily,
  };
  const legacyFontElements = [...document.querySelectorAll('h1,h2,h3,h4,p,a,button,blockquote')].filter(
    (element) => /Unbounded|Caveat/i.test(getComputedStyle(element).fontFamily),
  ).length;
  const images = [...document.images].map((image) => {
    const rect = image.getBoundingClientRect();
    return {
      src: image.getAttribute('src'),
      currentSrc: image.currentSrc,
      loaded: image.complete && image.naturalWidth > 0,
      alt: image.alt,
      width: image.naturalWidth,
      height: image.naturalHeight,
      renderedWidth: Math.round(rect.width),
      renderedHeight: Math.round(rect.height),
      loading: image.loading,
      fetchPriority: image.fetchPriority,
      widthAttr: image.getAttribute('width'),
      heightAttr: image.getAttribute('height'),
      sizes: image.getAttribute('sizes'),
      hasSrcSet: image.hasAttribute('srcset'),
    };
  });
  const plates = images.filter((image) => String(image.src || '').indexOf('/art/') !== -1 || String(image.currentSrc || '').indexOf('/art/') !== -1);
  const captionNodes = [...document.querySelectorAll('[class*="caption" i], [class*="credit" i], figcaption')];
  const plateInfo = {
    count: plates.length,
    captionElements: captionNodes.length,
    credits: captionNodes.map((node) => node.innerText.replace(/\\s+/g, ' ').trim()).filter(Boolean).slice(0, 6),
  };
  const firstBackground = (element) => {
    let node = element;
    while (node) {
      const color = getComputedStyle(node).backgroundColor;
      if (color && color !== 'transparent' && !/rgba\\(0, 0, 0, 0\\)/.test(color)) return color;
      node = node.parentElement;
    }
    return 'rgb(242, 237, 227)';
  };
  const contrastSamples = [...document.querySelectorAll(
    'figcaption, [class*="caption" i], [class*="credit" i], [class*="label" i], [class*="eyebrow" i], [class*="muted" i]',
  )]
    .slice(0, 40)
    .map((element) => {
      const style = getComputedStyle(element);
      return {
        text: (element.innerText || '').replace(/\\s+/g, ' ').trim().slice(0, 80),
        color: style.color,
        background: firstBackground(element),
        fontSize: style.fontSize,
      };
    })
    .filter((sample) => sample.text.length > 0);
  const usedFamilies = [...new Set(
    [...document.querySelectorAll('h1,h2,h3,h4,p,span,figcaption,blockquote,button,a,em,strong')]
      .slice(0, 800)
      .map((element) => getComputedStyle(element).fontFamily.split(',')[0].replace(/["']/g, '').trim())
      .filter(Boolean),
  )];
  return JSON.stringify({
    viewport,
    pageWidth,
    overflow: pageWidth > viewport + 1,
    h1: rect(h1),
    h1Text: h1 ? h1.innerText.replace(/\\s+/g, ' ').trim() : null,
    h1Font: h1 ? getComputedStyle(h1).fontSize : null,
    h1Lines: spans,
    clientWidth: doc.clientWidth,
    fonts,
    legacyFontElements,
    images,
    plates: plateInfo,
    usedFamilies,
    contrastSamples,
  });
})()`;
}

async function evidence(browserPort, routesList) {
	mkdirSync(OUT_DIR, {recursive: true});
	for (const [index, route] of routesList.entries()) {
		const {cdp, target} = await openPage(browserPort, route.url);
		try {
			for (const [mode, metrics] of [
				['desktop', DESKTOP],
				['mobile', MOBILE],
			]) {
				await cdp.send('Emulation.setDeviceMetricsOverride', metrics);
				await navigate(cdp, route.url);
				const shot = await cdp.send('Page.captureScreenshot', {format: 'png'});
				const file = join(OUT_DIR, `${route.locale}-${route.slug}-${mode}.png`);
				writeFileSync(file, Buffer.from(shot.data, 'base64'));
				process.stdout.write(
					`[${String(index + 1).padStart(2)}/${routesList.length}] ${route.locale} ${route.slug}-${mode}\n`,
				);
			}
		} finally {
			await closePage(browserPort, cdp, target);
		}
	}
}

async function measure(browserPort, routesList) {
	const report = {generatedAt: new Date().toISOString(), base: BASE, widths: WIDTHS, routes: []};
	for (const [index, route] of routesList.entries()) {
		const {cdp, target} = await openPage(browserPort, route.url);
		const samples = [];
		try {
			await cdp.send('Emulation.setDeviceMetricsOverride', {
				width: WIDTHS[0],
				height: 900,
				deviceScaleFactor: 1,
				mobile: WIDTHS[0] < 600,
			});
			await navigate(cdp, route.url);
			for (const width of WIDTHS) {
				await cdp.send('Emulation.setDeviceMetricsOverride', {
					width,
					height: width < 600 ? 844 : 900,
					deviceScaleFactor: 1,
					mobile: width < 600,
				});
				await sleep(450);
				const result = await cdp.send('Runtime.evaluate', {
					expression: measureExpression(),
					returnByValue: true,
				});
				samples.push({width, ...JSON.parse(result.result.value)});
			}
		} finally {
			await closePage(browserPort, cdp, target);
		}
		report.routes.push({route: route.url, samples});
		const overflows = samples.filter((sample) => sample.overflow);
		process.stdout.write(
			`[${String(index + 1).padStart(2)}/${routesList.length}] ${route.url.padEnd(44)} ${
				overflows.length === 0 ? 'ok' : `OVERFLOW @ ${overflows.map((sample) => sample.width).join('/')}`
			}\n`,
		);
	}
	mkdirSync(dirname(REPORT_PATH), {recursive: true});
	writeFileSync(REPORT_PATH, `${JSON.stringify(report, null, 2)}\n`);
	const overflowCount = report.routes.reduce(
		(total, route) => total + route.samples.filter((sample) => sample.overflow).length,
		0,
	);
	return overflowCount;
}

async function main() {
	const routesList = routes();
	console.log(`CDP ${MODE}: ${BASE} — ${routesList.length} route/viewport targets`);
	const {child, port, profile} = await startChrome();
	try {
		if (MODE === 'measure') {
			const overflowCount = await measure(port, routesList);
			console.log(`\n${overflowCount === 0 ? 'PASS' : `FAIL: ${overflowCount} overflow sample(s)`} — report: ${REPORT_PATH}`);
			process.exitCode = overflowCount === 0 ? 0 : 1;
		} else {
			await evidence(port, routesList);
			console.log(`\nCaptured ${routesList.length * 2} PNGs into ${OUT_DIR}`);
		}
	} finally {
		child.kill('SIGTERM');
		try {
			rmSync(profile, {recursive: true, force: true, maxRetries: 3});
		} catch {
			// Chrome may still be flushing its profile; temp cleanup is best-effort.
		}
	}
}

main().catch((error) => {
	console.error(error);
	process.exit(2);
});
