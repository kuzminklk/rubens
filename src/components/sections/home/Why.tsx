import {getTranslations} from 'next-intl/server';
import {sectionIds} from '@/lib/site';
import {Reveal, SectionHeading} from '@/components/ui';
import styles from './Why.module.css';

type WhyItem = {
	num: string;
	title: string;
	text: string;
};

/**
 * Trust list as a numbered editorial index: each verified reason is one row
 * between hairlines, so the section reads like a catalogue entry, not a grid
 * of marketing cards.
 */
export default async function Why() {
	const t = await getTranslations('why');
	const items = t.raw('items') as WhyItem[];

	return (
		<section id={sectionIds.why} className={`section ${styles.why}`}>
			<div className="container">
				<SectionHeading
					index={t('index')}
					label={t('label')}
					title={t('title')}
					accent={t('titleAccent')}
					intro={t('intro')}
				/>

				<div className={styles.list}>
					{items.map((item, index) => (
						<Reveal key={item.num} delay={index * 40} className={styles.rowWrap}>
							<article className={styles.row}>
								<span className={styles.num}>{item.num}</span>
								<h3 className={styles.title}>{item.title}</h3>
								<p className={styles.text}>{item.text}</p>
							</article>
						</Reveal>
					))}
				</div>
			</div>
		</section>
	);
}
