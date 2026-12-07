import {getTranslations} from 'next-intl/server';
import type {Locale} from '@/i18n/routing';
import {JsonLd} from '@/components/ui';
import {site} from '@/lib/site';

type HomeJsonLdProps = {
	locale: Locale;
};

/**
 * `TravelAgency` structured data for the home page.
 *
 * Only verified facts from `src/lib/site.ts` are emitted (no ratings, prices
 * or offers). The address is emitted as plain text to keep a single source of
 * truth for the postal address per locale.
 */
export default async function HomeJsonLd({locale}: HomeJsonLdProps) {
	const common = await getTranslations('common');

	const legalName = locale === 'be' ? site.legalNameBe : site.legalName;
	const address =
		locale === 'be' ? site.addressBe : locale === 'en' ? site.address : site.addressRu;

	const data = {
		'@context': 'https://schema.org',
		'@type': 'TravelAgency',
		'@id': `${site.url}/#agency`,
		name: common('brand'),
		alternateName: site.name,
		legalName,
		url: site.url,
		logo: `${site.url}/brand/icon.png`,
		image: `${site.url}/og/${locale}.png`,
		telephone: [site.phone, site.phoneCity, site.phoneExtra],
		email: site.email,
		foundingDate: site.registered,
		address,
		sameAs: [site.instagram, site.vk],
	};

	return <JsonLd data={data} />;
}
