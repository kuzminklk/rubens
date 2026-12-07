import {getTranslations} from 'next-intl/server';
import styles from './IndexStrip.module.css';

/**
 * Catalogue index under the hero: destination and format words set in
 * small caps and separated by hairlines. Static — a museum wall label,
 * not a moving ticker.
 */
export default async function IndexStrip() {
	// Frozen catalogue schema: the index words live under `marquee.items`.
	const t = await getTranslations('marquee');
	const items = t.raw('items') as string[];

	return (
		<div className={styles.strip}>
			<div className="container">
				<ul role="list" className={styles.list}>
					{items.map((item) => (
						<li key={item} className={styles.item}>
							{item}
						</li>
					))}
				</ul>
			</div>
		</div>
	);
}
