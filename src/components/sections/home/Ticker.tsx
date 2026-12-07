import {getTranslations} from 'next-intl/server';
import styles from './Ticker.module.css';

/**
 * Destinations ticker: a slow, decorative marquee that introduces the range
 * of the agency. CSS-only (no client component), paused on hover/focus and
 * disabled under `prefers-reduced-motion`.
 */
export default async function Ticker() {
	const t = await getTranslations('marquee');
	const items = t.raw('items') as string[];

	const track = (copy: 'primary' | 'duplicate') => (
		<div
			className={`marquee__track ${styles.track}`}
			{...(copy === 'duplicate' ? {'aria-hidden': true} : {})}
		>
			{items.map((item) => (
				<span key={item}>
					{item} <span className={styles.dot} aria-hidden="true" />{' '}
				</span>
			))}
		</div>
	);

	return (
		<div className={`on-ink ${styles.ticker}`}>
			<div className={`marquee ${styles.marquee}`}>
				{track('primary')}
				{track('duplicate')}
			</div>
		</div>
	);
}
