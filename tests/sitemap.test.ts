/**
 * Crawl-surface invariants: the sitemap must cover exactly the public route
 * set for every locale with localized alternates, and robots/manifest must
 * point at that same surface.
 */
import {describe, expect, it} from 'vitest';
import sitemap from '@/app/sitemap';
import robots from '@/app/robots';
import manifest from '@/app/manifest';
import {DESTINATION_SLUGS, HUB_PATHS} from '@/content/pages';
import {locales} from '@/i18n/routing';
import {languageAlternates} from '@/lib/seo';
import {site} from '@/lib/site';
import {catalogues, readProjectFile, requireObject} from './helpers';

/** Public, indexable paths. Keep in sync with page.tsx files and the sitemap. */
export const EXPECTED_SITE_PATHS = [
	'',
	'/tours',
	'/destinations',
	'/excursions',
	'/about',
	'/faq',
	'/contact',
	'/privacy',
	...DESTINATION_SLUGS.map((slug) => `/destinations/${slug}`),
] as const;

describe('sitemap', () => {
	const entries = sitemap();
	const paths = EXPECTED_SITE_PATHS;

	it('emits every public path for every locale, and nothing else', () => {
		expect(entries).toHaveLength(paths.length * locales.length);

		const expectedUrls = locales.flatMap((locale) => paths.map((path) => `${site.url}/${locale}${path}`));
		expect(entries.map((entry) => entry.url).sort()).toEqual(expectedUrls.sort());
	});

	it('derives the same path set from the message catalogue route names', () => {
		const cataloguePaths = Object.keys(requireObject(catalogues.ru, 'pages'))
			.filter((name) => name !== 'home')
			.map((name) => `/${name}`);

		for (const locale of locales) {
			for (const path of cataloguePaths) {
				expect(entries.some((entry) => entry.url === `${site.url}/${locale}${path}`)).toBe(true);
			}
		}
	});

	it('links localized alternates on every entry', () => {
		for (const entry of entries) {
			const path = entry.url.replace(site.url, '').replace(/^\/(ru|be|en)/, '');
			expect(entry.alternates?.languages, entry.url).toEqual(languageAlternates(path));
		}
	});

	it('assigns sane priorities and frequencies', () => {
		const home = entries.find((entry) => entry.url === `${site.url}/ru`);
		expect(home?.priority).toBe(1);
		expect(home?.changeFrequency).toBe('monthly');
		for (const entry of entries) {
			expect(entry.lastModified).toBeInstanceOf(Date);
			expect(entry.priority).toBeGreaterThan(0);
			expect(entry.priority).toBeLessThanOrEqual(1);
		}
		const privacy = entries.find((entry) => entry.url === `${site.url}/ru/privacy`);
		expect(privacy?.priority).toBe(0.6);
		expect(privacy?.changeFrequency).toBe('yearly');
	});

	it('covers every hub path and every destination page', () => {
		for (const locale of locales) {
			for (const path of HUB_PATHS) {
				expect(entries.some((entry) => entry.url === `${site.url}/${locale}${path}`)).toBe(true);
			}
			for (const slug of DESTINATION_SLUGS) {
				expect(
					entries.some((entry) => entry.url === `${site.url}/${locale}/destinations/${slug}`),
				).toBe(true);
			}
		}
	});
});

describe('robots', () => {
	it('allows crawling and advertises the sitemap', () => {
		const result = robots();
		expect(result.rules).toEqual({userAgent: '*', allow: '/'});
		expect(result.sitemap).toBe(`${site.url}/sitemap.xml`);
		expect(result.host).toBe(site.url);
	});
});

describe('web app manifest', () => {
	it('is installable and points at the Russian entry point', () => {
		const result = manifest();
		expect(result.name).toBe('Rubens — the art of travel');
		expect(result.short_name).toBe('Rubens');
		expect(result.start_url).toBe('/ru');
		expect(result.display).toBe('standalone');
		expect(result.lang).toBe('ru');
		// The manifest paint follows the closed palette of the current design system.
		const tokens = readProjectFile('src/styles/tokens.css');
		const ivory = /--raw-ivory:\s*(#[0-9a-f]{6})/i.exec(tokens)?.[1] ?? '#f2ede3';
		expect(result.theme_color, 'manifest theme colour must use the canvas ivory').toBe(ivory);
		expect(result.background_color, 'manifest background must use the canvas ivory').toBe(ivory);

		const icons = result.icons ?? [];
		expect(icons.length).toBeGreaterThanOrEqual(3);
		for (const icon of icons) {
			expect(icon.src).toMatch(/^\/brand\//);
			expect(icon.sizes).toBeTruthy();
		}
	});
});
