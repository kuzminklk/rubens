import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import type {Locale} from '@/i18n/routing';
import {Link} from '@/i18n/navigation';
import {DESTINATIONS, type DestinationSlug} from '@/content/pages';
import {ART, type ArtId} from '@/content/art';
import {pageMetadata} from '@/lib/seo';
import {Plate} from '@/components/brand';
import {ArrowIcon, CtaBand, PageHero, Reveal} from '@/components/ui';
import styles from './destinations.module.css';

type DestinationsPageProps = {params: Promise<{locale: string}>};

type FormatItem = {id: string; title: string; text: string; tag: string};
type DestinationCopy = {title: string; tagline: string; season: string};

const DESTINATION_ART: Record<DestinationSlug, ArtId> = {
	turkey: 'turkey',
	egypt: 'egypt',
	poland: 'poland',
	georgia: 'georgia',
	'europe-by-bus': 'europe',
	belarus: 'belarus',
};

export async function generateMetadata({params}: DestinationsPageProps): Promise<Metadata> {
	const {locale: requested} = await params;
	const locale = requested as Locale;
	const pages = await getTranslations({locale, namespace: 'pages'});

	return pageMetadata({
		locale,
		path: '/destinations',
		title: pages('destinations.title'),
		description: pages('destinations.intro'),
	});
}

export default async function DestinationsPage({params}: DestinationsPageProps) {
	const {locale: requested} = await params;
	const locale = requested as Locale;
	setRequestLocale(locale);

	const [t, destinations, destinationPages, formats, nav] = await Promise.all([
		getTranslations('destinationsPage'),
		getTranslations('destinations'),
		getTranslations('destinationPages'),
		getTranslations('formats'),
		getTranslations('nav'),
	]);

	const formatItems = formats.raw('items') as FormatItem[];
	const formatById = new Map(formatItems.map((item) => [item.id, item.title]));

	return (
		<>
			<PageHero
				breadcrumbs={[{label: nav('destinations')}]}
				eyebrow={t('heroEyebrow')}
				title={t('heroTitle')}
				accent={t('heroTitleAccent')}
				lead={t('heroLead')}
				aside={t('heroAside')}
			/>

			<section className={`section ${styles.gridSection}`} aria-label={t('title')}>
				<div className="container">
					<ul className={styles.grid} role="list">
						{DESTINATIONS.map((destination, index) => {
							const copy = destinationPages.raw(
								destination.slug,
							) as DestinationCopy;
							const formatTitle = formatById.get(destination.format);
							const numeral = String(index + 1).padStart(2, '0');

							return (
								<li key={destination.slug} className={styles.cell}>
									<Reveal delay={(index % 2) * 60} className={styles.revealCard}>
										<Link
											href={`/destinations/${destination.slug}`}
											className={styles.card}
										>
											<Plate
												art={ART[DESTINATION_ART[destination.slug]]}
												ratio="4 / 3"
												credit
												sizes="(min-width: 1024px) 46vw, 100vw"
											/>
											<div className={styles.cardBody}>
												<span
													className={styles.cardIndex}
													aria-hidden="true"
												>
													{numeral}
												</span>
												<h2 className={styles.cardTitle}>
													{copy.title}
												</h2>
												<p className={styles.cardTagline}>
													{copy.tagline}
												</p>
												<dl className={styles.facts}>
													<div className={styles.fact}>
														<dt>{destinations('seasonLabel')}</dt>
														<dd>{copy.season}</dd>
													</div>
													{formatTitle ? (
														<div className={styles.fact}>
															<dt>{destinations('formatLabel')}</dt>
															<dd>{formatTitle}</dd>
														</div>
													) : null}
												</dl>
												<span className={styles.cardCta}>
													{destinations('requestCta')}
													<ArrowIcon size={12} />
												</span>
											</div>
										</Link>
									</Reveal>
								</li>
							);
						})}
					</ul>

					<p className={styles.note}>{destinations('note')}</p>
				</div>
			</section>

			<CtaBand />
		</>
	);
}
