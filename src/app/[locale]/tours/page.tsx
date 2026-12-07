import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import type {Locale} from '@/i18n/routing';
import {Link} from '@/i18n/navigation';
import {ART} from '@/content/art';
import {pageMetadata} from '@/lib/seo';
import {Plate} from '@/components/brand';
import {ArrowIcon, CtaBand, PageHero, Reveal, SectionHeading} from '@/components/ui';
import styles from './tours.module.css';

type ToursPageProps = {params: Promise<{locale: string}>};

type FormatItem = {id: string; title: string; text: string; tag: string};
type IncludedItem = {title: string; text: string};

export async function generateMetadata({params}: ToursPageProps): Promise<Metadata> {
	const {locale: requested} = await params;
	const locale = requested as Locale;
	const pages = await getTranslations({locale, namespace: 'pages'});

	return pageMetadata({
		locale,
		path: '/tours',
		title: pages('tours.title'),
		description: pages('tours.intro'),
	});
}

export default async function ToursPage({params}: ToursPageProps) {
	const {locale: requested} = await params;
	const locale = requested as Locale;
	setRequestLocale(locale);

	const [t, formats, common, nav, a11y] = await Promise.all([
		getTranslations('toursPage'),
		getTranslations('formats'),
		getTranslations('common'),
		getTranslations('nav'),
		getTranslations('a11y'),
	]);

	const formatItems = formats.raw('items') as FormatItem[];
	const included = t.raw('included') as IncludedItem[];

	return (
		<>
			<PageHero
				breadcrumbs={[{label: nav('tours')}]}
				eyebrow={t('heroEyebrow')}
				title={t('heroTitle')}
				accent={t('heroTitleAccent')}
				lead={t('heroLead')}
				aside={t('heroAside')}
			>
				<Link href="/contact" className="btn btn--solid">
					{common('ctaSelect')}
				</Link>
				<Link href="/destinations" className="link-arrow">
					{t('destinationsLink')}
					<ArrowIcon size={12} />
				</Link>
			</PageHero>

			<div className={`bleed ${styles.heroPlate}`}>
				<Plate
					art={ART.hero}
					variant="full"
					ratio="21 / 9"
					priority
					credit
					sizes="100vw"
					className="plate--bleed"
				/>
			</div>

			<section className={`section ${styles.formats}`} aria-labelledby="tours-formats">
				<div className="container">
					<SectionHeading
						id="tours-formats"
						index={formats('index')}
						label={formats('label')}
						title={t('formatsTitle')}
						intro={t('formatsIntro')}
					/>

					<ul className={styles.formatGrid} role="list">
						{formatItems.map((item, index) => (
							<li key={item.id}>
								<Reveal delay={index * 50} className={styles.formatCard}>
									<div className={styles.formatTop}>
										<span className={styles.formatIndex} aria-hidden="true">
											{String(index + 1).padStart(2, '0')}
										</span>
										<span className="tag">{item.tag}</span>
									</div>
									<h3 className={styles.formatTitle}>{item.title}</h3>
									<p className={styles.formatText}>{item.text}</p>
									<Link href="/contact" className="link-arrow">
										{common('ctaSelect')}
										<ArrowIcon size={12} />
									</Link>
								</Reveal>
							</li>
						))}
					</ul>

					<p className={styles.note}>{formats('note')}</p>
				</div>
			</section>

			<section className={`section ${styles.included}`} aria-labelledby="tours-included">
				<div className="container">
					<div className={styles.sectionHead}>
						<p className="label">
							<span className="numeral numeral--sm">{'II'}</span>
							{common('ctaSelect')}
						</p>
						<h2 id="tours-included" className={styles.sectionTitle}>
							{t('includedTitle')}
						</h2>
					</div>

					<ul className={styles.includedGrid} role="list">
						{included.map((item, index) => (
							<li key={item.title} className={styles.includedItem}>
								<span className={styles.includedIndex} aria-hidden="true">
									{String(index + 1).padStart(2, '0')}
								</span>
								<div className={styles.includedBody}>
									<h3 className={styles.includedTitle}>{item.title}</h3>
									<p className={styles.includedText}>{item.text}</p>
								</div>
							</li>
						))}
					</ul>
				</div>
			</section>

			<section className={`section ${styles.requestSection}`} aria-labelledby="tours-request">
				<div className="container">
					<div className={styles.requestPanel}>
						<div className={styles.requestCopy}>
							<p className="label label--rule">{nav('tours')}</p>
							<h2 id="tours-request" className={styles.requestTitle}>
								{t('requestTitle')}
							</h2>
							<p className={styles.requestText}>{t('requestText')}</p>
							<p className={styles.requestNote}>{t('requestNote')}</p>
						</div>
						<div className={styles.requestActions}>
							<Link href="/contact" className="btn btn--solid">
								{common('ctaSelect')}
							</Link>
							<Link href="/destinations" className="link-arrow">
								{t('destinationsLink')}
								<ArrowIcon size={12} />
							</Link>
						</div>
					</div>
				</div>
				<span className="sr-only">{a11y('formStatus')}</span>
			</section>

			<CtaBand />
		</>
	);
}
