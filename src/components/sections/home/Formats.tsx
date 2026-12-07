import {getTranslations} from 'next-intl/server';
import type {FormatId} from '@/content/pages';
import {sectionIds} from '@/lib/site';
import {Reveal, SectionHeading} from '@/components/ui';
import {Icon, type IconName} from '@/components/brand';
import styles from './Formats.module.css';

type FormatItem = {
	id: FormatId;
	title: string;
	text: string;
	tag: string;
};

/** Quiet catalogue mark for each format (collection icon set). */
const FORMAT_ICON: Record<FormatId, IconName> = {
	beach: 'sunrise',
	bus: 'coach',
	excursion: 'landmark',
	shopping: 'bag',
	sanatorium: 'leaf',
	individual: 'compass',
};

/**
 * Six travel formats as gallery plates: catalogue number, Prata title,
 * small-caps meta and body text inside a hairline frame. No illustrations.
 */
export default async function Formats() {
	const t = await getTranslations('formats');
	const items = t.raw('items') as FormatItem[];

	return (
		<section id={sectionIds.formats} className={styles.formats}>
			<div className="container">
				<SectionHeading
					index={t('index')}
					label={t('label')}
					title={t('title')}
					accent={t('titleAccent')}
					intro={t('intro')}
				/>

				<div className={styles.grid}>
					{items.map((item, index) => (
						<Reveal key={item.id} delay={index * 50} className={styles.cell}>
							<article className={styles.card}>
								<div className={styles.head}>
									<span className={styles.num}>
										{String(index + 1).padStart(2, '0')}
									</span>
									<Icon
										name={FORMAT_ICON[item.id]}
										size={22}
										className={styles.formatIcon}
									/>
									<span className={styles.tag}>{item.tag}</span>
								</div>
								<h3 className={styles.title}>{item.title}</h3>
								<p className={styles.text}>{item.text}</p>
							</article>
						</Reveal>
					))}
				</div>

				<p className={styles.note}>{t('note')}</p>
			</div>
		</section>
	);
}
