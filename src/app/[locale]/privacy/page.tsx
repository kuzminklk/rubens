import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import type {Locale} from '@/i18n/routing';
import {Link} from '@/i18n/navigation';
import {pageMetadata} from '@/lib/seo';
import {ArrowIcon, CtaBand, PageHero} from '@/components/ui';
import styles from './privacy.module.css';

type PrivacyPageProps = {params: Promise<{locale: string}>};

type PrivacySection = {title: string; text: string};

export async function generateMetadata({params}: PrivacyPageProps): Promise<Metadata> {
	const {locale: requested} = await params;
	const locale = requested as Locale;
	const [pages, privacy] = await Promise.all([
		getTranslations({locale, namespace: 'pages'}),
		getTranslations({locale, namespace: 'privacyPage'}),
	]);

	return pageMetadata({
		locale,
		path: '/privacy',
		title: pages('privacy.title'),
		description: privacy('intro'),
	});
}

export default async function PrivacyPage({params}: PrivacyPageProps) {
	const {locale: requested} = await params;
	const locale = requested as Locale;
	setRequestLocale(locale);

	const [t, common] = await Promise.all([
		getTranslations('privacyPage'),
		getTranslations('common'),
	]);

	const sections = t.raw('sections') as PrivacySection[];

	return (
		<>
			<PageHero
				breadcrumbs={[{label: t('title')}]}
				title={t('title')}
				lead={t('intro')}
				aside={t('updated')}
			/>

			<section className={`section ${styles.content}`} aria-label={t('title')}>
				<div className={`container ${styles.layout}`}>
					<ol className={styles.sections} role="list">
						{sections.map((section, index) => (
							<li key={section.title} className={styles.section}>
								<span className={styles.index} aria-hidden="true">
									{String(index + 1).padStart(2, '0')}
								</span>
								<div className={styles.body}>
									<h2 className={styles.title}>{section.title}</h2>
									<p className={styles.text}>{section.text}</p>
								</div>
							</li>
						))}
					</ol>

					<div className={styles.aside}>
						<p className={styles.asideText}>{t('updated')}</p>
						<Link href="/contact" className={`link-arrow ${styles.asideLink}`}>
							{common('ctaContact')}
							<ArrowIcon size={12} />
						</Link>
					</div>
				</div>
			</section>

			<CtaBand />
		</>
	);
}
