import type {MetadataRoute} from 'next';
import {locales} from '@/i18n/routing';
import {site} from '@/lib/site';
import {DESTINATION_SLUGS, HUB_PATHS} from '@/content/pages';

const paths = ['', ...HUB_PATHS, '/privacy', ...DESTINATION_SLUGS.map((slug) => `/destinations/${slug}`)];

const hubSet = new Set<string>(HUB_PATHS);

export default function sitemap(): MetadataRoute.Sitemap {
	const now = new Date();

	return locales.flatMap((locale) =>
		paths.map((path) => ({
			url: `${site.url}/${locale}${path}`,
			lastModified: now,
			changeFrequency:
				path === '' || hubSet.has(path) ? ('monthly' as const) : ('yearly' as const),
			priority: path === '' ? 1 : hubSet.has(path) ? 0.8 : 0.6,
			alternates: {
				languages: Object.fromEntries(
					locales.map((item) => [item, `${site.url}/${item}${path}`]),
				),
			},
		})),
	);
}
