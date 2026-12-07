import type {Metadata} from 'next';
import {notFound} from 'next/navigation';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import type {Locale} from '@/i18n/routing';
import {Link} from '@/i18n/navigation';
import {
	DESTINATIONS,
	DESTINATION_SLUGS,
	isDestinationSlug,
	type DestinationSlug,
} from '@/content/pages';
import {pageMetadata} from '@/lib/seo';
import {ArrowIcon, ArtPlate, CtaBand, PageHero} from '@/components/ui';
import styles from './destination.module.css';

type DestinationPageProps = {params: Promise<{locale: string; slug: string}>};

type DestinationCopy = {
	title: string;
	tagline: string;
	intro: string;
	season: string;
	duration: string;
	bestFor: string;
	highlights: string[];
	body1: string;
	body2: string;
	note: string;
};

type FormatItem = {id: string; title: string; text: string; tag: string};

export function generateStaticParams() {
	return DESTINATION_SLUGS.map((slug) => ({slug}));
}

export async function generateMetadata({
	params,
}: DestinationPageProps): Promise<Metadata> {
	const {locale: requested, slug} = await params;
	if (!isDestinationSlug(slug)) return {};
	const locale = requested as Locale;
	const destinationPages = await getTranslations({
		locale,
		namespace: 'destinationPages',
	});
	const copy = destinationPages.raw(slug) as DestinationCopy;

	return pageMetadata({
		locale,
		path: `/destinations/${slug}`,
		title: copy.title,
		description: copy.intro,
		imageAlt: copy.tagline,
	});
}

export default async function DestinationPage({params}: DestinationPageProps) {
	const {locale: requested, slug} = await params;
	if (!isDestinationSlug(slug)) notFound();

	const locale = requested as Locale;
	setRequestLocale(locale);

	const [t, destinations, destinationsPage, formats, nav] = await Promise.all([
		getTranslations('destinationPages'),
		getTranslations('destinations'),
		getTranslations('destinationsPage'),
		getTranslations('formats'),
		getTranslations('nav'),
	]);

	const copy = t.raw(slug) as DestinationCopy;
	const destination = DESTINATIONS.find((item) => item.slug === (slug as DestinationSlug));
	const art = destination?.art ?? 'postcard';
	const formatItems = formats.raw('items') as FormatItem[];
	const formatTitle = formatItems.find((item) => item.id === destination?.format)?.title;

	const facts = (
		<dl className={styles.facts}>
			<div className={styles.fact}>
				<dt>{destinations('seasonLabel')}</dt>
				<dd>{copy.season}</dd>
			</div>
			<div className={styles.fact}>
				<dt>{destinations('durationLabel')}</dt>
				<dd>{copy.duration}</dd>
			</div>
			<div className={styles.fact}>
				<dt>{destinations('bestForLabel')}</dt>
				<dd>{copy.bestFor}</dd>
			</div>
			{formatTitle ? (
				<div className={styles.fact}>
					<dt>{destinations('formatLabel')}</dt>
					<dd>{formatTitle}</dd>
				</div>
			) : null}
		</dl>
	);

	return (
		<>
			<PageHero
				breadcrumbs={[
					{label: nav('destinations'), href: '/destinations'},
					{label: copy.title},
				]}
				eyebrow={copy.tagline}
				title={copy.title}
				lead={copy.intro}
				aside={facts}
			/>

			<section className={`section ${styles.bodySection}`}>
				<div className={`container ${styles.layout}`}>
					<div className={styles.prose}>
						<p className={styles.paragraph}>{copy.body1}</p>
						<p className={styles.paragraph}>{copy.body2}</p>
						<p className={styles.callout}>{copy.note}</p>
					</div>

					<aside className={styles.sidebar}>
						<div className={styles.artFrame}>
							<ArtPlate name={art} />
						</div>
						<ul className={styles.highlights} role="list">
							{copy.highlights.map((highlight) => (
								<li key={highlight} className={styles.highlight}>
									<span className={styles.bullet} aria-hidden="true" />
									{highlight}
								</li>
							))}
						</ul>
					</aside>
				</div>
			</section>

			<section
				className={`section--tight section ${styles.requestSection}`}
				aria-label={destinations('requestCta')}
			>
				<div className="container">
					<div className={styles.requestPanel}>
						<p className={styles.requestText}>{destinationsPage('heroAside')}</p>
						<div className={styles.requestActions}>
							<Link href="/contact" className="btn btn--primary">
								{destinations('requestCta')}
								<ArrowIcon />
							</Link>
							<Link
								href="/destinations"
								className={`link-arrow ${styles.backLink}`}
							>
								{destinations('backToAll')}
								<ArrowIcon size={12} />
							</Link>
						</div>
					</div>
				</div>
			</section>

			<CtaBand />
		</>
	);
}
