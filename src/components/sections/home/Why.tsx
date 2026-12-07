import {getTranslations} from 'next-intl/server';
import {sectionIds} from '@/lib/site';
import {Reveal, SectionHeading, toRoman} from '@/components/ui';
import styles from './Why.module.css';

type WhyItem = {
	num: string;
	title: string;
	text: string;
};

/**
 * Trust list as a catalogue of reasons: hairline rows, small-caps numbers,
 * Prata titles and quiet wall text. No cards, no illustrations.
 */
export default async function Why() {
	const t = await getTranslations('why');
	const items = t.raw('items') as WhyItem[];

	return (
		<section id={sectionIds.why} className={styles.why}>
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
								<span className={`numeral numeral--sm numeral--muted ${styles.num}`}>{toRoman(item.num)}</span>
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
