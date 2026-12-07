/**
 * Message catalogue invariants: frozen schema, required namespaces, array
 * lengths, ids shared with routing constants, no empty or placeholder copy and
 * parity of ICU placeholders across ru/be/en.
 */
import {describe, expect, it} from 'vitest';
import {DESTINATION_SLUGS, FORMAT_IDS, HUB_PATHS} from '@/content/pages';
import {
	LOCALES,
	MESSAGE_NAMESPACES,
	catalogues,
	flattenStrings,
	getPath,
	icuPlaceholders,
	requireArray,
	requireObject,
	requireString,
	type JsonValue,
} from './helpers';

const EXPECTED_ARRAY_LENGTHS: Record<string, number> = {
	'marquee.items': 10,
	'formats.items': 6,
	'why.items': 6,
	'process.steps': 4,
	'local.places': 3,
	'faqTeaser.items': 3,
	'faq.items': 10,
	'toursPage.included': 4,
	'excursionsPage.howSteps': 4,
	'excursionsPage.items': 6,
	'aboutPage.story': 3,
	'aboutPage.values': 4,
	'aboutPage.team': 2,
	'aboutPage.introParagraphs': 2,
	'contactPage.channels': 4,
	'contactPage.formFormatOptions': 7,
	'privacyPage.sections': 6,
};

const DESTINATION_PAGE_FIELDS = [
	'title',
	'tagline',
	'intro',
	'season',
	'duration',
	'bestFor',
	'body1',
	'body2',
	'note',
] as const;

const HERO_FIELDS = [
	'eyebrow',
	'titleLine1',
	'titleLine2',
	'description',
	'primaryCta',
	'secondaryCta',
	'note',
	'stampText',
	'scroll',
] as const;

const PAGE_NAMESPACES = [
	'home',
	'tours',
	'destinations',
	'excursions',
	'about',
	'faq',
	'contact',
	'privacy',
] as const;

const FORBIDDEN_COPY = /TODO|FIXME|lorem ipsum|placeholder|example\.com|XXX|\{\{[^}]*\}\}/i;

describe.each(LOCALES)('message catalogue — %s', (locale) => {
	const catalogue = catalogues[locale];

	it('exposes exactly the frozen top-level namespaces', () => {
		expect(Object.keys(catalogue).sort()).toEqual([...MESSAGE_NAMESPACES].sort());
	});

	it('has the documented array lengths', () => {
		for (const [path, length] of Object.entries(EXPECTED_ARRAY_LENGTHS)) {
			expect(requireArray(catalogue, path), path).toHaveLength(length);
		}
	});

	it('labels the destination-page metadata rows', () => {
		// Destination detail pages render these labels next to duration/best-for.
		for (const field of ['durationLabel', 'bestForLabel']) {
			const label = requireString(catalogue, `destinations.${field}`);
			expect(label.length, `destinations.${field}`).toBeGreaterThan(1);
			expect(label.length, `destinations.${field}`).toBeLessThan(40);
		}
	});

	it('gives every excursion card a title, description, tag and meta line', () => {
		for (const [index, item] of requireArray(catalogue, 'excursionsPage.items').entries()) {
			for (const field of ['title', 'text', 'tag', 'meta']) {
				expect(
					requireString(item, field).length,
					`excursionsPage.items[${index}].${field}`,
				).toBeGreaterThan(1);
			}
		}
	});

	it('has no empty strings and no placeholder copy', () => {
		for (const {path, value} of flattenStrings(catalogue)) {
			expect(value.trim(), `${locale}:${path}`).not.toBe('');
			expect(value, `${locale}:${path}`).not.toMatch(FORBIDDEN_COPY);
			expect(value, `${locale}:${path}`).toBe(value.trim());
			expect(value, `${locale}:${path}`).not.toMatch(/\s{2,}/);
		}
	});

	it('keeps metadata strings present and meaningful', () => {
		for (const field of ['siteName', 'title', 'description', 'keywords', 'ogAlt']) {
			const value = requireString(catalogue, `meta.${field}`);
			expect(value.length, `meta.${field}`).toBeGreaterThan(5);
		}
	});

	it('describes the hero with all display and CTA fields', () => {
		for (const field of HERO_FIELDS) {
			expect(requireString(catalogue, `hero.${field}`).length, `hero.${field}`).toBeGreaterThan(1);
		}
	});

	it('lists the six travel formats in the routing order with matching ids', () => {
		const items = requireArray(catalogue, 'formats.items');
		expect(items.map((item) => requireString(item, 'id'))).toEqual([...FORMAT_IDS]);
		for (const item of items) {
			expect(requireString(item, 'title').length).toBeGreaterThan(1);
			expect(requireString(item, 'text').length).toBeGreaterThan(20);
			expect(requireString(item, 'tag').length).toBeGreaterThan(1);
		}
	});

	it('has copy for every destination slug, in slug order', () => {
		const pages = requireObject(catalogue, 'destinationPages');
		expect(Object.keys(pages)).toEqual([...DESTINATION_SLUGS]);
		for (const slug of DESTINATION_SLUGS) {
			for (const field of DESTINATION_PAGE_FIELDS) {
				expect(
					requireString(pages, `${slug}.${field}`).length,
					`destinationPages.${slug}.${field}`,
				).toBeGreaterThan(1);
			}
			const highlights = requireArray(pages, `${slug}.highlights`);
			expect(highlights, `${slug}.highlights`).toHaveLength(4);
			for (const [index, highlight] of highlights.entries()) {
				expect(typeof highlight, `${slug}.highlights[${index}]`).toBe('string');
				expect(String(highlight).length).toBeGreaterThan(5);
			}
		}
	});

	it('has exactly one titled page namespace per route', () => {
		const pages = requireObject(catalogue, 'pages');
		expect(Object.keys(pages).sort()).toEqual([...PAGE_NAMESPACES].sort());

		expect(HUB_PATHS.map((path) => path.slice(1)).sort()).toEqual(
			PAGE_NAMESPACES.filter((name) => name !== 'home' && name !== 'privacy').sort(),
		);

		for (const name of PAGE_NAMESPACES) {
			if (name === 'home') {
				expect(requireString(pages, 'home').length).toBeGreaterThan(1);
				continue;
			}
			const page = requireObject(pages, name);
			expect(Object.keys(page).sort(), `pages.${name}`).toEqual(['intro', 'title']);
			expect(requireString(page, 'title').length, `pages.${name}.title`).toBeGreaterThan(1);
			expect(requireString(page, 'intro').length, `pages.${name}.intro`).toBeGreaterThan(30);
		}
	});

	it('numbers process-like lists consistently', () => {
		for (const path of ['why.items', 'process.steps', 'excursionsPage.howSteps', 'aboutPage.values']) {
			const items = requireArray(catalogue, path);
			expect(
				items.map((item) => requireString(item, 'num')),
				path,
			).toEqual(items.map((_, index) => String(index + 1).padStart(2, '0')));
		}
	});

	it('asks ten real FAQ questions with answers', () => {
		for (const item of requireArray(catalogue, 'faq.items')) {
			expect(requireString(item, 'question').trim()).toMatch(/\?$/);
			expect(requireString(item, 'answer').length).toBeGreaterThan(40);
		}
	});

	it('keeps the channels list in the canonical phone/email order', () => {
		const channels = requireArray(catalogue, 'contactPage.channels');
		expect(channels.map((channel) => requireString(channel, 'label'))).toHaveLength(4);
		for (const [index, channel] of channels.entries()) {
			const href = requireString(channel, 'href');
			const value = requireString(channel, 'value');
			if (index < 3) {
				expect(href, `channels[${index}].href`).toMatch(/^tel:\+\d+$/);
				expect(value, `channels[${index}].value`).toMatch(/^\+375 /);
			} else {
				expect(href).toMatch(/^mailto:[^@\s]+@[^@\s]+$/);
				expect(value).toMatch(/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/);
			}
		}
	});

	it('uses a complete, single-source working-hours block', () => {
		expect(requireString(catalogue, 'contactPage.hoursValue')).toContain('10:00–18:00');
		expect(requireString(catalogue, 'contactPage.hoursValue2')).toContain('11:00–15:00');
		expect(requireString(catalogue, 'contactPage.hoursNote')).toContain('14:00–15:00');
	});
});

describe('message catalogues — cross-locale parity', () => {
	const reference = catalogues.ru;

	it('keeps the same nested shape and array lengths in every locale', () => {
		const walk = (value: JsonValue, path: string): void => {
			const mirror = getPath(catalogues.be, path) as JsonValue | undefined;
			const english = getPath(catalogues.en, path) as JsonValue | undefined;
			if (Array.isArray(value)) {
				expect(mirror, `be:${path}`).toHaveLength(value.length);
				expect(english, `en:${path}`).toHaveLength(value.length);
				value.forEach((entry, index) => walk(entry, `${path}[${index}]`));
				return;
			}
			if (value !== null && typeof value === 'object') {
				for (const [key, entry] of Object.entries(value)) {
					walk(entry, path === '' ? key : `${path}.${key}`);
				}
				return;
			}
			expect(mirror, `be:${path}`).toBeDefined();
			expect(english, `en:${path}`).toBeDefined();
			expect(typeof mirror, `be:${path}`).toBe(typeof value);
		};

		walk(reference, '');
	});

	it('preserves ICU placeholders in every locale', () => {
		const referenceStrings = flattenStrings(reference);
		for (const locale of ['be', 'en'] as const) {
			const strings = new Map(flattenStrings(catalogues[locale]).map(({path, value}) => [path, value]));
			for (const {path, value} of referenceStrings) {
				const translation = strings.get(path);
				expect(translation, `${locale}:${path}`).toBeDefined();
				expect(icuPlaceholders(translation ?? ''), `${locale}:${path}`).toEqual(
					icuPlaceholders(value),
				);
			}
		}
	});

	it('keeps language-independent numeric literals identical', () => {
		const leaves = (input: JsonValue, path = '', out: Array<[string, JsonValue]> = []) => {
			if (Array.isArray(input)) {
				input.forEach((entry, index) => leaves(entry, `${path}[${index}]`, out));
			} else if (input !== null && typeof input === 'object') {
				for (const [key, entry] of Object.entries(input)) {
					leaves(entry, path === '' ? key : `${path}.${key}`, out);
				}
			} else if (path !== '') {
				out.push([path, input]);
			}
			return out;
		};

		for (const [path, value] of leaves(reference)) {
			if (typeof value !== 'number' && typeof value !== 'boolean') continue;
			expect(getPath(catalogues.be, path), `be:${path}`).toBe(value);
			expect(getPath(catalogues.en, path), `en:${path}`).toBe(value);
		}
	});
});
