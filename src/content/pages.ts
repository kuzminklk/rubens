/**
 * Language-independent route and content slugs.
 * Page copy lives in the message catalogues; this file keeps routing stable
 * across ru/be/en and is the single source for static params and the sitemap.
 */

export const DESTINATION_SLUGS = [
	'turkey',
	'egypt',
	'poland',
	'georgia',
	'europe-by-bus',
	'belarus',
] as const;

export type DestinationSlug = (typeof DESTINATION_SLUGS)[number];

export const HUB_PATHS = ['/tours', '/destinations', '/excursions', '/about', '/faq', '/contact'] as const;

export type HubPath = (typeof HUB_PATHS)[number];

export const FORMAT_IDS = ['beach', 'bus', 'excursion', 'shopping', 'sanatorium', 'individual'] as const;

export type FormatId = (typeof FORMAT_IDS)[number];

export const EXCURSION_IDS = [
	'volkovysk',
	'krasnoselsk',
	'grodno',
	'mir-nesvizh',
	'belovezha',
	'augustow',
] as const;

export type ExcursionId = (typeof EXCURSION_IDS)[number];

/** Where each destination card links and which illustration it uses. */
export const DESTINATIONS = [
	{slug: 'turkey', art: 'sun', format: 'beach'},
	{slug: 'egypt', art: 'pyramid', format: 'excursion'},
	{slug: 'poland', art: 'suitcase', format: 'shopping'},
	{slug: 'georgia', art: 'mountains', format: 'individual'},
	{slug: 'europe-by-bus', art: 'bus', format: 'bus'},
	{slug: 'belarus', art: 'postcard', format: 'excursion'},
] as const satisfies ReadonlyArray<{slug: DestinationSlug; art: string; format: FormatId}>;

export const EXCURSIONS = [
	{id: 'volkovysk', art: 'compass'},
	{id: 'krasnoselsk', art: 'mountains'},
	{id: 'grodno', art: 'postcard'},
	{id: 'mir-nesvizh', art: 'castle'},
	{id: 'belovezha', art: 'deer'},
	{id: 'augustow', art: 'bird'},
] as const satisfies ReadonlyArray<{id: ExcursionId; art: string}>;

export function isDestinationSlug(value: string): value is DestinationSlug {
	return (DESTINATION_SLUGS as readonly string[]).includes(value);
}

export function isExcursionId(value: string): value is ExcursionId {
	return (EXCURSION_IDS as readonly string[]).includes(value);
}
