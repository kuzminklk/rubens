import type {ComponentType} from 'react';
import {getTranslations} from 'next-intl/server';
import type {FormatId} from '@/content/pages';
import {sectionIds} from '@/lib/site';
import {Reveal, SectionHeading} from '@/components/ui';
import type {IllustrationProps} from '@/components/brand/types';
import {Bus, Camera, CompassSun, Mountains, Sea, Suitcase} from './BrandArt';
import styles from './Formats.module.css';

type FormatItem = {
	id: FormatId;
	title: string;
	text: string;
	tag: string;
};

/** Decorative companion drawing for each travel format. */
const FORMAT_ART: Record<FormatId, ComponentType<IllustrationProps>> = {
	beach: Sea,
	bus: Bus,
	excursion: Camera,
	shopping: Suitcase,
	sanatorium: Mountains,
	individual: CompassSun,
};

/**
 * Six travel formats in a joined editorial grid: number, drawing, title,
 * description and one factual tag.
 */
export default async function Formats() {
	const t = await getTranslations('formats');
	const items = t.raw('items') as FormatItem[];

	return (
		<section id={sectionIds.formats} className={`section ${styles.formats}`}>
			<div className="container">
				<SectionHeading
					index={t('index')}
					label={t('label')}
					title={t('title')}
					accent={t('titleAccent')}
					intro={t('intro')}
				/>

				<div className={styles.grid}>
					{items.map((item, index) => {
						const Art = FORMAT_ART[item.id] ?? CompassSun;

						return (
							<Reveal key={item.id} delay={index * 60} className={styles.cell}>
								<article className={styles.card}>
									<div className={styles.cardTop}>
										<span className={`mono-label ${styles.num}`}>
											{String(index + 1).padStart(2, '0')}
										</span>
										<Art className={styles.art} />
									</div>
									<h3 className={styles.title}>{item.title}</h3>
									<p className={styles.text}>{item.text}</p>
									<span className={`tag tag--accent ${styles.tag}`}>{item.tag}</span>
								</article>
							</Reveal>
						);
					})}
				</div>

				<p className={styles.note}>{t('note')}</p>
			</div>
		</section>
	);
}
