import {getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {sectionIds} from '@/lib/site';
import {Accordion, ArrowIcon, SectionHeading} from '@/components/ui';
import styles from './FaqTeaser.module.css';

type FaqItem = {
	question: string;
	answer: string;
};

/**
 * Three most frequent questions: the catalogue masthead, then the shared
 * accordion on a quieter secondary wall. No decoration beyond the hairlines.
 */
export default async function FaqTeaser() {
	const t = await getTranslations('faqTeaser');
	const items = t.raw('items') as FaqItem[];

	return (
		<section id={sectionIds.faq} className={styles.faq}>
			<div className="container">
				<SectionHeading
					index={t('index')}
					label={t('label')}
					title={t('title')}
					accent={t('titleAccent')}
					intro={t('intro')}
				>
					<Link href="/faq" className={`link-arrow ${styles.more}`}>
						{t('more')}
						<ArrowIcon size={14} />
					</Link>
				</SectionHeading>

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
