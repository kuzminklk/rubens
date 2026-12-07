/**
 * SEO helper invariants: absolute URLs, canonical + hreflang alternates,
 * Open Graph and Twitter cards, and per-locale Open Graph images.
 */
import {describe, expect, it} from 'vitest';
import {absoluteUrl, languageAlternates, pageMetadata} from '@/lib/seo';
import {locales} from '@/i18n/routing';
import {site} from '@/lib/site';

describe('absoluteUrl', () => {
	it('builds the bare locale URL for the home page', () => {
		expect(absoluteUrl('ru')).toBe(`${site.url}/ru`);
		expect(absoluteUrl('be')).toBe(`${site.url}/be`);
		expect(absoluteUrl('en')).toBe(`${site.url}/en`);
	});

	it('appends page paths without duplicating slashes', () => {
		expect(absoluteUrl('ru', '/tours')).toBe(`${site.url}/ru/tours`);
		expect(absoluteUrl('en', '/destinations/turkey')).toBe(`${site.url}/en/destinations/turkey`);
		expect(absoluteUrl('be', '/faq')).toBe(`${site.url}/be/faq`);
	});

	it('produces valid absolute HTTPS URLs', () => {
		for (const locale of locales) {
			const url = new URL(absoluteUrl(locale, '/privacy'));
			expect(url.protocol).toBe('https:');
			expect(url.hostname.length).toBeGreaterThan(3);
		}
	});
});

describe('languageAlternates', () => {
	it('returns one self-referencing alternate per locale', () => {
		const alternates = languageAlternates();
		expect(Object.keys(alternates).sort()).toEqual([...locales].sort());
		for (const locale of locales) {
			expect(alternates[locale]).toBe(`${site.url}/${locale}`);
		}
	});

	it('keeps the page path across locales', () => {
		const alternates = languageAlternates('/destinations/poland');
		expect(alternates).toEqual({
			ru: `${site.url}/ru/destinations/poland`,
			be: `${site.url}/be/destinations/poland`,
			en: `${site.url}/en/destinations/poland`,
		});
	});

	it('never emits duplicate targets', () => {
		const values = Object.values(languageAlternates('/about'));
		expect(new Set(values).size).toBe(values.length);
		expect(values).toHaveLength(locales.length);
	});
});

describe('pageMetadata', () => {
	it('fills canonical, hreflang, Open Graph and Twitter tags', () => {
		const metadata = pageMetadata({
			locale: 'be',
			path: '/excursions',
			title: 'Экскурсіі',
			description: 'Апісанне',
			imageAlt: 'Вокладка',
		});

		expect(metadata.alternates?.canonical).toBe(`${site.url}/be/excursions`);
		expect(metadata.alternates?.languages).toEqual(languageAlternates('/excursions'));
		expect(metadata.title).toBe('Экскурсіі');
		expect(metadata.description).toBe('Апісанне');
		expect(metadata.robots).toBeUndefined();

		expect(metadata.openGraph).toMatchObject({
			type: 'website',
			url: `${site.url}/be/excursions`,
			locale: 'be',
			siteName: 'Rubens',
		});

		const images = metadata.openGraph?.images;
		const image = Array.isArray(images) ? images[0] : images;
		expect(image).toMatchObject({
			url: `${site.url}/og/be.png`,
			width: 1200,
			height: 630,
			alt: 'Вокладка',
		});

		expect(metadata.twitter).toMatchObject({
			card: 'summary_large_image',
			title: 'Экскурсіі',
			description: 'Апісанне',
			images: [`${site.url}/og/be.png`],
		});
	});

	it('defaults the canonical to the locale home page', () => {
		const metadata = pageMetadata({locale: 'ru', title: 'Главная', description: 'Описание'});
		expect(metadata.alternates?.canonical).toBe(`${site.url}/ru`);
		expect(metadata.openGraph?.url).toBe(`${site.url}/ru`);
	});

	it('uses a per-locale Open Graph image for every locale', () => {
		for (const locale of locales) {
			const metadata = pageMetadata({locale, title: 'T', description: 'D'});
			expect(JSON.stringify(metadata)).toContain(`${site.url}/og/${locale}.png`);
		}
	});

	it('marks explicit no-index pages as no-index/no-follow', () => {
		const metadata = pageMetadata({
			locale: 'en',
			path: '/thanks',
			title: 'Thanks',
			description: 'Hidden page',
			noIndex: true,
		});
		expect(metadata.robots).toEqual({index: false, follow: false});
	});

	it('uses the configured site URL, not a hardcoded host', () => {
		const metadata = pageMetadata({locale: 'ru', title: 'T', description: 'D'});
		expect(String(metadata.alternates?.canonical).startsWith(site.url)).toBe(true);
	});
});
