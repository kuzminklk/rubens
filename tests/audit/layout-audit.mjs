#!/usr/bin/env node
/* global process, fetch, console, WebSocket */
/**
 * Responsive-layout audit — no dependencies, uses the Chrome DevTools Protocol
 * over Node's built-in WebSocket.
 *
 * For every public route × locale it resizes a headless Chrome viewport to
 * 360/390/768/1024/1440 CSS px, then measures `document.documentElement.scrollWidth`
 * and lists elements that stick out of the viewport without a clipping ancestor.
 * Any horizontal page overflow is a failure.
 *
 * Usage:
 *   node tests/audit/layout-audit.mjs                        # prod server on :3111
 *   node tests/audit/layout-audit.mjs --base http://127.0.0.1:3110
 *   node tests/audit/layout-audit.mjs --widths 390,1440 --only tours,contact
 */
import {mkdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {spawn} from 'node:child_process';
import {tmpdir} from 'node:os';

const LOCALES = ['ru', 'be', 'en'];
const DESTINATION_SLUGS = ['turkey', 'egypt', 'poland', 'georgia', 'europe-by-bus', 'belarus'];
const HUB_PATHS = ['/tours', '/destinations', '/excursions', '/about', '/faq', '/contact'];
const PUBLIC_PATHS = ['', ...HUB_PATHS, '/privacy', ...DESTINATION_SLUGS.map((slug) => `/destinations/${slug}`)];

const args = process.argv.slice(2);
const arg = (name, fallback) => {
	const index = args.indexOf(name);
	return index >= 0 && args[index + 1] ? args[index + 1] : fallback;
};

const BASE = (arg('--base', process.env.AUDIT_BASE_URL ?? 'http://127.0.0.1:3111') ?? '').replace(/\/$/, '');
const WIDTHS = (arg('--widths', '360,390,768,1024,1440') ?? '').split(',').map(Number);
const ONLY = arg('--only', '');
const REPORT_PATH = arg('--report', '.cache/qa-audit/layout-audit.json');
const CHROME = process.env.CHROME_BIN ?? 'google-chrome';

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function routeSlugs() {
	const slugs = [];
	for (const locale of LOCALES) {
		for (const path of PUBLIC_PATHS) {
			slugs.push(`/${locale}${path}`);
		}
	}
	if (!ONLY) return slugs;
	const filters = ONLY.split(',').map((item) => item.trim()).filter(Boolean);
	return slugs.filter((slug) => filters.some((filter) => slug.includes(filter)));
}

async function startChrome() {
	const profile = join(tmpdir(), `rubens-layout-audit-${process.pid}`);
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
	for (let attempt = 0; attempt < 100; attempt += 1) {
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
				const listeners = this.events.get(message.method) ?? [];
				for (const listener of listeners) listener(message.params);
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
		const promise = new Promise((resolve, reject) => {
			this.pending.set(id, {resolve, reject});
		});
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

function measureExpression() {
	return `(() => {
  const viewport = window.innerWidth;
  const doc = document.documentElement;
  const pageWidth = Math.max(doc.scrollWidth, document.body ? document.body.scrollWidth : 0);
  const overflow = pageWidth > viewport + 1;
  const offenders = [];
  if (overflow) {
    const clips = (element) => {
      let parent = element.parentElement;
      while (parent && parent !== document.body) {
        const style = getComputedStyle(parent);
        if (/(hidden|clip|auto|scroll)/.test(style.overflowX)) return true;
        parent = parent.parentElement;
      }
      return false;
    };
    for (const element of document.querySelectorAll('body *')) {
      const rect = element.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) continue;
      if (rect.right > viewport + 1 && !clips(element)) {
        offenders.push({
          tag: element.tagName.toLowerCase(),
          cls: typeof element.className === 'string' ? element.className.slice(0, 80) : '',
          left: Math.round(rect.left),
          right: Math.round(rect.right),
        });
        if (offenders.length >= 6) break;
      }
    }
  }
  return {viewport, pageWidth, overflow, offenders};
})()`;
}

async function auditPage(browserPort, route, widths) {
	const response = await fetch(
		`http://127.0.0.1:${browserPort}/json/new?${encodeURIComponent(`${BASE}${route}`)}`,
		{method: 'PUT'},
	);
	const target = await response.json();
	const cdp = new Cdp(target.webSocketDebuggerUrl);
	const results = [];
	try {
		await cdp.send('Page.enable');
		const loaded = new Promise((resolve) => {
			const timer = setTimeout(resolve, 15000);
			cdp.on('Page.loadEventFired', () => {
				clearTimeout(timer);
				setTimeout(resolve, 600);
			});
		});
		await cdp.send('Page.navigate', {url: `${BASE}${route}`});
		await loaded;
		for (const width of widths) {
			await cdp.send('Emulation.setDeviceMetricsOverride', {
				width,
				height: width < 600 ? 844 : 900,
				deviceScaleFactor: 1,
				mobile: width < 600,
			});
			await sleep(250);
			const result = await cdp.send('Runtime.evaluate', {
				expression: measureExpression(),
				returnByValue: true,
			});
			results.push({width, ...result.result.value});
		}
	} finally {
		cdp.close();
		await fetch(`http://127.0.0.1:${browserPort}/json/close/${target.id}`).catch(() => {});
	}
	return {route, results};
}

async function main() {
	const routes = routeSlugs();
	console.log(`Layout audit: ${BASE} — ${routes.length} routes × widths ${WIDTHS.join('/')}`);
	const {child, port, profile} = await startChrome();
	const report = {generatedAt: new Date().toISOString(), base: BASE, widths: WIDTHS, overflows: []};
	try {
		for (const [index, route] of routes.entries()) {
			const {results} = await auditPage(port, route, WIDTHS);
			for (const result of results) {
				if (result.overflow) {
					report.overflows.push({route, ...result});
					console.log(
						`  ✖ ${route} @${result.width}px: page ${result.pageWidth}px > viewport ${result.viewport}px`,
					);
				}
			}
			process.stdout.write(
				`  [${String(index + 1).padStart(2)}/${routes.length}] ${route.padEnd(34)} ${
					results.some((result) => result.overflow) ? 'OVERFLOW' : 'ok'
				}\n`,
			);
		}
	} finally {
		child.kill('SIGTERM');
		try {
			rmSync(profile, {recursive: true, force: true, maxRetries: 3});
		} catch {
			// Chrome may still be flushing its profile; temp dir cleanup is best-effort.
		}
	}

	mkdirSync(dirname(REPORT_PATH), {recursive: true});
	writeFileSync(REPORT_PATH, `${JSON.stringify(report, null, 2)}\n`);
	console.log(
		`\n${report.overflows.length === 0 ? 'PASS' : `FAIL: ${report.overflows.length} overflow(s)`} — report: ${REPORT_PATH}`,
	);
	process.exit(report.overflows.length === 0 ? 0 : 1);
}

main().catch((error) => {
	console.error(error);
	process.exit(2);
});
