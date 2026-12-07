import styles from './Sparkle.module.css';
import {mergeClassNames, type IllustrationProps} from '../types';

export type SparkleTone = 'crimson' | 'ochre' | 'ink';

type SparkleProps = IllustrationProps & {
	tone?: SparkleTone;
	/** Gentle twinkle; only for decorative sprinkles around hero/section titles. */
	animated?: boolean;
};

/**
 * Four-point star sprinkle with a companion dot. The smallest accent in the
 * system — use two or three per screen, never as a bullet replacement.
 */
export function Sparkle({className, title, tone = 'crimson', animated = false}: SparkleProps) {
	return (
		<svg
			className={mergeClassNames(
				styles.svg,
				styles[tone],
				animated && styles.animated,
				className,
			)}
			viewBox="0 0 24 24"
			role={title ? 'img' : 'presentation'}
			aria-label={title}
			aria-hidden={title ? undefined : true}
			focusable="false"
		>
			<path
				className={styles.star}
				d="M12 2 13.8 9.6 21.5 12 13.8 14.4 12 22 10.2 14.4 2.5 12 10.2 9.6Z"
				fill="var(--sparkle-body)"
				stroke="var(--illustration-ink)"
				strokeWidth="1.1"
				strokeLinejoin="round"
			/>
			<circle className={styles.dot} cx="19.5" cy="4.5" r="1.3" fill="var(--sparkle-dot)" />
		</svg>
	);
}

export default Sparkle;
