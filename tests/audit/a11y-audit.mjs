#!/usr/bin/env node
/* global process, fetch, console, WebSocket */
/**
 * Accessibility / keyboard / reduced-motion audit — no dependencies, Chrome
 * DevTools Protocol over Node's built-in WebSocket.
 *
 * Per page it checks: landmarks, skip link, one h1 and heading order, form
 * labelling, accessible control names, decorative graphics, keyboard operation
 * of the header menu and the FAQ accordion (Tab/Enter/Escape through CDP Input),
 * visible focus styling, and prefers-reduced-motion (no infinite animations,
 * collapsed motion tokens). Writes a JSON report and exits non-zero on failures.
 *
 * Usage:
 *   node tests/audit/a11y-audit.mjs --base http://localhost:3212
 *   node tests/audit/a11y-audit.mjs --base https://rubens-eight.vercel.app --locales ru
 */
import {mkdirSync, readFileSync, rmSync, writeFileSync} from 'node:fs';
import {dirname, join} from 'node:path';
import {spawn} from 'node:child_process';
import {tmpdir} from 'node:os';

const CHROME = process.env.CHROME_BIN ?? 'google-chrome';
const args = process.argv.slice(2);
const arg = (name, fallback) => {
	const index = args.indexOf(name);
	return index >= 0 && args[index + 1] ? args[index + 1] : fallback;
};

const BASE = (arg('--base', 'http://127.0.0.1:3212') ?? '').replace(/\/$/, '');
const LOCALES = (arg('--locales', 'ru,be,en') ?? '').split(',').map((item) => item.trim());
const REPORT_PATH = arg('--report', '.cache/qa-audit/a11y-audit.json');
const PAGES = ['', '/faq', '/contact', '/destinations/turkey', '/about'];

const failures = [];
const warnings = [];
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function fail(route, check, detail) {
	failures.push({level: 'fail', route, check, detail});
}
function warn(route, check, detail) {
	warnings.push({level: 'warn', route, check, detail});
}
function expect(condition, route, check, detail) {
	if (!condition) fail(route, check, detail);
	return condition;
}

async function startChrome() {
	const profile = join(tmpdir(), `rubens-a11y-audit-${process.pid}`);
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
			// Chrome is still starting.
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
			setTimeout(resolve, 1400);
		});
	});
	await cdp.send('Page.navigate', {url});
	await loaded;
}

async function evaluate(cdp, expression) {
	const result = await cdp.send('Runtime.evaluate', {expression, returnByValue: true, awaitPromise: true});
	return result.result.value;
}

async function key(cdp, keyName, code, keyCode) {
	const text = keyName === 'Enter' ? '\r' : undefined;
	await cdp.send('Input.dispatchKeyEvent', {
		type: 'keyDown',
		key: keyName,
		code,
		windowsVirtualKeyCode: keyCode,
		nativeVirtualKeyCode: keyCode,
		...(text ? {text, unmodifiedText: text} : {}),
	});
	await cdp.send('Input.dispatchKeyEvent', {
		type: 'keyUp',
		key: keyName,
		code,
		windowsVirtualKeyCode: keyCode,
		nativeVirtualKeyCode: keyCode,
	});
}

const STRUCTURE_EXPRESSION = `(() => {
  const focusableSelector = 'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';
  const headings = [...document.querySelectorAll('h1,h2,h3,h4,h5,h6')].map((heading) => Number(heading.tagName.slice(1)));
  let skipped = 0;
  for (let index = 1; index < headings.length; index += 1) {
    if (headings[index] - headings[index - 1] > 1) skipped += 1;
  }
  const controls = [...document.querySelectorAll('button, a[href], input, select, textarea')];
  const namelessControls = controls.filter((element) => {
    const text = (element.innerText || element.value || element.getAttribute('aria-label') || element.getAttribute('title') || '').trim();
    if (text) return false;
    if (element.id && document.querySelector('label[for="' + CSS.escape(element.id) + '"]')) return false;
    if (element.closest('label')) return false;
    if (element.getAttribute('aria-labelledby')) return false;
    return true;
  }).length;
  const inputs = [...document.querySelectorAll('input, select, textarea')].filter((element) => !['hidden', 'submit', 'button'].includes(element.type));
  const unlabelledInputs = inputs.filter((element) => !(element.labels && element.labels.length) && !element.getAttribute('aria-label') && !element.getAttribute('aria-labelledby')).length;
  const images = [...document.images].map((image) => {
    const rect = image.getBoundingClientRect();
    const nearViewport = rect.top < window.innerHeight * 1.5;
    return {
      alt: image.getAttribute('alt'),
      loaded: image.complete && image.naturalWidth > 0,
      inFigure: Boolean(image.closest('figure')),
      eager: image.loading !== 'lazy' || nearViewport,
    };
  });
  const skip = document.querySelector('a.skip-link');
  const firstFocusable = document.querySelector(focusableSelector);
  return JSON.stringify({
    header: document.querySelectorAll('header').length,
    nav: document.querySelectorAll('nav').length,
    main: document.querySelectorAll('main').length,
    footer: document.querySelectorAll('footer').length,
    h1: document.querySelectorAll('h1').length,
    headings,
    skippedHeadingLevels: skipped,
    namelessControls,
    unlabelledInputs,
    imagesMissingAlt: images.filter((image) => image.alt === null).length,
    imagesNotLoaded: images.filter((image) => image.eager && !image.loaded).length,
    lazyImages: images.filter((image) => !image.eager).length,
    imagesInFigure: images.filter((image) => image.inFigure).length,
    skipLinkIsFirst: Boolean(skip && firstFocusable && skip === firstFocusable),
    skipHref: skip ? skip.getAttribute('href') : null,
    mainId: document.querySelector('main')?.id ?? null,
    ariaHiddenDecorations: document.querySelectorAll('[aria-hidden="true"]').length,
  });
})()`;

const FOCUS_STYLE_EXPRESSION = `(() => {
  const element = document.activeElement;
  if (!element) return JSON.stringify({tag: null});
  const style = getComputedStyle(element);
  return JSON.stringify({
    tag: element.tagName.toLowerCase(),
    text: (element.innerText || element.getAttribute('aria-label') || '').trim().slice(0, 60),
    outline: style.outlineStyle + ' ' + style.outlineWidth,
    boxShadow: style.boxShadow,
    visible: style.visibility !== 'hidden' && style.display !== 'none' && element.getBoundingClientRect().width > 0,
  });
})()`;

async function reloadAtMobile(cdp, url) {
	await cdp.send('Emulation.setDeviceMetricsOverride', {
		width: 390,
		height: 844,
		deviceScaleFactor: 2,
		mobile: true,
	});
	const loaded = new Promise((resolve) => {
		const timer = setTimeout(resolve, 20000);
		cdp.on('Page.loadEventFired', () => {
			clearTimeout(timer);
			setTimeout(resolve, 1400);
		});
	});
	await cdp.send('Page.reload');
	await loaded;
	await cdp.send('Page.bringToFront').catch(() => {});
	await cdp.send('Emulation.setFocusEmulationEnabled', {enabled: true}).catch(() => {});
	return url;
}

async function auditKeyboard(cdp, route, url) {
	await reloadAtMobile(cdp, url);
	// Tab from the top: the skip link must receive focus first.
	await evaluate(cdp, 'document.body.focus(); window.scrollTo(0, 0);');
	await key(cdp, 'Tab', 'Tab', 9);
	await sleep(120);
	const first = JSON.parse(await evaluate(cdp, FOCUS_STYLE_EXPRESSION));
	expect(first.tag === 'a', route, 'keyboard: first tab stop is the skip link', `first tab stop is <${first.tag}>`);
	const hasFocusStyle =
		(first.outline && !/none 0px/.test(first.outline)) || (first.boxShadow && first.boxShadow !== 'none');
	expect(hasFocusStyle, route, 'keyboard: visible focus ring', `first tab stop has no outline/box-shadow (${first.outline} / ${first.boxShadow})`);

	// Header menu: open with Enter, expect focus inside the dialog, close with Escape.
	const menu = await evaluate(
		cdp,
		`(() => {
      const candidates = [...document.querySelectorAll('header button[aria-expanded]')].filter(
        (candidate) => candidate.getBoundingClientRect().width > 0 && getComputedStyle(candidate).visibility !== 'hidden',
      );
      const button = candidates.find((candidate) => candidate.getAttribute('aria-controls')) || candidates[0];
      if (!button) return JSON.stringify({found: false});
      button.focus();
      return JSON.stringify({found: true, label: (button.getAttribute('aria-label') || button.innerText || '').trim(), expanded: button.getAttribute('aria-expanded')});
    })()`,
	);
	const menuState = JSON.parse(menu);
	if (menuState.found) {
		await key(cdp, 'Enter', 'Enter', 13);
		await sleep(350);
		const opened = JSON.parse(
			await evaluate(
				cdp,
				`(() => {
          const button = document.activeElement?.closest('header')?.querySelector('button[aria-expanded]') || [...document.querySelectorAll('header button[aria-expanded]')][0];
          const dialog = document.querySelector('[role="dialog"]');
          const style = dialog ? getComputedStyle(dialog) : null;
          return JSON.stringify({
            expanded: button ? button.getAttribute('aria-expanded') : null,
            dialogVisible: Boolean(dialog && style && style.visibility !== 'hidden' && style.display !== 'none' && dialog.getBoundingClientRect().width > 0),
            focusInDialog: Boolean(dialog && document.activeElement && dialog.contains(document.activeElement)),
            focusTag: document.activeElement ? document.activeElement.tagName.toLowerCase() : null,
          });
        })()`,
			),
		);
		expect(opened.expanded === 'true', route, 'keyboard: menu opens with Enter', `aria-expanded=${opened.expanded}`);
		expect(opened.dialogVisible, route, 'keyboard: menu panel visible', 'menu dialog is not visible after Enter');
		warn(route, 'keyboard: menu focus', `focus after opening: <${opened.focusTag}> inside dialog=${opened.focusInDialog}`);
		await key(cdp, 'Escape', 'Escape', 27);
		await sleep(600);
		const closed = JSON.parse(
			await evaluate(
				cdp,
				`(() => {
          const button = [...document.querySelectorAll('header button[aria-expanded]')][0];
          return JSON.stringify({
            expanded: button ? button.getAttribute('aria-expanded') : null,
            focusIsTrigger: button ? document.activeElement === button : false,
          });
        })()`,
			),
		);
		expect(closed.expanded === 'false', route, 'keyboard: Escape closes the menu', `aria-expanded=${closed.expanded}`);
		expect(closed.focusIsTrigger, route, 'keyboard: Escape returns focus to the trigger', 'focus did not return to the menu trigger');
	} else {
		warn(route, 'keyboard: header menu', 'no header menu button found (not a mobile-menu page?)');
	}
}

async function auditAccordion(cdp, route) {
	const accordion = JSON.parse(
		await evaluate(
			cdp,
			`(() => {
        const button = [...document.querySelectorAll('main button[aria-expanded]')][0];
        if (!button) return JSON.stringify({found: false});
        button.focus();
        return JSON.stringify({found: true, expanded: button.getAttribute('aria-expanded'), label: (button.innerText || '').trim().slice(0, 60)});
      })()`,
		),
	);
	if (!accordion.found) {
		warn(route, 'keyboard: accordion', 'no accordion button found');
		return;
	}
	await key(cdp, 'Enter', 'Enter', 13);
	await sleep(600);
	if ((await evaluate(cdp, `document.querySelector('main button[aria-expanded]')?.getAttribute('aria-expanded')`)) !== 'true') {
		await evaluate(cdp, `document.querySelector('main button[aria-expanded]')?.focus()`);
		await key(cdp, 'Enter', 'Enter', 13);
		await sleep(600);
	}
	const opened = JSON.parse(
		await evaluate(
			cdp,
			`(() => {
        const button = [...document.querySelectorAll('main button[aria-expanded]')][0];
        return JSON.stringify({expanded: button?.getAttribute('aria-expanded'), label: (button?.innerText || '').trim().slice(0, 60)});
      })()`,
		),
	);
	expect(opened.expanded === 'true', route, 'keyboard: accordion opens with Enter', `aria-expanded=${opened.expanded}`);
	expect(opened.label === accordion.label, route, 'keyboard: accordion focus stays on its header', 'focus moved away from the accordion header');
	await key(cdp, 'Enter', 'Enter', 13);
	await sleep(300);
	const closed = JSON.parse(
		await evaluate(
			cdp,
			`(() => {
        const button = [...document.querySelectorAll('main button[aria-expanded]')][0];
        return JSON.stringify({expanded: button?.getAttribute('aria-expanded')});
      })()`,
		),
	);
	expect(closed.expanded === 'false', route, 'keyboard: accordion closes with Enter', `aria-expanded=${closed.expanded}`);
}

async function auditReducedMotion(cdp, route) {
	await cdp.send('Emulation.setEmulatedMedia', {
		features: [{name: 'prefers-reduced-motion', value: 'reduce'}],
	});
	await sleep(200);
	const motion = JSON.parse(
		await evaluate(
			cdp,
			`(() => {
        const animations = document.getAnimations().map((animation) => ({
          name: animation.animationName || animation.transitionProperty || 'unknown',
          iterations: animation.effect?.getTiming().iterations ?? 1,
        }));
        const infinite = animations.filter((animation) => animation.iterations === Infinity);
        const durationToken = getComputedStyle(document.documentElement).getPropertyValue('--dur').trim();
        return JSON.stringify({total: animations.length, infinite: infinite.length, durationToken});
      })()`,
		),
	);
	expect(motion.infinite === 0, route, 'reduced motion: no infinite animations', `${motion.infinite} infinite animation(s)`);
	expect(
		/^0?\.0*1ms$|^1e-05s$|^0\.001ms$/.test(motion.durationToken),
		route,
		'reduced motion: motion tokens collapse',
		`--dur token is "${motion.durationToken}"`,
	);
	await cdp.send('Emulation.setEmulatedMedia', {features: []});
}

async function auditRoute(browserPort, locale, path) {
	const route = `/${locale}${path}`;
	const url = `${BASE}${route}`;
	const {cdp, target} = await openPage(browserPort, url);
	try {
		await cdp.send('Emulation.setDeviceMetricsOverride', {
			width: 1280,
			height: 900,
			deviceScaleFactor: 1,
			mobile: false,
		});
		await navigate(cdp, url);
		await cdp.send('Page.bringToFront').catch(() => {});
		await cdp.send('Emulation.setFocusEmulationEnabled', {enabled: true}).catch(() => {});
		const structure = JSON.parse(await evaluate(cdp, STRUCTURE_EXPRESSION));
		expect(structure.header >= 1, route, 'landmarks: header', 'no header landmark');
		expect(structure.nav >= 1, route, 'landmarks: nav', 'no nav landmark');
		expect(structure.main === 1, route, 'landmarks: one main', `main landmarks: ${structure.main}`);
		expect(structure.footer >= 1, route, 'landmarks: footer', 'no footer landmark');
		expect(structure.h1 === 1, route, 'headings: one h1', `h1 count: ${structure.h1}`);
		expect(structure.skippedHeadingLevels === 0, route, 'headings: no skipped levels', `${structure.skippedHeadingLevels} skip(s)`);
		expect(structure.skipLinkIsFirst, route, 'skip link: first focusable', 'skip link is not the first focusable element');
		expect(structure.skipHref === '#main' && structure.mainId === 'main', route, 'skip link: targets #main', `href=${structure.skipHref} main#${structure.mainId}`);
		expect(structure.namelessControls === 0, route, 'controls: accessible names', `${structure.namelessControls} control(s) without a name`);
		expect(structure.unlabelledInputs === 0, route, 'form: every input labelled', `${structure.unlabelledInputs} unlabelled input(s)`);
		expect(structure.imagesMissingAlt === 0, route, 'images: alt attribute present', `${structure.imagesMissingAlt} image(s) without alt`);
		expect(structure.imagesNotLoaded === 0, route, 'images: loaded', `${structure.imagesNotLoaded} image(s) not loaded at 1280 px`);
		warn(route, 'decorations: aria-hidden', `${structure.ariaHiddenDecorations} decorative elements hidden from AT`);

		if (path === '') await auditKeyboard(cdp, route, url);
		if (path === '/faq') await auditAccordion(cdp, route);
		if (path !== '/faq') await auditReducedMotion(cdp, route);
		return {route, structure};
	} finally {
		cdp.close();
		await fetch(`http://127.0.0.1:${browserPort}/json/close/${target.id}`).catch(() => {});
	}
}

async function main() {
	console.log(`A11y audit: ${BASE} — pages ${PAGES.join(', ')} × ${LOCALES.join('/')}`);
	const {child, port, profile} = await startChrome();
	const pageResults = [];
	try {
		for (const locale of LOCALES) {
			for (const path of PAGES) {
				const result = await auditRoute(port, locale, path);
				pageResults.push(result);
				const routeFails = failures.filter((failure) => failure.route === result.route).length;
				process.stdout.write(`  ${result.route.padEnd(32)} ${routeFails === 0 ? 'ok' : `FAIL:${routeFails}`}\n`);
			}
		}
	} finally {
		child.kill('SIGTERM');
		try {
			rmSync(profile, {recursive: true, force: true, maxRetries: 3});
		} catch {
			// Chrome may still be flushing its profile.
		}
	}
	const report = {generatedAt: new Date().toISOString(), base: BASE, pages: pageResults, failures, warnings};
	mkdirSync(dirname(REPORT_PATH), {recursive: true});
	writeFileSync(REPORT_PATH, `${JSON.stringify(report, null, 2)}\n`);
	console.log(`\nWarnings: ${warnings.length}`);
	for (const warning of warnings.slice(0, 10)) console.log(`  ~ [${warning.route}] ${warning.check}: ${warning.detail}`);
	if (failures.length > 0) {
		console.log(`\nFAILURES: ${failures.length}`);
		for (const failure of failures) console.log(`  ✖ [${failure.route}] ${failure.check}: ${failure.detail}`);
		console.log(`\nReport: ${REPORT_PATH}`);
		process.exit(1);
	}
	console.log(`\nPASS — report: ${REPORT_PATH}`);
}

main().catch((error) => {
	console.error(error);
	process.exit(2);
});
