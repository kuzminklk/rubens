#!/usr/bin/env node
/* global process, fetch, console */
/**
 * HTTP audit of the routed surface — no dependencies, Node 20+ built-in fetch.
 *
 * Checks every public route in every locale against a running dev or production
 * server: status codes, localized metadata (title, description, canonical,
 * hreflang, Open Graph, Twitter), one h1 per page, JSON-LD validity, security
 * headers, no cookies, no external runtime requests, internal link integrity,
 * the crawl surface (sitemap/robots/manifest/icons/OG images) and the localized
 * 404. Writes a JSON report and exits non-zero when a hard check fails.
 *
 * Usage:
 *   node tests/audit/http-audit.mjs                          # http://127.0.0.1:3110
 *   node tests/audit/http-audit.mjs --base https://rubens.vercel.app
 *   node tests/audit/http-audit.mjs --base http://127.0.0.1:3110 --report docs/qa/report.json
 */
import {mkdirSync, writeFileSync} from 'node:fs';
import {dirname} from 'node:path';

const LOCALES = ['ru', 'be', 'en'];
const DESTINATION_SLUGS = ['turkey', 'egypt', 'poland', 'georgia', 'europe-by-bus', 'belarus'];
const HUB_PATHS = ['/tours', '/destinations', '/excursions', '/about', '/faq', '/contact'];
const PUBLIC_PATHS = [
	'',
	...HUB_PATHS,
	'/privacy',
	...DESTINATION_SLUGS.map((slug) => `/destinations/${slug}`),
];

const args = process.argv.slice(2);
function arg(name, fallback) {
	const index = args.indexOf(name);
	return index >= 0 && args[index + 1] ? args[index + 1] : fallback;
}

const BASE = (arg('--base', process.env.AUDIT_BASE_URL ?? 'http://127.0.0.1:3110') ?? '').replace(
	/\/$/,
	'',
);
const SITE_ORIGIN = arg('--site', process.env.AUDIT_SITE_ORIGIN ?? 'https://rubens.vercel.app');
const REPORT_PATH = arg('--report', '.cache/qa-audit/http-audit.json');
// Accepted launch limitation (docs/specs/i18n-and-seo.md): the localized 404 body
// is client-rendered, so raw HTML has no <h1> even though status/title/noindex are correct.
const ACCEPT_404_CLIENT_RENDER = args.includes('--accept-404-client-render');
// Classical-gallery redesign: artwork plates must be local /art/ files served by the site.
const REQUIRE_ART = args.includes('--require-art');
const NOT_FOUND_TITLE = {
	ru: 'Страница уехала',
	be: 'Старонка паехала',
	en: 'This page has left the itinerary',
};

const findings = [];
const warnings = [];

function record(level, route, check, detail, evidence) {
	const entry = {level, route, check, detail, ...(evidence === undefined ? {} : {evidence})};
	if (level === 'fail') findings.push(entry);
	else if (level === 'warn') warnings.push(entry);
}

function check(condition, route, name, detail, evidence) {
	if (!condition) record('fail', route, name, detail, evidence);
	return condition;
}

function warn(condition, route, name, detail) {
	if (!condition) record('warn', route, name, detail);
	return condition;
}

async function get(path, options = {}) {
	const url = path.startsWith('http') ? path : `${BASE}${path}`;
	const response = await fetch(url, {redirect: 'follow', ...options});
	const body = await response.text();
	return {url, response, body};
}

const stripTags = (html) =>
	html
		.replace(/<script[\s\S]*?<\/script>/gi, ' ')
		.replace(/<style[\s\S]*?<\/style>/gi, ' ')
		.replace(/<[^>]+>/g, ' ')
		.replace(/\s+/g, ' ')
		.trim();

function all(content, pattern) {
	return [...content.matchAll(pattern)];
}

function one(content, pattern) {
	return content.match(pattern)?.[1] ?? null;
}

function meta(content, property) {
	return (
		one(content, new RegExp(`<meta[^>]+(?:property|name)="${property}"[^>]+content="([^"]*)"`, 'i')) ??
		one(content, new RegExp(`<meta[^>]+content="([^"]*)"[^>]+(?:property|name)="${property}"`, 'i'))
	);
}

function attrTags(content, tag, attribute, value) {
	const tags = all(content, new RegExp(`<${tag}\\b[^>]*>`, 'gi')).map((match) => match[0]);
	return tags.filter((entry) =>
		new RegExp(`${attribute}="[^"]*${value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}`, 'i').test(
			entry,
		),
	);
}

function canonicalLinks(content) {
	return all(
		content,
		/<link[^>]+rel="canonical"[^>]+href="([^"]+)"/gi,
	).map((match) => match[1]);
}

function hreflangLinks(content) {
	return all(
		content,
		/<link[^>]+rel="alternate"[^>]+hreflang="([^"]+)"[^>]+href="([^"]+)"/gi,
	).map((match) => ({lang: match[1], href: match[2]}));
}

function jsonLdBlocks(content) {
	return all(content, /<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi).map(
		(match) => match[1],
	);
}

/** URLs the browser would actually fetch while loading the document. */
function imageTags(content) {
	return all(content, /<img\b[^>]*>/gi).map((match) => match[0]);
}

function tagAttribute(tag, name) {
	return tag.match(new RegExp(`${name}="([^"]*)"`, 'i'))?.[1] ?? null;
}

/** Pages that must show at least one painting plate in the classical redesign. */
function requiresPlate(path) {
	return path === '' || path === '/about' || path.startsWith('/destinations/');
}

function requiresCredit(path) {
	return path === '/about' || path.startsWith('/destinations/');
}

function auditPlates(body, route, path) {
	const plates = imageTags(body).filter((tag) => /\/art\//.test(`${tagAttribute(tag, 'src') ?? ''} ${tagAttribute(tag, 'srcset') ?? ''}`));
	if (requiresPlate(path)) {
		check(plates.length > 0, route, 'plates: painting visible', 'no /art/ plate on this page');
	}
	for (const tag of plates) {
		check(Boolean(tagAttribute(tag, 'width') && tagAttribute(tag, 'height')), route, 'plates: width/height attributes', 'plate without width/height (CLS risk)', tag.slice(0, 160));
		check(tagAttribute(tag, 'alt') !== null, route, 'plates: alt attribute', 'plate without an alt attribute', tag.slice(0, 160));
		check(
			Boolean(tagAttribute(tag, 'alt')?.trim()) || /<figcaption\b/i.test(body),
			route,
			'plates: text alternative',
			'plate has empty alt and no figure caption in the same document',
			tag.slice(0, 160),
		);
		check(Boolean(tagAttribute(tag, 'loading')), route, 'plates: loading strategy', 'plate without loading attribute', tag.slice(0, 160));
		check(Boolean(tagAttribute(tag, 'srcset') && tagAttribute(tag, 'sizes')), route, 'plates: responsive srcset/sizes', 'plate without srcset/sizes', tag.slice(0, 160));
	}
	const captionMarkup = all(body, /<(?:figcaption\b[^>]*|\w+[^>]*class="[^"]*(?:caption|credit)[^"]*")/gi);
	if (requiresPlate(path)) {
		check(captionMarkup.length > 0, route, 'plates: caption rendered', 'no caption/credit element on a plate page');
	}
	if (requiresCredit(path)) {
		check(/public domain|wikimedia commons/i.test(body), route, 'plates: credit line rendered', 'no "Public domain"/Wikimedia credit visible');
	}
	return plates.length;
}

function externalResourceTags(content) {
	const resources = [];
	for (const match of content.matchAll(/<script[^>]+src="([^"]+)"/gi)) resources.push(match[1]);
	for (const match of content.matchAll(/<link\b[^>]*>/gi)) {
		const tag = match[0];
		const rel = (tag.match(/rel="([^"]*)"/i)?.[1] ?? '').toLowerCase();
		const href = tag.match(/href="([^"]+)"/i)?.[1];
		if (!href) continue;
		// Only resource-loading relations count; metadata relations (canonical,
		// alternate, author, license, me, …) do not trigger a request.
		if (/stylesheet|preload|prefetch|modulepreload|prerender|icon|manifest|preconnect|dns-prefetch/.test(rel)) {
			resources.push(href);
		}
	}
	for (const match of content.matchAll(/<(?:img|iframe|video|source)[^>]+src="([^"]+)"/gi)) {
		resources.push(match[1]);
	}
	return resources;
}

async function auditRoute(locale, path, response, body) {
	const route = `/${locale}${path}`;
	const expectedCanonical = `${SITE_ORIGIN}/${locale}${path}`;
	const checkRoute = (name, condition, detail, evidence) =>
		check(condition, route, name, detail, evidence);

	checkRoute('status', response.status === 200, `expected 200, got ${response.status}`, route);
	if (response.status !== 200) return null;

	const headers = response.headers;
	checkRoute(
		'security: content-type-options',
		headers.get('x-content-type-options') === 'nosniff',
		'missing X-Content-Type-Options: nosniff',
	);
	checkRoute(
		'security: frame-options',
		headers.get('x-frame-options') === 'DENY',
		'missing X-Frame-Options: DENY',
	);
	checkRoute(
		'security: referrer-policy',
		Boolean(headers.get('referrer-policy')),
		'missing Referrer-Policy',
	);
	checkRoute('privacy: no cookies', headers.get('set-cookie') === null, 'response sets a cookie');
	checkRoute('page: html lang', new RegExp(`<html[^>]+lang="${locale}"`).test(body), 'html lang mismatch');

	const title = one(body, /<title>([^<]*)<\/title>/i);
	const h1s = all(body, /<h1\b[^>]*>([\s\S]*?)<\/h1>/gi);
	const description = meta(body, 'description');
	const canonical = canonicalLinks(body);
	const alternates = hreflangLinks(body);

	checkRoute('meta: title', Boolean(title && title.trim().length > 5), 'missing or too short <title>', title);
	warn(
		Boolean(title && title.length <= 75),
		route,
		'meta: title length',
		`title is ${title?.length} chars (>75)`,
	);
	checkRoute(
		'meta: description',
		Boolean(description && description.length > 40),
		'missing or too short meta description',
		description,
	);
	warn(
		Boolean(description && description.length <= 180),
		route,
		'meta: description length',
		`description is ${description?.length} chars (>180)`,
	);
	checkRoute('heading: one h1', h1s.length === 1, `found ${h1s.length} h1 elements`);
	if (h1s.length === 1) {
		checkRoute('heading: h1 text', stripTags(h1s[0][1]).length > 2, 'empty h1');
	}
	checkRoute('canonical', canonical.length === 1 && canonical[0] === expectedCanonical, 'canonical mismatch', {
		expected: expectedCanonical,
		actual: canonical,
	});
	const hreflangMap = Object.fromEntries(alternates.map((item) => [item.lang, item.href]));
	for (const language of LOCALES) {
		checkRoute(
			`hreflang: ${language}`,
			hreflangMap[language] === `${SITE_ORIGIN}/${language}${path}`,
			`hreflang ${language} mismatch`,
			hreflangMap[language],
		);
	}

	const ogTitle = meta(body, 'og:title');
	const ogDescription = meta(body, 'og:description');
	const ogImage = meta(body, 'og:image');
	const ogLocale = meta(body, 'og:locale');
	const ogType = meta(body, 'og:type');
	const ogUrl = meta(body, 'og:url');
	checkRoute('og: title', Boolean(ogTitle), 'missing og:title');
	checkRoute('og: description', Boolean(ogDescription), 'missing og:description');
	checkRoute('og: image', Boolean(ogImage && ogImage.endsWith(`/og/${locale}.png`)), 'missing/incorrect og:image', ogImage);
	checkRoute('og: locale', ogLocale === locale, 'og:locale mismatch', ogLocale);
	checkRoute('og: type', ogType === 'website', 'og:type mismatch', ogType);
	checkRoute('og: url', ogUrl === expectedCanonical, 'og:url mismatch', ogUrl);
	checkRoute(
		'twitter: card',
		meta(body, 'twitter:card') === 'summary_large_image',
		'missing/incorrect twitter:card',
	);
	checkRoute('viewport', Boolean(meta(body, 'viewport')), 'missing viewport meta');
	checkRoute(
		'icon',
		attrTags(body, 'link', 'rel', 'icon').length > 0,
		'missing icon link',
	);

	const ld = jsonLdBlocks(body);
	for (const [index, block] of ld.entries()) {
		try {
			const parsed = JSON.parse(block);
			const types = [parsed['@type']].flat().filter(Boolean);
			if (path === '' || path === '/contact') {
				checkRoute(
					'json-ld: TravelAgency',
					types.includes('TravelAgency'),
					`${path || 'home'} JSON-LD not TravelAgency`,
					types,
				);
			}
			checkRoute(
				'json-ld: no fake rating',
				!JSON.stringify(parsed).includes('aggregateRating'),
				'aggregateRating present in structured data',
			);
		} catch (error) {
			checkRoute('json-ld: parses', false, `block ${index} does not parse: ${error.message}`);
		}
	}
	if (path === '' || path === '/contact') {
		checkRoute('json-ld: present', ld.length > 0, 'no JSON-LD block on home/contact');
	}

	if (REQUIRE_ART) {
		auditPlates(body, route, path);
	}

	const external = externalResourceTags(body).filter((url) => /^https?:\/\//i.test(url));
	checkRoute('performance: no external runtime requests', external.length === 0, 'external requests', external);

	if (title && description) {
		return {route, locale, path, title: title.trim(), description: description.trim(), h1: stripTags(h1s[0]?.[1] ?? ''), ldCount: ld.length};
	}
	return null;
}

async function auditLocalImages(pages) {
	const urls = new Set();
	for (const {body} of pages) {
		for (const match of body.matchAll(/<(?:img|source)\b[^>]*\bsrc="([^"]+)"/gi)) urls.add(match[1]);
		for (const match of body.matchAll(/\bsrcset="([^"]+)"/gi)) {
			for (const candidate of match[1].split(',')) {
				const url = candidate.trim().split(/\s+/)[0];
				if (url) urls.add(url);
			}
		}
		for (const match of body.matchAll(/<link[^>]+rel="preload"[^>]+as="image"[^>]+href="([^"]+)"/gi)) {
			urls.add(match[1]);
		}
	}
	// Also catch plates referenced from same-origin stylesheets (CSS background/url()).
	const stylesheets = new Set();
	for (const {body} of pages) {
		for (const match of body.matchAll(/<link[^>]+rel="stylesheet"[^>]+href="([^"]+)"/gi)) {
			if (match[1].startsWith('/')) stylesheets.add(match[1]);
		}
	}
	for (const stylesheet of stylesheets) {
		const {body, response} = await get(stylesheet);
		if (response.status !== 200) continue;
		for (const match of body.matchAll(/url\(\s*['"]?(\/art\/[^'")\s]+)['"]?\s*\)/gi)) urls.add(match[1]);
	}

	const local = [...urls].filter((url) => url.startsWith('/'));
	for (const path of local.sort()) {
		const asset = await get(path);
		check(asset.response.status === 200, path, 'image asset status', `image returns ${asset.response.status}`);
		const type = asset.response.headers.get('content-type') ?? '';
		check(/^image\//.test(type), path, 'image asset content-type', `got ${type}`);
	}
	const art = local.filter((url) => url.startsWith('/art/'));
	if (REQUIRE_ART) {
		check(art.length > 0, '/art/', 'artwork assets present', 'no /art/ plates referenced by any page', art);
	} else if (art.length === 0) {
		record('warn', '/art/', 'artwork assets present', 'no /art/ plates referenced by any page');
	}
	return {checked: local.length, artwork: art.length};
}

async function auditInternalLinks(pages) {
	const links = new Set();
	for (const {body} of pages) {
		for (const match of body.matchAll(/href="(\/[^"#?]*)/g)) {
			if (match[1].startsWith('/_next/') || match[1].startsWith('/api/')) continue;
			links.add(match[1]);
		}
	}
	for (const link of [...links].sort()) {
		const {response} = await get(link);
		check(
			response.status === 200,
			link,
			'internal link',
			`internal link returns ${response.status}`,
			link,
		);
	}
	return {checked: links.size};
}

async function auditCrawlSurface() {
	const sitemap = await get('/sitemap.xml');
	check(sitemap.response.status === 200, '/sitemap.xml', 'sitemap status', `got ${sitemap.response.status}`);
	const locs = all(sitemap.body, /<loc>([^<]+)<\/loc>/g).map((match) => match[1]);
	const expected = LOCALES.flatMap((locale) => PUBLIC_PATHS.map((path) => `${SITE_ORIGIN}/${locale}${path}`));
	check(
		locs.length === expected.length && expected.every((url) => locs.includes(url)),
		'/sitemap.xml',
		'sitemap URL set',
		`sitemap has ${locs.length} URLs, expected ${expected.length}`,
	);
	check(
		all(sitemap.body, /<xhtml:link[^>]+hreflang=/g).length >= expected.length,
		'/sitemap.xml',
		'sitemap alternates',
		'missing xhtml hreflang alternate entries',
	);

	const robots = await get('/robots.txt');
	check(robots.response.status === 200, '/robots.txt', 'robots status', `got ${robots.response.status}`);
	check(
		/Sitemap:\s*https?:\/\/\S+\/sitemap\.xml/i.test(robots.body),
		'/robots.txt',
		'robots sitemap directive',
		'missing Sitemap directive',
	);

	const manifest = await get('/manifest.webmanifest');
	check(manifest.response.status === 200, '/manifest.webmanifest', 'manifest status', `got ${manifest.response.status}`);
	try {
		const parsed = JSON.parse(manifest.body);
		check(parsed.name === 'Rubens — the art of travel', '/manifest.webmanifest', 'manifest name', parsed.name);
		check(parsed.start_url === '/ru', '/manifest.webmanifest', 'manifest start_url', parsed.start_url);
		check(parsed.lang === 'ru', '/manifest.webmanifest', 'manifest lang', parsed.lang);
		for (const icon of parsed.icons ?? []) {
			const asset = await get(icon.src);
			check(
				asset.response.status === 200,
				'/manifest.webmanifest',
				`manifest icon ${icon.src}`,
				`icon ${icon.src} returns ${asset.response.status}`,
			);
		}
	} catch (error) {
		check(false, '/manifest.webmanifest', 'manifest parses', error.message);
	}

	const assets = [
		['/brand/favicon.svg', 'image/svg+xml'],
		['/brand/icon.png', 'image/png'],
		['/brand/apple-icon.png', 'image/png'],
		...LOCALES.map((locale) => [`/og/${locale}.png`, 'image/png']),
	];
	for (const [path, contentType] of assets) {
		const asset = await get(path);
		check(asset.response.status === 200, path, 'asset status', `got ${asset.response.status}`);
		const actualType = asset.response.headers.get('content-type') ?? '';
		check(actualType.includes(contentType), path, 'asset content-type', `got ${actualType}`);
		if (contentType === 'image/png') {
			check(asset.body.length > 0, path, 'asset non-empty', 'empty file');
		}
	}
	return {sitemapUrls: locs.length};
}

async function auditNotFound() {
	for (const locale of LOCALES) {
		for (const path of ['/no-such-page', '/destinations/atlantis']) {
			const {response, body} = await get(`/${locale}${path}`);
			const route = `/${locale}${path}`;
			check(response.status === 404, route, '404 status', `expected 404, got ${response.status}`);
			check(
				body.includes(NOT_FOUND_TITLE[locale]),
				route,
				'404 localized copy',
				`missing localized 404 title «${NOT_FOUND_TITLE[locale]}»`,
			);
			if (REQUIRE_ART && !/public domain|wikimedia commons|\/art\//i.test(body)) {
				warn(false, route, 'plates: 404 credit (client-rendered)', 'no plate credit found in the client payload; verify visually');
			}
			const h1 = one(body, /<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
			if (ACCEPT_404_CLIENT_RENDER && !h1) {
				warn(false, route, '404 h1 (accepted)', '404 body is client-rendered; see i18n-and-seo spec');
			} else {
				check(Boolean(h1), route, '404 h1', '404 page has no h1');
			}
		}
	}
}

async function main() {
	console.log(`HTTP audit: ${BASE} (canonical origin ${SITE_ORIGIN})`);
	const pages = [];
	const summaries = [];
	for (const locale of LOCALES) {
		for (const path of PUBLIC_PATHS) {
			const route = `/${locale}${path}`;
			process.stdout.write(`  GET ${route} … `);
			const {body, response} = await get(route);
			if (response.status === 200) pages.push({route, body});
			const summary = await auditRoute(locale, path, response, body);
			if (summary) summaries.push(summary);
			const routeFails = findings.filter((finding) => finding.route === route).length;
			const routeWarns = warnings.filter((finding) => finding.route === route).length;
			console.log(
				response.status === 200
					? `${response.status}${routeFails ? ` fail:${routeFails}` : ''}${routeWarns ? ` warn:${routeWarns}` : ''}`
					: `${response.status} FAIL`,
			);
		}
	}

	console.log('  internal links …');
	const linkStats = await auditInternalLinks(pages);
	console.log('  image assets …');
	const imageStats = await auditLocalImages(pages);
	console.log(`  crawl surface …`);
	const crawlStats = await auditCrawlSurface();
	console.log('  404 pages …');
	await auditNotFound();

	const report = {
		generatedAt: new Date().toISOString(),
		base: BASE,
		siteOrigin: SITE_ORIGIN,
		routes: summaries.length,
		links: linkStats,
		images: imageStats,
		crawl: crawlStats,
		failures: findings,
		warnings,
	};
	mkdirSync(dirname(REPORT_PATH), {recursive: true});
	writeFileSync(REPORT_PATH, `${JSON.stringify(report, null, 2)}\n`);

	console.log(`\nRoutes audited: ${summaries.length}/${LOCALES.length * PUBLIC_PATHS.length}`);
	console.log(`Internal links: ${linkStats.checked} checked`);
	console.log(`Image assets: ${imageStats.checked} checked (${imageStats.artwork} artwork plates)`);
	console.log(`Image assets: ${imageStats.checked} checked (${imageStats.artwork} artwork plates)`);
	console.log(`Sitemap URLs: ${crawlStats.sitemapUrls}`);
	console.log(`Warnings: ${warnings.length}`);
	for (const warning of warnings.slice(0, 20)) {
		console.log(`  ~ [${warning.route}] ${warning.check}: ${warning.detail}`);
	}
	if (findings.length > 0) {
		console.log(`\nFAILURES: ${findings.length}`);
		for (const finding of findings) {
			console.log(`  ✖ [${finding.route}] ${finding.check}: ${finding.detail}`);
		}
		console.log(`\nReport: ${REPORT_PATH}`);
		process.exit(1);
	}
	console.log(`\nPASS — report: ${REPORT_PATH}`);
}

main().catch((error) => {
	console.error(error);
	process.exit(2);
});
