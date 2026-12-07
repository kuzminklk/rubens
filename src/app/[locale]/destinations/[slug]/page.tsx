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
import {ART, type ArtId} from '@/content/art';
import {pageMetadata} from '@/lib/seo';
import {Plate} from '@/components/brand';
import {ArrowIcon, CtaBand, PageHero} from '@/components/ui';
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

const DESTINATION_ART: Record<DestinationSlug, ArtId> = {
	turkey: 'turkey',
	egypt: 'egypt',
	poland: 'poland',
	georgia: 'georgia',
	'europe-by-bus': 'europe',
	belarus: 'belarus',
};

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
	const index = DESTINATION_SLUGS.indexOf(slug);
	const destination = DESTINATIONS.find((item) => item.slug === slug);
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
				numeral={String(index + 1)}
				breadcrumbs={[
					{label: nav('destinations'), href: '/destinations'},
					{label: copy.title},
				]}
				eyebrow={copy.tagline}
				title={copy.title}
				lead={copy.intro}
				aside={facts}
			/>

			<div className={`container ${styles.plateWrap}`}>
				<Plate
					art={ART[DESTINATION_ART[slug]]}
					ratio="16 / 9"
					priority
					credit
					sizes="(min-width: 80rem) 72rem, (min-width: 48rem) 90vw, 100vw"
				/>
			</div>

			<section className={`section ${styles.bodySection}`}>
				<div className={`container ${styles.layout}`}>
					<div className={styles.prose}>
						<p className={styles.paragraph}>{copy.body1}</p>
						<p className={styles.paragraph}>{copy.body2}</p>
						<p className={styles.callout}>{copy.note}</p>
					</div>

					<aside className={styles.sidebar}>
						<p className="label label--rule">{destinations('label')}</p>
						<ul className={styles.highlights} role="list">
							{copy.highlights.map((highlight, highlightIndex) => (
								<li key={highlight} className={styles.highlight}>
									<span className={styles.highlightIndex} aria-hidden="true">
										{String(highlightIndex + 1).padStart(2, '0')}
									</span>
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
							<Link href="/contact" className="btn btn--solid">
								{destinations('requestCta')}
							</Link>
							<Link href="/destinations" className="link-arrow">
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
