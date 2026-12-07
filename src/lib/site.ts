/**
 * Site-wide constants that are language-independent.
 * Verified business data lives in docs/content/business-data.md.
 */
const vercelHost = process.env.VERCEL_PROJECT_PRODUCTION_URL ?? process.env.VERCEL_URL;

export const site = {
	name: 'Rubens',
	nameRu: 'Рубенс',
	nameBe: 'Рубенс',
	legalName: 'ООО «Рубенс»',
	legalNameBe: 'ТАА «Рубенс»',
	unp: '591407841',
	registered: '2012',
	url:
		process.env.NEXT_PUBLIC_SITE_URL ??
		(vercelHost ? `https://${vercelHost}` : 'https://rubens-eight.vercel.app'),
	email: 'rubens.2012@mail.ru',
	phone: '+375336544440',
	phoneDisplay: '+375 33 654-44-40',
	phoneCity: '+375151244440',
	phoneExtra: '+375336174440',
	phoneCityDisplay: '+375 1512 4-44-40',
	phoneExtraDisplay: '+375 33 617-44-40',
	instagram: 'https://www.instagram.com/rubens_tour_by/',
	instagramHandle: '@rubens_tour_by',
	vk: 'https://vk.ru/rubens_tour',
	city: 'Volkovysk',
	cityRu: 'Волковыск',
	cityBe: 'Ваўкавыск',
	address: 'Zholudeva St. 5, shopping centre «Passage», 231900 Volkovysk, Belarus',
	addressRu: 'ул. Жолудева, 5, ТЦ «Пассаж», 231900, Волковыск, Беларусь',
	addressBe: 'вул. Жолудзева, 5, ГЦ «Пасаж», 231900, Ваўкавыск, Беларусь',
	mapUrl: 'https://yandex.ru/maps/org/rubens/225563376947/',
	coordinates: {lat: 53.1561, lon: 24.4514, label: 'Volkovysk'},
	creditBrand: 'Digital Belarus',
	creditBrandUrl: 'https://digital-belarus.vercel.app/',
	creditAuthor: 'Daniel Kuzmin',
	creditAuthorUrl: 'https://kuzminklk.vercel.app/about',
} as const;

/** Main navigation keys map to message keys under `nav.*`. */
export const mainNav = [
	{key: 'tours', href: '/tours'},
	{key: 'destinations', href: '/destinations'},
	{key: 'excursions', href: '/excursions'},
	{key: 'about', href: '/about'},
	{key: 'faq', href: '/faq'},
	{key: 'contact', href: '/contact'},
] as const;

export const contactHref = '/contact';

export const sectionIds = {
	manifesto: 'manifesto',
	formats: 'formats',
	destinations: 'destinations',
	why: 'why',
	process: 'process',
	local: 'local',
	faq: 'faq',
	contact: 'contact',
} as const;
