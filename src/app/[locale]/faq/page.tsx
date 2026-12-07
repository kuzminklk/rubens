import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import type {Locale} from '@/i18n/routing';
import {Link} from '@/i18n/navigation';
import {pageMetadata} from '@/lib/seo';
import {Accordion, CtaBand, PageHero} from '@/components/ui';
import styles from './faq.module.css';

type FaqPageProps = {params: Promise<{locale: string}>};

type FaqItem = {question: string; answer: string};

export async function generateMetadata({params}: FaqPageProps): Promise<Metadata> {
	const {locale: requested} = await params;
	const locale = requested as Locale;
	const pages = await getTranslations({locale, namespace: 'pages'});

	return pageMetadata({
		locale,
		path: '/faq',
		title: pages('faq.title'),
		description: pages('faq.intro'),
	});
}

export default async function FaqPage({params}: FaqPageProps) {
	const {locale: requested} = await params;
	const locale = requested as Locale;
	setRequestLocale(locale);

	const [t, nav] = await Promise.all([getTranslations('faq'), getTranslations('nav')]);

	const items = t.raw('items') as FaqItem[];

	return (
		<>
			<PageHero
				numeral={t('index')}
				breadcrumbs={[{label: nav('faq')}]}
				eyebrow={t('label')}
				title={t('title')}
				accent={t('titleAccent')}
				lead={t('intro')}
			/>

			<section className={`section ${styles.listSection}`} aria-labelledby="faq-list">
				<div className={`container ${styles.layout}`}>
					<h2 id="faq-list" className={styles.srTitle}>
						{t('label')}
					</h2>

					<Accordion items={items} idPrefix="faq-page" />

					<div className={styles.more}>
						<p className={styles.moreText}>{t('more')}</p>
						<Link href="/contact" className="btn btn--solid">
							{t('moreLink')}
						</Link>
					</div>
				</div>
			</section>

			<CtaBand />
		</>
	);
}
