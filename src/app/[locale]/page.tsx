import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import type {Locale} from '@/i18n/routing';
import {pageMetadata} from '@/lib/seo';
import {CtaBand} from '@/components/ui';
import Hero from '@/components/sections/home/Hero';
import HomeJsonLd from '@/components/sections/home/HomeJsonLd';
import Ticker from '@/components/sections/home/Ticker';
import Manifesto from '@/components/sections/home/Manifesto';
import Formats from '@/components/sections/home/Formats';
import DestinationsPreview from '@/components/sections/home/DestinationsPreview';
import Why from '@/components/sections/home/Why';
import Process from '@/components/sections/home/Process';
import Local from '@/components/sections/home/Local';
import FaqTeaser from '@/components/sections/home/FaqTeaser';

type HomePageProps = {
	params: Promise<{locale: string}>;
};

export async function generateMetadata({params}: HomePageProps): Promise<Metadata> {
	const {locale} = await params;
	const t = await getTranslations({locale: locale as Locale, namespace: 'meta'});

	return pageMetadata({
		locale: locale as Locale,
		title: t('title'),
		description: t('description'),
		imageAlt: t('ogAlt'),
	});
}

/**
 * Home page — the editorial landing: hero, ticker, manifesto, formats,
 * destinations, trust, process, local teaser, FAQ teaser and the closing
 * call-to-action band.
 */
export default async function HomePage({params}: HomePageProps) {
	const {locale} = await params;
	setRequestLocale(locale as Locale);

	return (
		<>
			<HomeJsonLd locale={locale as Locale} />
			<Hero />
			<Ticker />
			<Manifesto />
			<Formats />
			<DestinationsPreview />
			<Why />
			<Process />
			<Local />
			<FaqTeaser />
			<CtaBand />
		</>
	);
}
