import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import type {Locale} from '@/i18n/routing';
import {Link} from '@/i18n/navigation';
import {EXCURSIONS, type ExcursionId} from '@/content/pages';
import {ART, type ArtId} from '@/content/art';
import {pageMetadata} from '@/lib/seo';
import {Plate} from '@/components/brand';
import {ArrowIcon, CtaBand, PageHero, Reveal} from '@/components/ui';
import styles from './excursions.module.css';

type ExcursionsPageProps = {params: Promise<{locale: string}>};

type ExcursionItem = {title: string; text: string; tag: string; meta: string};
type HowStep = {num: string; title: string; text: string};

const EXCURSION_ART: Partial<Record<ExcursionId, ArtId>> = {
	volkovysk: 'local',
	grodno: 'grodno',
	'mir-nesvizh': 'nesvizh',
	belovezha: 'belovezha',
};

export async function generateMetadata({params}: ExcursionsPageProps): Promise<Metadata> {
	const {locale: requested} = await params;
	const locale = requested as Locale;
	const pages = await getTranslations({locale, namespace: 'pages'});

	return pageMetadata({
		locale,
		path: '/excursions',
		title: pages('excursions.title'),
		description: pages('excursions.intro'),
	});
}

export default async function ExcursionsPage({params}: ExcursionsPageProps) {
	const {locale: requested} = await params;
	const locale = requested as Locale;
	setRequestLocale(locale);

	const [t, common, nav] = await Promise.all([
		getTranslations('excursionsPage'),
		getTranslations('common'),
		getTranslations('nav'),
	]);

	const items = t.raw('items') as ExcursionItem[];
	const steps = t.raw('howSteps') as HowStep[];

	return (
		<>
			<PageHero
				breadcrumbs={[{label: nav('excursions')}]}
				eyebrow={t('heroEyebrow')}
				title={t('heroTitle')}
				accent={t('heroTitleAccent')}
				lead={t('heroLead')}
				aside={t('heroAside')}
			/>

			<section className={`section ${styles.itemsSection}`} aria-labelledby="excursions-items">
				<div className="container">
					<div className={styles.sectionHead}>
						<h2 id="excursions-items" className={styles.sectionTitle}>
							{t('itemsTitle')}
						</h2>
						<p className={styles.sectionIntro}>{t('itemsIntro')}</p>
					</div>

					<ul className={styles.grid} role="list">
						{EXCURSIONS.map((excursion, index) => {
							const item = items[index];
							if (!item) return null;
							const art = EXCURSION_ART[excursion.id];
							const numeral = String(index + 1).padStart(2, '0');

							return (
								<li key={excursion.id} className={styles.cell}>
									<Reveal delay={(index % 2) * 60} className={styles.revealCard}>
										<article className={styles.card}>
											{art ? (
												<Plate
													art={ART[art]}
													ratio="4 / 3"
													credit
													sizes="(min-width: 1024px) 46vw, 100vw"
												/>
											) : (
												<div className={styles.typePlate}>
													<span
														className={styles.typePlateNumeral}
														aria-hidden="true"
													>
														{String(index + 1).padStart(2, '0')}
													</span>
													<span className={styles.typePlateRule} aria-hidden="true" />
												</div>
											)}
											<div className={styles.cardBody}>
												{art ? (
													<span
														className={styles.cardIndex}
														aria-hidden="true"
													>
														{numeral}
													</span>
												) : null}
												<span className="label">{item.tag}</span>
												<h3 className={styles.cardTitle}>{item.title}</h3>
												<p className={styles.cardText}>{item.text}</p>
												<p className={styles.cardMeta}>{item.meta}</p>
											</div>
										</article>
									</Reveal>
								</li>
							);
						})}
					</ul>

					<p className={styles.note}>{t('note')}</p>
				</div>
			</section>

			<section className={`section ${styles.howSection}`} aria-labelledby="excursions-how">
				<div className="container">
					<div className={styles.howHead}>
						<h2 id="excursions-how" className={styles.sectionTitle}>
							{t('howTitle')}
						</h2>
						<Link href="/contact" className="link-arrow">
							{common('ctaSelect')}
							<ArrowIcon size={12} />
						</Link>
					</div>

					<ol className={styles.steps} role="list">
						{steps.map((step) => (
							<li key={step.num} className={styles.step}>
								<span className={styles.stepNum} aria-hidden="true">
									{step.num}
								</span>
								<h3 className={styles.stepTitle}>{step.title}</h3>
								<p className={styles.stepText}>{step.text}</p>
							</li>
						))}
					</ol>
				</div>
			</section>

			<CtaBand title={t('ctaTitle')} accent="" text={t('ctaText')} />
		</>
	);
}
