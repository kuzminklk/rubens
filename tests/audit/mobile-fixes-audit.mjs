#!/usr/bin/env node
/* global process, fetch, console, WebSocket */
/**
 * Mobile-fix verification audit (commit 32403f1) — no dependencies, CDP.
 *
 * Verifies the client-reported mobile fixes on a built site:
 * 1. header at true 390/360: one visible wordmark, phone + menu/close actions are
 *    40×40 visual circles with ≥44 px hit areas, glyphs optically sized and centred;
 *    desktop 1440/1280/768 header unchanged (82 px, wide lockup, nav one row);
 * 2. mobile menu: no repeated lockup/header/wordmark in the panel, first focusable
 *    is the first nav link, Enter opens, Tab stays contained, scroll locked,
 *    Escape closes and returns focus to the trigger;
 * 3. language list: the active row keeps a static ● marker at its right end
 *    (correct locale row), never a floating dot at the top-left;
 * 4. hero CTAs: at ≤480 px the primary action is a full-width filled button whose
 *    label is on one line and links to /contact; the secondary catalogue link
 *    links to /destinations; both ≥44 px tall, no clipping, no overflow; from
 *    768 px up the CANTO circle returns with the label inside the ring.
 *
 * Writes JSON + optional screenshots, exits non-zero on failures.
 *
 * Usage: node tests/audit/mobile-fixes-audit.mjs --base https://rubens-eight.vercel.app [--shots .cache/mobile-fixes]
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
const BASE = (arg('--base', 'http://127.0.0.1:3216') ?? '').replace(/\/$/, '');
const REPORT_PATH = arg('--report', '.cache/qa-audit/mobile-fixes-audit.json');
const SHOTS = args.includes('--shots') ? arg('--shots', '.cache/mobile-fixes') : null;
const LOCALES = ['ru', 'be', 'en'];
const PRIMARY_LABELS = {
	ru: 'Подобрать путешествие',
	be: 'Падабраць падарожжа',
	en: 'Find my journey',
};
const failures = [];
const warnings = [];
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function expect(condition, route, check, detail) {
	if (!condition) failures.push({route, check, detail});
	return condition;
}
function warn(route, check, detail) {
	warnings.push({route, check, detail});
}

async function startChrome() {
	const profile = join(tmpdir(), `rubens-mobile-audit-${process.pid}`);
	rmSync(profile, {recursive: true, force: true});
	const child = spawn(
		CHROME,
		[
			'--headless=new',
			'--no-sandbox',
			'--disable-gpu',
			'--hide-scrollbars',
			'--disable-dev-shm-usage',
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
			// starting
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
				for (const listener of this.events.get(message.method) ?? [])
					listener(message.params);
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
			// closed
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
			setTimeout(resolve, 1100);
		});
	});
	await cdp.send('Page.navigate', {url});
	await loaded;
	await cdp.send('Page.bringToFront').catch(() => {});
	await cdp.send('Emulation.setFocusEmulationEnabled', {enabled: true}).catch(() => {});
}

async function evaluate(cdp, expression) {
	const result = await cdp.send('Runtime.evaluate', {
		expression,
		returnByValue: true,
		awaitPromise: true,
	});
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
	await cdp.send('Input.dispatchKeyEvent', {
		type: 'keyUp',
		key: keyName,
		code,
		windowsVirtualKeyCode: keyCode,
		nativeVirtualKeyCode: keyCode,
	});
}

async function screenshot(cdp, name, clip) {
	if (!SHOTS) return;
	const shot = await cdp.send('Page.captureScreenshot', {
		format: 'png',
		...(clip ? {captureBeyondViewport: true, clip: {...clip, scale: 1}} : {}),
	});
	writeFileSync(join(SHOTS, `${name}.png`), Buffer.from(shot.data, 'base64'));
}

const HEADER_PROBE = `(() => {
  const header = document.querySelector('header#top');
  const phone = header?.querySelector('a[href^="tel:"]');
  const toggle = header?.querySelector('button[aria-expanded]');
  const phoneSvg = phone?.querySelector('svg');
  const toggleSvg = toggle?.querySelector('svg');
  const box = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return {w: Math.round(r.width), h: Math.round(r.height), cx: +(r.x + r.width / 2).toFixed(1), cy: +(r.y + r.height / 2).toFixed(1)}; };
  const painted = (svg) => {
    if (!svg) return null;
    let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
    for (const path of svg.querySelectorAll('path')) {
      const r = path.getBoundingClientRect();
      minX = Math.min(minX, r.left); minY = Math.min(minY, r.top);
      maxX = Math.max(maxX, r.right); maxY = Math.max(maxY, r.bottom);
    }
    if (!Number.isFinite(minX)) return null;
    return {w: +(maxX - minX).toFixed(2), h: +(maxY - minY).toFixed(2), cx: +((minX + maxX) / 2).toFixed(2), cy: +((minY + maxY) / 2).toFixed(2)};
  };
  const hit = (el, delta) => {
    if (!el) return null;
    const r = el.getBoundingClientRect();
    const cx = r.x + r.width / 2, cy = r.y + r.height / 2;
    const at = (dx, dy) => { const e = document.elementFromPoint(cx + dx, cy + dy); return Boolean(e && (e === el || el.contains(e))); };
    return {right: at(delta, 0), left: at(-delta, 0), bottom: at(0, delta), top: at(0, -delta)};
  };
  const wordmarkVisible = [...header.querySelectorAll('[class*="wordmark"]')].filter((el) => {
    const r = el.getBoundingClientRect();
    return r.width > 0 && r.height > 0 && getComputedStyle(el).visibility !== 'hidden';
  }).length;
  const cs = toggle ? getComputedStyle(toggle) : null;
  const after = toggle ? getComputedStyle(toggle, '::after') : null;
  const nav = header?.querySelector('nav');
  const navItems = nav ? [...nav.querySelectorAll('li')] : [];
  return JSON.stringify({
    headerHeight: header ? Math.round(header.getBoundingClientRect().height) : 0,
    wordmarkVisible,
    phone: box(phone),
    phoneSvg: box(phoneSvg),
    phoneGlyph: painted(phoneSvg),
    phoneHit: hit(phone, 21),
    toggle: box(toggle),
    toggleSvg: box(toggleSvg),
    toggleGlyph: painted(toggleSvg),
    toggleHit: hit(toggle, 21),
    toggleBorder: cs ? cs.borderTopWidth : null,
    toggleHitBox: after ? {inset: after.inset, width: after.width, height: after.height} : null,
    wideVisible: (() => { const el = header?.querySelector('[class*="brandWide"]'); return el ? getComputedStyle(el).display !== 'none' : null; })(),
    narrowVisible: (() => { const el = header?.querySelector('[class*="brandNarrow"]'); return el ? getComputedStyle(el).display !== 'none' : null; })(),
    navOnOneRow: navItems.length > 0 ? new Set(navItems.map((li) => Math.round(li.getBoundingClientRect().top))).size === 1 : null,
  });
})()`;

const MENU_PROBE = `(() => {
  const dialog = document.querySelector('[role="dialog"]');
  const text = dialog ? dialog.innerText : '';
  const focusables = dialog ? [...dialog.querySelectorAll('a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])')].filter((el) => el.getBoundingClientRect().width > 0) : [];
  const langNav = dialog ? [...dialog.querySelectorAll('nav')].find((nav) => [...nav.querySelectorAll('a')].length === 3) : null;
  const langRows = langNav ? [...langNav.querySelectorAll('a')].map((a) => {
    const style = getComputedStyle(a, '::after');
    return {text: (a.textContent || '').trim(), active: a.getAttribute('data-active') === 'true', current: a.getAttribute('aria-current'), dot: style.content, dotPosition: style.position, dotMargin: style.marginInlineStart};
  }) : [];
  const brandNodes = dialog ? [...dialog.querySelectorAll('*')].filter((el) => {
    if (el.children.length > 0) return false;
    const value = (el.textContent || '').trim();
    return value === 'Рубенс' || value === 'РУБЕНС' || value === 'Rubens' || value === 'RUBENS';
  }).length : 0;
  return JSON.stringify({
    present: Boolean(dialog),
    headers: dialog ? dialog.querySelectorAll('header').length : 0,
    lockups: dialog ? dialog.querySelectorAll('[data-layout]').length : 0,
    brandMarks: brandNodes,
    focusInside: Boolean(dialog && dialog.contains(document.activeElement)),
    firstFocusableText: focusables[0] ? (focusables[0].textContent || '').trim().replace(/\\s+/g, ' ').slice(0, 30) : null,
    activeIsFirst: Boolean(focusables[0] && document.activeElement === focusables[0]),
    bodyOverflow: document.body.style.overflow,
    htmlOverflow: getComputedStyle(document.documentElement).overflow,
    languageRows: langRows,
  });
})()`;

const CTA_PROBE = `(() => {
  const hero = document.querySelector('h1')?.closest('section');
  const primary = hero?.querySelector('a[href$="/contact"]');
  const secondary = hero?.querySelector('a[href$="/destinations"]');
  const label = primary?.querySelector('span');
  const rect = (el) => { if (!el) return null; const r = el.getBoundingClientRect(); return {w: Math.round(r.width), h: Math.round(r.height), x: Math.round(r.x), y: Math.round(r.y), left: Math.round(r.left), right: Math.round(r.right)}; };
  const style = (el) => (el ? getComputedStyle(el) : null);
  const ls = style(label);
  return JSON.stringify({
    overflow: document.documentElement.scrollWidth - document.documentElement.clientWidth,
    primary: rect(primary),
    secondary: rect(secondary),
    primaryHref: primary ? new URL(primary.href).pathname : null,
    secondaryHref: secondary ? new URL(secondary.href).pathname : null,
    primaryStyle: primary ? {display: style(primary).display, borderRadius: style(primary).borderRadius, background: style(primary).backgroundColor, height: style(primary).height} : null,
    label: rect(label),
    labelText: label ? (label.textContent || '').trim() : null,
    labelStyle: ls ? {whiteSpace: ls.whiteSpace, lineHeight: ls.lineHeight} : null,
    labelOverflow: label ? {scrollWidth: label.scrollWidth, clientWidth: label.clientWidth, scrollHeight: label.scrollHeight, clientHeight: label.clientHeight} : null,
  });
})()`;

async function auditHeader(browserPort) {
	for (const route of LOCALES.map((locale) => `/${locale}`)) {
		const {cdp, target} = await openPage(browserPort, `${BASE}${route}`);
		try {
			// Mobile 390 and 360.
			for (const width of [390, 360]) {
				await load(cdp, `${BASE}${route}`, width, width === 390 ? 844 : 780, true);
				const header = JSON.parse(await evaluate(cdp, HEADER_PROBE));
				expect(
					header.wordmarkVisible === 1,
					`${route}@${width}`,
					'header: single visible wordmark',
					`visible wordmarks: ${header.wordmarkVisible}`,
				);
				expect(
					header.phone?.w === 40 && header.phone?.h === 40,
					`${route}@${width}`,
					'header: phone visual circle 40×40',
					JSON.stringify(header.phone),
				);
				expect(
					header.toggle?.w === 40 && header.toggle?.h === 40,
					`${route}@${width}`,
					'header: menu visual circle 40×40',
					JSON.stringify(header.toggle),
				);
				for (const side of ['left', 'right', 'top', 'bottom']) {
					expect(
						header.phoneHit?.[side] === true,
						`${route}@${width}`,
						`header: phone hit area covers ${side} 44px`,
						JSON.stringify(header.phoneHit),
					);
					expect(
						header.toggleHit?.[side] === true,
						`${route}@${width}`,
						`header: menu hit area covers ${side} 44px`,
						`hit=${JSON.stringify(header.toggleHit)} hitBox=${JSON.stringify(header.toggleHitBox)} border=${header.toggleBorder}`,
					);
				}
				if (header.phoneGlyph && header.phone) {
					const dx = Math.abs(header.phoneGlyph.cx - header.phone.cx);
					const dy = Math.abs(header.phoneGlyph.cy - header.phone.cy);
					expect(
						dx <= 0.6 && dy <= 0.6,
						`${route}@${width}`,
						'header: phone glyph centred',
						`dx=${dx.toFixed(2)} dy=${dy.toFixed(2)}`,
					);
					expect(
						header.phoneGlyph.w >= 14 && header.phoneGlyph.w <= 22,
						`${route}@${width}`,
						'header: phone glyph ~17 px',
						`painted glyph ${header.phoneGlyph.w}×${header.phoneGlyph.h}, svg content ${header.phoneSvg?.w}px`,
					);
				}
				if (header.toggleGlyph && header.toggle) {
					const dx = Math.abs(header.toggleGlyph.cx - header.toggle.cx);
					const dy = Math.abs(header.toggleGlyph.cy - header.toggle.cy);
					expect(
						dx <= 0.6 && dy <= 0.6,
						`${route}@${width}`,
						'header: menu glyph centred',
						`dx=${dx.toFixed(2)} dy=${dy.toFixed(2)}`,
					);
					expect(
						header.toggleSvg?.w === 18 && header.toggleSvg?.h === 18,
						`${route}@${width}`,
						'header: menu glyph 18 px box',
						JSON.stringify(header.toggleSvg),
					);
				}
				if (SHOTS && width === 390) {
					await screenshot(cdp, `${route.slice(1)}-header-closed-390`, {
						x: 0,
						y: 0,
						width: 390,
						height: header.headerHeight,
					});
				}
			}
			// Desktop 1440/1280/768 unchanged shape.
			for (const width of [1440, 1280, 768]) {
				await load(cdp, `${BASE}${route}`, width, 900, false);
				const header = JSON.parse(await evaluate(cdp, HEADER_PROBE));
				expect(
					header.headerHeight >= 70 && header.headerHeight <= 95,
					`${route}@${width}`,
					'header: 82 px single row',
					`height ${header.headerHeight}`,
				);
				expect(
					header.wordmarkVisible === 1,
					`${route}@${width}`,
					'header: single visible wordmark',
					`visible: ${header.wordmarkVisible}`,
				);
				if (width >= 1280) {
					expect(
						header.wideVisible === true,
						`${route}@${width}`,
						'header: wide lockup visible',
						'wide lockup hidden',
					);
					expect(
						header.navOnOneRow === true,
						`${route}@${width}`,
						'header: nav on one row',
						'nav wrapped',
					);
				}
			}
		} finally {
			cdp.close();
			await fetch(`http://127.0.0.1:${browserPort}/json/close/${target.id}`).catch(() => {});
		}
	}
}

async function auditMenuAndLanguage(browserPort) {
	for (const locale of LOCALES) {
		const route = `/${locale}`;
		const {cdp, target} = await openPage(browserPort, `${BASE}${route}`);
		try {
			await load(cdp, `${BASE}${route}`, 390, 844, true);
			await evaluate(cdp, `document.querySelector('header button[aria-expanded]')?.focus()`);
			await key(cdp, 'Enter', 'Enter', 13, '\r');
			await sleep(650);
			const menu = JSON.parse(await evaluate(cdp, MENU_PROBE));
			expect(menu.present, `${route}@390`, 'menu: dialog present', 'no dialog');
			expect(
				menu.headers === 0,
				`${route}@390`,
				'menu: no repeated <header> in the panel',
				`headers=${menu.headers}`,
			);
			expect(
				menu.lockups === 0,
				`${route}@390`,
				'menu: no repeated lockup in the panel',
				`lockups=${menu.lockups}`,
			);
			expect(
				menu.brandMarks === 0,
				`${route}@390`,
				'menu: no repeated wordmark in the panel',
				`brand marks=${menu.brandMarks}`,
			);
			expect(
				menu.focusInside,
				`${route}@390`,
				'menu: focus moves inside the dialog',
				'focus outside',
			);
			expect(
				menu.activeIsFirst,
				`${route}@390`,
				'menu: first focusable is the first nav link',
				`first="${menu.firstFocusableText}"`,
			);
			expect(
				menu.bodyOverflow === 'hidden',
				`${route}@390`,
				'menu: scroll lock',
				`body overflow=${menu.bodyOverflow}`,
			);
			const activeRows = menu.languageRows.filter((row) => row.active);
			expect(
				activeRows.length === 1,
				`${route}@390`,
				'menu language: exactly one active row',
				JSON.stringify(menu.languageRows),
			);
			const expectedRow = {ru: 'Русский', be: 'Беларуская', en: 'English'}[locale];
			expect(
				activeRows[0]?.text === expectedRow,
				`${route}@390`,
				'menu language: active row matches locale',
				`${activeRows[0]?.text} != ${expectedRow}`,
			);
			for (const row of menu.languageRows) {
				if (row.active) {
					expect(
						row.dot === '"●"',
						`${route}@390`,
						'menu language: active static dot',
						`dot content=${row.dot}`,
					);
					expect(
						row.dotPosition === 'static',
						`${route}@390`,
						'menu language: dot is static, not floating',
						`position=${row.dotPosition}`,
					);
					const margin = Number.parseFloat(String(row.dotMargin));
					expect(
						Number.isFinite(margin) && margin >= 8,
						`${route}@390`,
						'menu language: dot right-aligned',
						`margin-inline-start=${row.dotMargin}`,
					);
				} else {
					expect(
						row.dot === 'none',
						`${route}@390`,
						'menu language: inactive rows have no dot',
						`${row.text} dot=${row.dot}`,
					);
				}
			}
			if (SHOTS) {
				await screenshot(cdp, `${locale}-menu-open-390`);
				await evaluate(cdp, `document.querySelector('[role="dialog"]').scrollTop = 99999`);
				await sleep(450);
				await screenshot(cdp, `${locale}-menu-language-390`);
			}
			// Tab containment (40 presses).
			let contained = true;
			for (let step = 0; step < 40; step += 1) {
				await key(cdp, 'Tab', 'Tab', 9);
				await sleep(25);
				const inside = await evaluate(
					cdp,
					`document.querySelector('[role="dialog"]')?.contains(document.activeElement) === true`,
				);
				if (!inside) contained = false;
			}
			expect(
				contained,
				`${route}@390`,
				'menu: Tab stays contained in the dialog',
				'focus escaped the dialog',
			);
			await key(cdp, 'Escape', 'Escape', 27);
			await sleep(500);
			const closed = JSON.parse(
				await evaluate(
					cdp,
					`(() => { const button = document.querySelector('header button[aria-expanded]'); return JSON.stringify({expanded: button?.getAttribute('aria-expanded'), focusOnTrigger: button === document.activeElement}); })()`,
				),
			);
			expect(
				closed.expanded === 'false',
				`${route}@390`,
				'menu: Escape closes',
				`aria-expanded=${closed.expanded}`,
			);
			expect(
				closed.focusOnTrigger,
				`${route}@390`,
				'menu: Escape returns focus to the trigger',
				'focus not on trigger',
			);
		} finally {
			cdp.close();
			await fetch(`http://127.0.0.1:${browserPort}/json/close/${target.id}`).catch(() => {});
		}
	}
}

async function auditCtas(browserPort) {
	for (const locale of LOCALES) {
		const route = `/${locale}`;
		const {cdp, target} = await openPage(browserPort, `${BASE}${route}`);
		try {
			for (const [width, height, mobile] of [
				[390, 844, true],
				[360, 780, true],
				[768, 1000, false],
				[1024, 1000, false],
				[1440, 1000, false],
			]) {
				await load(cdp, `${BASE}${route}`, width, height, mobile);
				const cta = JSON.parse(await evaluate(cdp, CTA_PROBE));
				expect(
					cta.overflow === 0,
					`${route}@${width}`,
					'hero: no horizontal overflow',
					`overflow ${cta.overflow}`,
				);
				expect(
					cta.primaryHref === `/${locale}/contact` || cta.primaryHref === '/contact',
					`${route}@${width}`,
					'hero: primary links to /contact',
					String(cta.primaryHref),
				);
				expect(
					cta.secondaryHref === `/${locale}/destinations` ||
						cta.secondaryHref === '/destinations',
					`${route}@${width}`,
					'hero: secondary links to /destinations',
					String(cta.secondaryHref),
				);
				if (width <= 480) {
					expect(
						cta.primary?.h === 48,
						`${route}@${width}`,
						'hero: primary filled button 48 px',
						JSON.stringify(cta.primary),
					);
					expect(
						cta.primary?.w === width - 48 ||
							Math.abs((cta.primary?.w ?? 0) - (width - 48)) <= 2,
						`${route}@${width}`,
						'hero: primary full-width button',
						`${cta.primary?.w} vs ${width - 48}`,
					);
					expect(
						Number.parseFloat(cta.primaryStyle?.borderRadius ?? '1') < 2,
						`${route}@${width}`,
						'hero: primary is not a circle',
						`radius ${cta.primaryStyle?.borderRadius}`,
					);
					expect(
						cta.secondary?.h === 44,
						`${route}@${width}`,
						'hero: secondary 44 px tall',
						JSON.stringify(cta.secondary),
					);
					expect(
						cta.labelText === PRIMARY_LABELS[locale],
						`${route}@${width}`,
						'hero: localized primary label',
						`${cta.labelText}`,
					);
					expect(
						cta.labelStyle?.whiteSpace === 'nowrap',
						`${route}@${width}`,
						'hero: label on one line',
						`white-space=${cta.labelStyle?.whiteSpace}`,
					);
					expect(
						cta.labelOverflow?.scrollWidth === cta.labelOverflow?.clientWidth,
						`${route}@${width}`,
						'hero: label not clipped',
						JSON.stringify(cta.labelOverflow),
					);
				} else if (width >= 768) {
					expect(
						cta.primary?.w === 128 && cta.primary?.h === 128,
						`${route}@${width}`,
						'hero: CANTO circle returns at 128 px',
						JSON.stringify(cta.primary),
					);
					expect(
						cta.primaryStyle?.borderRadius === '50%',
						`${route}@${width}`,
						'hero: circle shape',
						`radius ${cta.primaryStyle?.borderRadius}`,
					);
					const inside =
						cta.label &&
						cta.primary &&
						cta.label.left >= cta.primary.left + 8 &&
						cta.label.right <= cta.primary.right - 8 &&
						cta.label.y >= cta.primary.y + 8 &&
						cta.label.y + cta.label.h <= cta.primary.y + cta.primary.h - 8;
					expect(
						inside,
						`${route}@${width}`,
						'hero: circle label inside the ring (with padding)',
						JSON.stringify({label: cta.label, circle: cta.primary}),
					);
				}
				if (SHOTS && width === 390) {
					const heroRect = await evaluate(
						cdp,
						`(() => { const a = document.querySelector('main a[href$="/contact"]'); const r = a.getBoundingClientRect(); return JSON.stringify({y: Math.max(0, Math.round(r.top + window.scrollY - 40)), h: 260}); })()`,
					);
					const clip = JSON.parse(heroRect);
					await screenshot(cdp, `${locale}-hero-cta-390`, {
						x: 0,
						y: clip.y,
						width: 390,
						height: clip.h,
					});
				}
				if (SHOTS && width === 768) {
					const heroRect = await evaluate(
						cdp,
						`(() => { const a = document.querySelector('main a[href$="/contact"]'); const r = a.getBoundingClientRect(); return JSON.stringify({y: Math.max(0, Math.round(r.top + window.scrollY - 40)), h: 280}); })()`,
					);
					const clip = JSON.parse(heroRect);
					await screenshot(cdp, `${locale}-hero-cta-768`, {
						x: 0,
						y: clip.y,
						width: 768,
						height: clip.h,
					});
				}
			}
		} finally {
			cdp.close();
			await fetch(`http://127.0.0.1:${browserPort}/json/close/${target.id}`).catch(() => {});
		}
	}
}

async function main() {
	console.log(`Mobile-fixes audit: ${BASE}`);
	if (SHOTS) mkdirSync(SHOTS, {recursive: true});
	const {child, port, profile} = await startChrome();
	try {
		await auditHeader(port);
		await auditMenuAndLanguage(port);
		await auditCtas(port);
	} finally {
		child.kill('SIGTERM');
		try {
			rmSync(profile, {recursive: true, force: true, maxRetries: 3});
		} catch {
			// profile cleanup is best-effort
		}
	}
	const report = {generatedAt: new Date().toISOString(), base: BASE, failures, warnings};
	mkdirSync(dirname(REPORT_PATH), {recursive: true});
	writeFileSync(REPORT_PATH, `${JSON.stringify(report, null, 2)}\n`);
	if (failures.length > 0) {
		console.log(`\nFAILURES: ${failures.length}`);
		for (const failure of failures)
			console.log(`  ✖ [${failure.route}] ${failure.check}: ${failure.detail}`);
		console.log(`\nReport: ${REPORT_PATH}`);
		process.exit(1);
	}
	console.log(`\nPASS — report: ${REPORT_PATH}${SHOTS ? `, shots: ${SHOTS}` : ''}`);
}

main().catch((error) => {
	console.error(error);
	process.exit(2);
});
