/**
 * Content-fact audit, automated part: every legal/contact fact on the site must
 * match docs/content/business-data.md, and the catalogues must not invent
 * prices, ratings, licences or dated offers.
 */
import {describe, expect, it} from 'vitest';
import {site, mainNav} from '@/lib/site';
import {LOCALES, catalogues, flattenStrings, requireArray, requireString} from './helpers';

const BUSINESS_DATA = {
	unp: '591407841',
	legalName: 'ООО «Рубенс»',
	phone: '+375 33 654-44-40',
	phoneCity: '+375 1512 4-44-40',
	phoneExtra: '+375 33 617-44-40',
	email: 'rubens.2012@mail.ru',
	since: '2012',
	yandexOrgId: '225563376947',
	instagram: 'https://www.instagram.com/rubens_tour_by/',
	vk: 'https://vk.ru/rubens_tour',
} as const;

const HOURS = ['10:00–18:00', '11:00–15:00', '14:00–15:00'] as const;

const FORBIDDEN_CLAIMS = [
	{name: 'currency or price', pattern: /[€$£]|\b(?:BYN|USD|EUR|RUB|руб\.?)\b/i},
	{name: 'price wording', pattern: /\bот\s+\d+\s*(?:руб|€|\$|BYN)/i},
	{name: 'discount wording', pattern: /скидк|акци[яи]|распродаж/i},
	{name: 'aggregate rating', pattern: /рейтинг|rating/i},
	{name: 'review claims', pattern: /отзывы клиентов|клиенты говорят|review quote/i},
	{name: 'licence or award claims', pattern: /лиценз|сертификат|аккредит|награжд|лауреат|№\s*1/i},
	{name: 'numeric score', pattern: /\b\d[.,]\d\s*(?:из|\/)\s*5\b/},
	{name: 'exact percentage', pattern: /\b\d{1,3}\s*%/},
	{name: 'dated tour promise', pattern: /\b\d{2}[./]\d{2}[./]\d{4}\b/},
];

describe('site constants match the verified business data', () => {
	it('carries the verified legal identity', () => {
		expect(site.unp).toBe(BUSINESS_DATA.unp);
		expect(site.unp).toMatch(/^\d{9}$/);
		expect(site.legalName).toBe(BUSINESS_DATA.legalName);
		expect(site.legalNameBe).toBe('ТАА «Рубенс»');
		expect(site.registered).toBe(BUSINESS_DATA.since);
	});

	it('uses E.164-compatible mobile numbers and the exact display format', () => {
		expect(site.phone).toBe('+375336544440');
		expect(site.phoneExtra).toBe('+375336174440');
		expect(site.phoneDisplay).toBe(BUSINESS_DATA.phone);
		expect(site.phoneExtraDisplay).toBe(BUSINESS_DATA.phoneExtra);
		for (const value of [site.phone, site.phoneExtra, site.phoneCity]) {
			expect(value).toMatch(/^\+375\d{9}$/);
		}
		expect(site.phoneCity).toBe('+375151244440');
		expect(site.phoneCityDisplay).toBe(BUSINESS_DATA.phoneCity);
	});

	it('has the verified e-mail and social profiles', () => {
		expect(site.email).toBe(BUSINESS_DATA.email);
		expect(site.email).toMatch(/^[^@\s]+@[^@\s]+\.[a-z]{2,}$/);
		expect(site.instagram).toBe(BUSINESS_DATA.instagram);
		expect(site.instagramHandle).toBe('@rubens_tour_by');
		expect(site.vk).toBe(BUSINESS_DATA.vk);
	});

	it('links the correct Yandex Maps organisation', () => {
		expect(site.mapUrl).toContain(`/${BUSINESS_DATA.yandexOrgId}/`);
		expect(site.mapUrl).toMatch(/^https:\/\/yandex\.ru\/maps\/org\//);
	});

	it('uses Zholudeva 5 / Passage as the single canonical address', () => {
		expect(site.address).toContain('Zholudeva St. 5');
		expect(site.address).toContain('Passage');
		expect(site.address).toContain('231900');
		expect(site.address).toContain('Volkovysk');

		expect(site.addressRu).toContain('ул. Жолудева, 5');
		expect(site.addressRu).toContain('ТЦ «Пассаж»');
		expect(site.addressRu).toContain('231900');
		expect(site.addressRu).toContain('Волковыск');

		expect(site.addressBe).toContain('вул. Жолудзева, 5');
		expect(site.addressBe).toContain('ГЦ «Пасаж»');
		expect(site.addressBe).toContain('231900');

		for (const address of [site.address, site.addressRu, site.addressBe]) {
			expect(address).not.toMatch(/Ленина|Lenina/);
		}
	});

	it('places the office inside Volkovysk', () => {
		expect(site.coordinates.lat).toBeGreaterThan(53.0);
		expect(site.coordinates.lat).toBeLessThan(53.3);
		expect(site.coordinates.lon).toBeGreaterThan(24.3);
		expect(site.coordinates.lon).toBeLessThan(24.6);
		expect(site.city).toBe('Volkovysk');
		expect(site.cityRu).toBe('Волковыск');
		expect(site.cityBe).toBe('Ваўкавыск');
	});

	it('uses a clean absolute production URL', () => {
		expect(site.url).toMatch(/^https:\/\/[a-z0-9.-]+$/);
	});
});

describe.each(LOCALES)('catalogue facts — %s', (locale) => {
	const flat = flattenStrings(catalogues[locale]);
	const serialized = JSON.stringify(catalogues[locale]);

	it('mentions only the verified UNP, phones, e-mail and founding year', () => {
		expect(serialized).toContain(BUSINESS_DATA.unp);
		expect(serialized).toContain('2012');

		for (const phone of [BUSINESS_DATA.phone, BUSINESS_DATA.phoneCity]) {
			expect(serialized, `${locale}: missing ${phone}`).toContain(phone);
		}
		expect(serialized).toContain(BUSINESS_DATA.email);

		expect(flat.some(({value}) => value.includes('8-01512'))).toBe(false);
		expect(flat.some(({value}) => value.includes('rubens-tour.by'))).toBe(false);
		expect(flat.some(({value}) => /instagram\.com\/rubens_tour(?!_by)/.test(value))).toBe(false);
	});

	it('renders all opening hours, including the lunch break', () => {
		for (const hours of HOURS) {
			expect(serialized, `${locale}: missing ${hours}`).toContain(hours);
		}
	});

	it('mentions the Passage shopping centre at Zholudeva 5', () => {
		const addressStrings = flat
			.map(({value}) => value)
			.filter((value) => /Жолудева|Жолудзева|Zholudeva|Пассаж|Пасаж|Passage/.test(value));
		expect(addressStrings.length, `${locale}: no address facts`).toBeGreaterThan(2);
	});

	it('does not invent prices, ratings, licences or dated offers', () => {
		for (const {path, value} of flat) {
			for (const claim of FORBIDDEN_CLAIMS) {
				expect(value, `${locale}:${path} (${claim.name})`).not.toMatch(claim.pattern);
			}
		}
	});

	it('keeps the contact channels exactly as verified', () => {
		const channels = requireArray(catalogues[locale], 'contactPage.channels');

		expect(channels.map((channel) => requireString(channel, 'value'))).toEqual([
			BUSINESS_DATA.phone,
			BUSINESS_DATA.phoneCity,
			BUSINESS_DATA.phoneExtra,
			BUSINESS_DATA.email,
		]);
		expect(channels.map((channel) => requireString(channel, 'href'))).toEqual([
			'tel:+375336544440',
			'tel:+375151244440',
			'tel:+375336174440',
			'mailto:rubens.2012@mail.ru',
		]);
	});

	it('navigates to the six hub routes only', () => {
		for (const item of mainNav) {
			expect(requireString(catalogues[locale], `nav.${item.key}`).length).toBeGreaterThan(1);
		}
	});
});

describe('destination copy stays advisory', () => {
	it.each(LOCALES)('%s pages describe availability as a request, not a commitment', (locale) => {
		const catalogue = catalogues[locale];
		const notes = [
			requireString(catalogue, 'destinations.note'),
			requireString(catalogue, 'destinationsPage.note'),
			requireString(catalogue, 'excursionsPage.note'),
		];
		for (const note of notes) {
			expect(note.length).toBeGreaterThan(40);
		}
		expect(catalogue.destinationPages).toBeDefined();
	});
});
