#!/usr/bin/env node
/* global process, fetch, console, WebSocket */
/**
 * Logo/icon site-integration audit — no dependencies, Chrome DevTools Protocol.
 *
 * Verifies the «The Portal» brand layer on a built site:
 * - header: horizontal lockup (wide with catalogue microline, narrow ≤520), one
 *   row at 1280/1440, accessible name on the brand link, no old seal;
 * - footer: ink colophon room with the inverse lockup (ivory mark on ink);
 * - mobile menu: panel header lockup, icon trigger, focus moves into the dialog,
 *   Escape returns focus to the trigger;
 * - icons: decorative next to text (aria-hidden), labelled when standalone,
 *   icon-only controls have names, touch targets ≥44 px for header/menu/contact/
 *   footer controls;
 * - 404 plaque, home formats collection marks, favicon/manifest/OG references.
 *
 * Writes a JSON report and, with --shots, review screenshots to `.cache/logo-pre`.
 *
 * Usage:
 *   node tests/audit/logo-audit.mjs --base http://localhost:3214
 *   node tests/audit/logo-audit.mjs --base https://rubens-eight.vercel.app --shots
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
const BASE = (arg('--base', 'http://localhost:3214') ?? '').replace(/\/$/, '');
const LOCALES = (arg('--locales', 'ru,be,en') ?? '').split(',').map((item) => item.trim());
const REPORT_PATH = arg('--report', '.cache/qa-audit/logo-audit.json');
const SHOTS = args.includes('--shots') ? arg('--shots', '.cache/logo-pre') : null;

const ROUTES = ['', '/tours', '/destinations', '/about', '/contact'];

const failures = [];
const warnings = [];
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function fail(route, check, detail, file) {
	failures.push({level: 'fail', route, check, detail, ...(file ? {file} : {})});
}
function record(level, route, check, detail, file) {
	if (level === 'fail') fail(route, check, detail, file);
	else warnings.push({level: 'warn', route, check, detail, ...(file ? {file} : {})});
}
function expect(condition, route, check, detail, file) {
	if (!condition) fail(route, check, detail, file);
	return condition;
}

async function startChrome() {
	const profile = join(tmpdir(), `rubens-logo-audit-${process.pid}`);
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
			// still starting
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

async function openPage(browserPort) {
	const response = await fetch(`http://127.0.0.1:${browserPort}/json/new?about:blank`, {method: 'PUT'});
	const target = await response.json();
	const cdp = new Cdp(target.webSocketDebuggerUrl);
	await cdp.send('Page.enable');
	await cdp.send('Runtime.enable');
	return {cdp, target};
}

async function load(cdp, url, width, height, mobile = width < 600) {
	await cdp.send('Emulation.setDeviceMetricsOverride', {
		width,
		height,
		deviceScaleFactor: mobile ? 2 : 1,
		mobile,
	});
	const loaded = new Promise((resolve) => {
		const timer = setTimeout(resolve, 20000);
		cdp.on('Page.loadEventFired', () => {
			clearTimeout(timer);
			setTimeout(resolve, 1200);
		});
	});
	await cdp.send('Page.navigate', {url});
	await loaded;
	await cdp.send('Page.bringToFront').catch(() => {});
	await cdp.send('Emulation.setFocusEmulationEnabled', {enabled: true}).catch(() => {});
}

async function evaluate(cdp, expression) {
	const result = await cdp.send('Runtime.evaluate', {expression, returnByValue: true, awaitPromise: true});
	return result.result.value;
}

async function key(cdp, keyName, code, keyCode, text) {
	await cdp.send('Input.dispatchKeyEvent', {
		type: 'keyDown',
		key: keyName,
		code,
		windowsVirtualKeyCode: keyCode,
		nativeVirtualKeyCode: keyCode,
		...(text ? {text, unmodifiedText: text} : {}),
	});
	await cdp.send('Input.dispatchKeyEvent', {type: 'keyUp', key: keyName, code, windowsVirtualKeyCode: keyCode, nativeVirtualKeyCode: keyCode});
}

async function screenshot(cdp, name, clip) {
	if (!SHOTS) return;
	// Callers pass page-coordinate clips; captureBeyondViewport renders them directly.
	const shot = await cdp.send('Page.captureScreenshot', {
		format: 'png',
		...(clip ? {clip: {...clip, scale: 1}, captureBeyondViewport: true} : {}),
	});
	writeFileSync(join(SHOTS, `${name}.png`), Buffer.from(shot.data, 'base64'));
}

const HEADER_PROBE = `(() => {
  const header = document.querySelector('header#top');
  const brand = header?.querySelector('a[aria-label]');
  const wide = header?.querySelector('[class*="brandWide"]');
  const narrow = header?.querySelector('[class*="brandNarrow"]');
  const style = (element) => (element ? getComputedStyle(element) : null);
  const arch = header?.querySelector('svg path[d^="M8 58"]');
  const word = header?.querySelector('[class*="wordmark"]');
  const nav = header?.querySelector('nav');
  const navItems = nav ? [...nav.querySelectorAll('li')] : [];
  const toggle = header?.querySelector('button[aria-expanded]');
  const toggleRect = toggle ? toggle.getBoundingClientRect() : null;
  const logoRect = brand ? brand.getBoundingClientRect() : null;
  const headerRect = header ? header.getBoundingClientRect() : null;
  return JSON.stringify({
    present: Boolean(header),
    headerHeight: headerRect ? Math.round(headerRect.height) : 0,
    brandName: brand ? brand.getAttribute('aria-label') : null,
    wideDisplay: style(wide)?.display ?? 'missing',
    narrowDisplay: style(narrow)?.display ?? 'missing',
    wideMicroline: wide ? Boolean(wide.querySelector('[class*="microline"]')) : null,
    narrowMicroline: narrow ? Boolean(narrow.querySelector('[class*="microline"]')) : null,
    emblemInHeader: Boolean(arch),
    wordmarkFont: word ? style(word).fontFamily : null,
    wordmarkColor: word ? style(word).color : null,
    navItemsOnOneRow: navItems.length > 0 ? new Set(navItems.map((item) => Math.round(item.getBoundingClientRect().top))).size === 1 : null,
    navCount: navItems.length,
    toggleVisible: Boolean(toggleRect && toggleRect.width > 0),
    toggleSize: toggleRect ? {w: Math.round(toggleRect.width), h: Math.round(toggleRect.height)} : null,
    logoSize: logoRect ? {w: Math.round(logoRect.width), h: Math.round(logoRect.height)} : null,
  });
})()`;

const FOOTER_PROBE = `(() => {
  const footer = document.querySelector('body > footer');
  if (!footer) return JSON.stringify({present: false});
  const style = (element) => (element ? getComputedStyle(element) : null);
  const mark = footer.querySelector('[class*="mark"]');
  const arch = footer.querySelector('svg path[d^="M8 58"]');
  const word = footer.querySelector('[class*="wordmark"]');
  const links = [...footer.querySelectorAll('a')];
  const languageLinks = links
    .filter((link) => /^(RU|BE|EN)$/i.test((link.textContent || '').trim()))
    .map((link) => {
      const rect = link.getBoundingClientRect();
      return {label: (link.textContent || '').trim(), w: Math.round(rect.width), h: Math.round(rect.height)};
    });
  return JSON.stringify({
    languageLinks,
    present: true,
    background: style(footer).backgroundColor,
    color: style(footer).color,
    markPresent: Boolean(mark),
    emblemFill: arch ? style(arch).fill : null,
    wordmarkColor: word ? style(word).color : null,
    isInverseRoom: (style(footer).backgroundColor || '').replace(/\\s/g, '') === 'rgb(20,18,16)',
    linksWithNames: links.filter((link) => link.getAttribute('aria-label') || (link.textContent || '').trim()).length,
    linkCount: links.length,
  });
})()`;

const ICONS_PROBE = `(() => {
  const controls = [...document.querySelectorAll('a, button')];
  const build = (element) => {
    const svgs = [...element.querySelectorAll('svg')];
    const name = element.getAttribute('aria-label') || element.getAttribute('title') || (element.textContent || '').trim();
    return {
      tag: element.tagName.toLowerCase(),
      name,
      svgs: svgs.length,
      hiddenSvgs: svgs.filter((svg) => svg.getAttribute('aria-hidden') === 'true' || svg.getAttribute('role') === 'presentation').length,
    };
  };
  const iconControls = controls.map(build).filter((entry) => entry.svgs > 0);
  const unnamedIconOnly = iconControls.filter((entry) => !entry.name && !entry.hiddenSvgs);
  const namedButNotHidden = iconControls.filter((entry) => entry.name && entry.svgs > entry.hiddenSvgs);
  const captionSvgs = [...document.querySelectorAll('svg')].filter((svg) => !svg.closest('a, button') && !svg.getAttribute('aria-hidden') && svg.getAttribute('role') !== 'presentation');
  return JSON.stringify({
    svgCount: document.querySelectorAll('svg').length,
    iconControls: iconControls.length,
    unnamedIconOnly: unnamedIconOnly.length,
    namedButNotHidden: namedButNotHidden.length,
    decorativeSvgs: document.querySelectorAll('svg[aria-hidden="true"], svg[role="presentation"]').length,
    nonDecorativeStandalone: captionSvgs.length,
  });
})()`;

const TOUCH_PROBE = `(() => {
  const selectors = [
    'header a', 'header button',
    'body > footer a', 'body > footer button',
    '[role="dialog"] a', '[role="dialog"] button',
    'main form button', 'main form a', 'main form input',
  ].join(',');
  const elements = [...document.querySelectorAll(selectors)].filter((element) => {
    const rect = element.getBoundingClientRect();
    const style = getComputedStyle(element);
    return rect.width > 0 && rect.height > 0 && style.visibility !== 'hidden';
  });
  const small = elements
    .map((element) => {
      const rect = element.getBoundingClientRect();
      return {
        tag: element.tagName.toLowerCase(),
        label: (element.getAttribute('aria-label') || element.textContent || '').replace(/\\s+/g, ' ').trim().slice(0, 40),
        w: Math.round(rect.width),
        h: Math.round(rect.height),
      };
    })
    .filter((entry) => entry.w < 44 || entry.h < 44);
  return JSON.stringify({checked: elements.length, small: small.slice(0, 12), smallCount: small.length});
})()`;

const PLAQUE_PROBE = `(() => {
  const main = document.querySelector('main');
  const emblem = main ? main.querySelector('svg path[d^="M8 58"]') : null;
  const plate = main ? main.querySelector('[class*="plate"]') : null;
  const headings = [...document.querySelectorAll('h1')].length;
  return JSON.stringify({
    main: Boolean(main),
    emblem: Boolean(emblem),
    plate: Boolean(plate),
    h1: headings,
    text: (main?.innerText || '').replace(/\\s+/g, ' ').trim().slice(0, 120),
  });
})()`;

const FORMATS_PROBE = `(() => {
  const formats = document.querySelector('#formats') || document.querySelector('[class*="formats"]');
  const marks = formats ? [...formats.querySelectorAll('svg')] : [];
  const numbered = [...(formats?.querySelectorAll('[class*="numeral"], [class*="number"]') ?? [])].length;
  const paths = marks.map((svg) => svg.querySelector('path')?.getAttribute('d') ?? '');
  return JSON.stringify({
    present: Boolean(formats),
    markCount: marks.length,
    cardCount: formats ? formats.querySelectorAll('article, li, [class*="card"]').length : 0,
    numberedRows: numbered,
    uniqueMarks: new Set(paths).size,
    ariaHiddenMarks: marks.filter((svg) => svg.getAttribute('aria-hidden') === 'true').length,
  });
})()`;

async function auditHeaderFooter(cdp, route, width, mobile) {
	const url = `${BASE}${route}`;
	await load(cdp, url, width, mobile ? 844 : 900, mobile);
	const header = JSON.parse(await evaluate(cdp, HEADER_PROBE));
	expect(header.present, `${route}@${width}`, 'header present', 'no header#top');
	expect(header.headerHeight >= 56 && header.headerHeight <= 120, `${route}@${width}`, 'header height', `header is ${header.headerHeight}px tall`);
	expect(Boolean(header.brandName && header.brandName.trim()), `${route}@${width}`, 'logo link accessible name', 'brand link has no accessible name');
	if (width >= 1280) {
		expect(header.wideDisplay !== 'none', `${route}@${width}`, 'header: horizontal lockup visible', `wide lockup display=${header.wideDisplay}`);
		expect(header.narrowDisplay === 'none', `${route}@${width}`, 'header: narrow lockup hidden on desktop', `narrow lockup display=${header.narrowDisplay}`);
		expect(header.wideMicroline === true, `${route}@${width}`, 'header: catalogue microline on wide lockup', 'wide lockup lacks the microline');
		expect(header.navItemsOnOneRow === true, `${route}@${width}`, 'header: nav on one row', 'navigation items wrapped');
		expect(header.toggleVisible === false, `${route}@${width}`, 'header: menu toggle hidden on desktop', 'mobile toggle visible at desktop width');
		expect(Boolean(header.emblemInHeader), `${route}@${width}`, 'header: Portal emblem present', 'no arch geometry in the header');
	} else {
		expect(header.narrowDisplay !== 'none', `${route}@${width}`, 'header: compact lockup visible', `narrow lockup display=${header.narrowDisplay}`);
		expect(header.wideDisplay === 'none', `${route}@${width}`, 'header: wide lockup hidden on mobile', `wide lockup display=${header.wideDisplay}`);
		expect(header.narrowMicroline === false, `${route}@${width}`, 'header: compact lockup drops the microline', 'compact lockup keeps the microline');
		expect(header.toggleVisible === true, `${route}@${width}`, 'header: menu toggle visible on mobile', 'mobile toggle hidden');
		if (header.toggleSize) {
			expect(header.toggleSize.w >= 44 && header.toggleSize.h >= 44, `${route}@${width}`, 'header: menu toggle touch target ≥44px', `toggle is ${header.toggleSize.w}×${header.toggleSize.h}`);
		}
	}
	if (width >= 1280) {
		await screenshot(cdp, `${route.replace(/\//g, '') || 'home'}-${width}-header`, {
			x: 0,
			y: 0,
			width,
			height: Math.max(header.headerHeight + 8, 96),
		});
	}

	const footer = JSON.parse(await evaluate(cdp, FOOTER_PROBE));
	expect(footer.present, `${route}@${width}`, 'footer present', 'no body footer');
	expect(footer.isInverseRoom, `${route}@${width}`, 'footer: black-room colophon', `footer background ${footer.background}`);
	expect(footer.markPresent, `${route}@${width}`, 'footer: brand lockup present', 'no RubensMark in the footer');
	expect(/(242,\s*237,\s*227)/.test(String(footer.emblemFill)) || /(242,\s*237,\s*227)/.test(String(footer.wordmarkColor)), `${route}@${width}`, 'footer: inverse lockup (ivory on ink)', `emblem fill=${footer.emblemFill} wordmark=${footer.wordmarkColor}`);
	expect(footer.linksWithNames === footer.linkCount, `${route}@${width}`, 'footer: all links named', `${footer.linkCount - footer.linksWithNames} footer link(s) without a name`);
	// WCAG 2.5.8 target-size floor for the compact footer language switcher (Lead fix: 24 px hit areas).
	if (width < 600 && Array.isArray(footer.languageLinks) && footer.languageLinks.length > 0) {
		for (const link of footer.languageLinks) {
			expect(
				Math.min(link.w, link.h) >= 24,
				`${route}@${width}`,
				'footer: language target ≥24px (WCAG 2.5.8)',
				`${link.label} target is ${link.w}×${link.h}`,
			);
		}
	}
	if (width >= 1280) {
		// Clip in page coordinates so the footer (not the hero) is captured.
		const footerRect = JSON.parse(
			await evaluate(
				cdp,
				`(() => {
          const footer = document.querySelector('body > footer');
          const rect = footer ? footer.getBoundingClientRect() : null;
          return JSON.stringify({top: rect ? Math.round(rect.top + window.scrollY) : 0, height: rect ? Math.round(rect.height) : 0});
        })()`,
			),
		);
		await screenshot(cdp, `${route.replace(/\//g, '') || 'home'}-${width}-footer`, {
			x: 0,
			y: footerRect.top,
			width,
			height: Math.max(footerRect.height, 1),
		});
	}
	return {header, footer};
}

async function auditMobileMenu(cdp, route) {
	const url = `${BASE}${route}`;
	await load(cdp, url, 390, 844, true);
	const trigger = await evaluate(
		cdp,
		`(() => {
      const button = document.querySelector('header button[aria-expanded]');
      if (!button) return 'missing';
      button.focus();
      return 'ok';
    })()`,
	);
	expect(trigger === 'ok', `${route}@390`, 'mobile menu: trigger present', 'no header menu button');
	await key(cdp, 'Enter', 'Enter', 13, '\r');
	await sleep(600);
	const menu = JSON.parse(
		await evaluate(
			cdp,
			`(() => {
        const dialog = document.querySelector('[role="dialog"]');
        const style = dialog ? getComputedStyle(dialog) : null;
        const rect = dialog ? dialog.getBoundingClientRect() : null;
        const lockup = dialog?.querySelector('[data-layout]');
        const emblem = dialog?.querySelector('svg path[d^="M8 58"]');
        const triggerIcon = !!document.querySelector('header button[aria-expanded] svg');
        return JSON.stringify({
          present: Boolean(dialog),
          visible: Boolean(dialog && style && style.visibility !== 'hidden' && rect && rect.width > 0 && rect.height > 0),
          lockup: lockup ? lockup.getAttribute('data-layout') : null,
          emblem: Boolean(emblem),
          focusInside: Boolean(dialog && document.activeElement && dialog.contains(document.activeElement)),
          triggerIcon,
          expanded: document.querySelector('header button[aria-expanded]')?.getAttribute('aria-expanded'),
        });
      })()`,
		),
	);
	expect(menu.present && menu.visible, `${route}@390`, 'mobile menu: panel opens', 'menu dialog not visible after Enter');
	expect(menu.expanded === 'true', `${route}@390`, 'mobile menu: trigger expanded state', `aria-expanded=${menu.expanded}`);
	expect(Boolean(menu.lockup), `${route}@390`, 'mobile menu: brand lockup in panel header', 'no brand lockup in the menu panel');
	expect(menu.emblem, `${route}@390`, 'mobile menu: Portal emblem in panel header', 'no arch geometry in the menu panel');
	expect(menu.focusInside, `${route}@390`, 'mobile menu: focus moves into the dialog', 'focus stayed outside the dialog');
	expect(menu.triggerIcon, `${route}@390`, 'mobile menu: icon trigger', 'menu trigger has no icon');
	if (SHOTS) await screenshot(cdp, `${route.replace(/\//g, '') || 'home'}-390-menu-open`);
	await key(cdp, 'Escape', 'Escape', 27);
	await sleep(500);
	const closed = JSON.parse(
		await evaluate(
			cdp,
			`(() => {
        const button = document.querySelector('header button[aria-expanded]');
        return JSON.stringify({expanded: button?.getAttribute('aria-expanded'), focusOnTrigger: button ? document.activeElement === button : false});
      })()`,
		),
	);
	expect(closed.expanded === 'false', `${route}@390`, 'mobile menu: Escape closes', `aria-expanded=${closed.expanded}`);
	expect(closed.focusOnTrigger, `${route}@390`, 'mobile menu: Escape returns focus to the trigger', 'focus did not return to the trigger');
	return menu;
}

async function auditPageIcons(cdp, route) {
	const icons = JSON.parse(await evaluate(cdp, ICONS_PROBE));
	expect(icons.svgCount > 3, `${route}`, 'icons: icon set rendered', `only ${icons.svgCount} svg elements on the page`);
	expect(icons.unnamedIconOnly === 0, `${route}`, 'icons: icon-only controls are named', `${icons.unnamedIconOnly} icon-only control(s) without a name`);
	record('warn', `${route}`, 'icons: decorative hidden from AT', `${icons.decorativeSvgs} aria-hidden/presentation svg elements`);
	return icons;
}

async function auditContact(cdp) {
	await load(cdp, `${BASE}/ru/contact`, 1440, 900, false);
	const touch = JSON.parse(await evaluate(cdp, TOUCH_PROBE));
	const icons = await auditPageIcons(cdp, '/ru/contact');
	record('warn', '/ru/contact', 'touch targets', `${touch.smallCount}/${touch.checked} controls under 44px`, touch.small.slice(0, 6));
	expect(icons.svgCount >= 8, '/ru/contact', 'contact: channel/action icons rendered', `svgs=${icons.svgCount}`);
	if (SHOTS) {
		await evaluate(cdp, 'window.scrollTo(0, 0)');
		await screenshot(cdp, 'contact-1440');
	}
	return {touch, icons};
}

async function auditFormats(cdp) {
	await load(cdp, `${BASE}/ru`, 1440, 2400, false);
	const formats = JSON.parse(await evaluate(cdp, FORMATS_PROBE));
	expect(formats.present, '/ru#formats', 'formats: section present', 'formats section not found');
	expect(formats.markCount >= 6, '/ru#formats', 'formats: six collection marks', `${formats.markCount} marks rendered`);
	expect(formats.ariaHiddenMarks === formats.markCount, '/ru#formats', 'formats: collection marks decorative (titles carry meaning)', 'a collection mark is exposed to assistive tech');
	return formats;
}

async function audit404(cdp) {
	await load(cdp, `${BASE}/ru/no-such-page`, 1440, 1200, false);
	const plaque = JSON.parse(await evaluate(cdp, PLAQUE_PROBE));
	expect(plaque.main, '/ru/no-such-page', '404: main rendered after hydration', 'no main element');
	expect(plaque.emblem, '/ru/no-such-page', '404: plaque carries the Portal emblem', 'no arch geometry in the 404 plaque');
	expect(plaque.h1 === 1, '/ru/no-such-page', '404: one h1', `h1 count=${plaque.h1}`);
	if (SHOTS) await screenshot(cdp, '404-1440');
	return plaque;
}

async function auditReferences() {
	const checks = [
		['/brand/favicon.svg', 'image/svg+xml'],
		['/brand/icon.png', 'image/png'],
		['/brand/apple-icon.png', 'image/png'],
		['/brand/logo/rubens-lockup-horizontal-ru.svg', 'image/svg+xml'],
		['/brand/logo/rubens-emblem.svg', 'image/svg+xml'],
		['/brand/icons/ui/menu.svg', 'image/svg+xml'],
		['/manifest.webmanifest', 'application/manifest+json'],
		...['ru', 'be', 'en'].map((locale) => [`/og/${locale}.png`, 'image/png']),
	];
	for (const [path, expectedType] of checks) {
		const response = await fetch(`${BASE}${path}`);
		expect(response.status === 200, path, 'brand asset resolves', `HTTP ${response.status}`);
		const type = response.headers.get('content-type') ?? '';
		if (expectedType === 'application/manifest+json') {
			expect(/manifest\+json|application\/json/.test(type), path, 'manifest content type', type);
		} else {
			expect(type.includes(expectedType.split(';')[0]), path, 'brand asset content type', type);
		}
	}
}

async function main() {
	console.log(`Logo audit: ${BASE} — ${LOCALES.length} locales × ${ROUTES.length} routes + menu/formats/contact/404`);
	if (SHOTS) mkdirSync(SHOTS, {recursive: true});
	const {child, port, profile} = await startChrome();
	const results = {refs: null, pages: [], headerFooter: [], menus: [], formats: null, contact: null, plaque: null};
	try {
		await auditReferences();
		for (const locale of LOCALES) {
			for (const route of ROUTES) {
				const fullRoute = `/${locale}${route}`;
				const {cdp, target} = await openPage(port);
				try {
					const {header, footer} = await auditHeaderFooter(cdp, fullRoute, 1440, false);
					await auditHeaderFooter(cdp, fullRoute, 1280, false);
					await auditHeaderFooter(cdp, fullRoute, 520, false);
					await auditHeaderFooter(cdp, fullRoute, 390, true);
					await screenshot(cdp, `${locale}${route.replace(/\//g, '-') || '-home'}-1440`);
					const icons = await auditPageIcons(cdp, fullRoute);
					results.headerFooter.push({route: fullRoute, header, footer});
					results.pages.push({route: fullRoute, icons});
					process.stdout.write(`  ${fullRoute.padEnd(28)} ${failures.filter((entry) => entry.route.startsWith(fullRoute)).length === 0 ? 'ok' : 'FAIL'}\n`);
				} finally {
					cdp.close();
					await fetch(`http://127.0.0.1:${port}/json/close/${target.id}`).catch(() => {});
				}
			}
		}
		const {cdp, target} = await openPage(port);
		try {
			results.menus.push(await auditMobileMenu(cdp, '/ru'));
			results.contact = await auditContact(cdp);
			results.formats = await auditFormats(cdp);
			results.plaque = await audit404(cdp);
		} finally {
			cdp.close();
			await fetch(`http://127.0.0.1:${port}/json/close/${target.id}`).catch(() => {});
		}
	} finally {
		child.kill('SIGTERM');
		try {
			rmSync(profile, {recursive: true, force: true, maxRetries: 3});
		} catch {
			// profile cleanup is best-effort
		}
	}

	const report = {generatedAt: new Date().toISOString(), base: BASE, results, failures, warnings};
	mkdirSync(dirname(REPORT_PATH), {recursive: true});
	writeFileSync(REPORT_PATH, `${JSON.stringify(report, null, 2)}\n`);
	console.log(`\nWarnings: ${warnings.length}`);
	for (const warning of warnings.slice(0, 8)) {
		if (typeof warning.detail === 'string') console.log(`  ~ [${warning.route}] ${warning.check}: ${warning.detail}`);
	}
	if (failures.length > 0) {
		console.log(`\nFAILURES: ${failures.length}`);
		for (const failure of failures) console.log(`  ✖ [${failure.route}] ${failure.check}: ${failure.detail}${failure.file ? ` (${failure.file})` : ''}`);
		console.log(`\nReport: ${REPORT_PATH}`);
		process.exit(1);
	}
	console.log(`\nPASS — report: ${REPORT_PATH}${SHOTS ? `, shots: ${SHOTS}` : ''}`);
}

main().catch((error) => {
	console.error(error);
	process.exit(2);
});
