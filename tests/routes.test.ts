/**
 * Routing and content-model invariants: locales, navigation, destination and
 * excursion slugs used by static params, the sitemap and the message catalogue.
 */
import {existsSync} from 'node:fs';
import {join} from 'node:path';
import {describe, expect, it} from 'vitest';
import {locales, defaultLocale, localeNames, routing} from '@/i18n/routing';
import {
	DESTINATIONS,
	DESTINATION_SLUGS,
	EXCURSIONS,
	EXCURSION_IDS,
	FORMAT_IDS,
	HUB_PATHS,
	isDestinationSlug,
	isExcursionId,
} from '@/content/pages';
import {contactHref, mainNav, sectionIds, site} from '@/lib/site';
import {catalogues, LOCALES, requireArray, requireString} from './helpers';

const KEBAB_CASE = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

describe('locale routing', () => {
	it('exposes ru/be/en with ru as the default locale', () => {
		expect([...locales]).toEqual(['ru', 'be', 'en']);
		expect(defaultLocale).toBe('ru');
		expect(routing.localePrefix).toBe('always');
		expect(routing.localeCookie).toBe(false);
		expect(routing.alternateLinks).toBe(true);
	});

	it('has a native and a short label for every locale', () => {
		for (const locale of locales) {
			expect(localeNames[locale].native.length).toBeGreaterThan(3);
			expect(localeNames[locale].short).toMatch(/^[A-Z]{2}$/);
		}
		expect(new Set(locales.map((locale) => localeNames[locale].short)).size).toBe(locales.length);
	});
});

describe('content routes', () => {
	it('keeps hub paths unique, absolute and kebab-cased', () => {
		expect([...HUB_PATHS]).toEqual([
			'/tours',
			'/destinations',
			'/excursions',
			'/about',
			'/faq',
			'/contact',
		]);
		expect(new Set(HUB_PATHS).size).toBe(HUB_PATHS.length);
		for (const path of HUB_PATHS) {
			expect(path).toMatch(/^\/[a-z-]+$/);
		}
	});

	it('maps every main navigation item to an existing hub and message key', () => {
		expect(mainNav.map((item) => item.href)).toEqual([...HUB_PATHS]);
		for (const locale of LOCALES) {
			for (const item of mainNav) {
				expect(requireString(catalogues[locale], `nav.${item.key}`).length).toBeGreaterThan(1);
			}
		}
	});

	it('keeps the primary contact action pointing at the contact page', () => {
		expect(contactHref).toBe('/contact');
		for (const locale of LOCALES) {
			expect(requireString(catalogues[locale], 'pages.contact.title').length).toBeGreaterThan(1);
		}
	});

	it('declares six unique destination slugs with matching cards', () => {
		expect([...DESTINATION_SLUGS]).toHaveLength(6);
		expect(new Set(DESTINATION_SLUGS).size).toBe(DESTINATION_SLUGS.length);
		for (const slug of DESTINATION_SLUGS) expect(slug).toMatch(KEBAB_CASE);

		expect(DESTINATIONS.map((destination) => destination.slug)).toEqual([...DESTINATION_SLUGS]);
		for (const destination of DESTINATIONS) {
			expect(destination.art.length).toBeGreaterThan(1);
			expect(FORMAT_IDS).toContain(destination.format);
		}
		expect(new Set(DESTINATIONS.map((destination) => destination.art)).size).toBe(
			DESTINATIONS.length,
		);
	});

	it('declares six unique excursion ids with matching cards', () => {
		expect([...EXCURSION_IDS]).toHaveLength(6);
		expect(new Set(EXCURSION_IDS).size).toBe(EXCURSION_IDS.length);
		for (const id of EXCURSION_IDS) expect(id).toMatch(KEBAB_CASE);

		expect(EXCURSIONS.map((excursion) => excursion.id)).toEqual([...EXCURSION_IDS]);
		for (const excursion of EXCURSIONS) expect(excursion.art.length).toBeGreaterThan(1);
	});

	it('declares six unique travel formats in the documented order', () => {
		expect([...FORMAT_IDS]).toEqual([
			'beach',
			'bus',
			'excursion',
			'shopping',
			'sanatorium',
			'individual',
		]);
	});

	it('guards unknown destination and excursion ids', () => {
		for (const slug of DESTINATION_SLUGS) expect(isDestinationSlug(slug)).toBe(true);
		for (const id of EXCURSION_IDS) expect(isExcursionId(id)).toBe(true);
		expect(isDestinationSlug('atlantis')).toBe(false);
		expect(isDestinationSlug('')).toBe(false);
		expect(isExcursionId('unknown')).toBe(false);
		expect(isExcursionId('')).toBe(false);
	});

	it('keeps section ids unique and slug-shaped', () => {
		const ids = Object.values(sectionIds);
		expect(new Set(ids).size).toBe(ids.length);
		for (const id of ids) expect(id).toMatch(KEBAB_CASE);
	});

	it('keeps catalogue destination order aligned with static params order', () => {
		for (const locale of LOCALES) {
			expect(Object.keys(catalogues[locale].destinationPages as object)).toEqual([
				...DESTINATION_SLUGS,
			]);
			expect(requireArray(catalogues[locale], 'excursionsPage.items')).toHaveLength(
				EXCURSION_IDS.length,
			);
			expect(requireArray(catalogues[locale], 'formats.items')).toHaveLength(FORMAT_IDS.length);
		}
	});

	it('ships a page file for every public route and the localized 404 fallbacks', () => {
		const files = [
			'src/app/[locale]/page.tsx',
			'src/app/[locale]/not-found.tsx',
			'src/app/[locale]/[...rest]/page.tsx',
			...HUB_PATHS.map((path) => `src/app/[locale]${path}/page.tsx`),
			'src/app/[locale]/privacy/page.tsx',
			'src/app/[locale]/destinations/[slug]/page.tsx',
			'src/app/sitemap.ts',
			'src/app/robots.ts',
			'src/app/manifest.ts',
		];
		for (const file of files) {
			expect(existsSync(join(process.cwd(), file)), `missing ${file}`).toBe(true);
		}
	});

	it('uses the production URL as the absolute site base', () => {
		expect(site.url).toMatch(/^https:\/\/[a-z0-9.-]+$/);
		expect(site.url.endsWith('/')).toBe(false);
	});
});
