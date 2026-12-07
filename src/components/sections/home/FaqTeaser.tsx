import {getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {sectionIds} from '@/lib/site';
import {Accordion, ArrowIcon} from '@/components/ui';
import {Postmark, Sparkle} from './BrandArt';
import styles from './FaqTeaser.module.css';

type FaqItem = {
	question: string;
	answer: string;
};

/**
 * Three most frequent questions as an accessible accordion, with a link to
 * the full FAQ page.
 */
export default async function FaqTeaser() {
	const t = await getTranslations('faqTeaser');
	const items = t.raw('items') as FaqItem[];

	return (
		<section id={sectionIds.faq} className={`section ${styles.faq}`}>
			<div className={`container ${styles.layout}`}>
				<div className={styles.head}>
					<p className={styles.meta}>
						<span className={styles.index}>{t('index')}</span>
						<span className={styles.rule} aria-hidden="true" />
						<span className={styles.label}>{t('label')}</span>
					</p>
					<h2 className={styles.title}>
						{t('title')}
						<span className={styles.accent}> {t('titleAccent')}</span>
					</h2>
					<p className={styles.intro}>{t('intro')}</p>
					<Link href="/faq" className={`link-arrow ${styles.more}`}>
						{t('more')}
						<ArrowIcon />
					</Link>
					<Postmark className={styles.postmark} />
					<Sparkle className={styles.sparkle} />
				</div>

				<Accordion
					items={items}
					idPrefix="home-faq"
					defaultOpen={0}
					className={styles.accordion}
				/>
			</div>
		</section>
	);
}
