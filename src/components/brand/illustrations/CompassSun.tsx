import styles from './CompassSun.module.css';
import {mergeClassNames, type IllustrationProps} from '../types';

type CompassSunProps = IllustrationProps & {
	/** Slowly rotates the dashed orbit — only for hero/decorative accents. */
	animated?: boolean;
};

/**
 * Compass-sun: an ochre sun disc carrying a two-tone compass rose (paper
 * cardinal points, crimson intercardinal points), ringed by a dashed orbit and
 * tick marks. The hero focal illustration of the art-of-travel direction.
 */
export function CompassSun({className, title, animated = false}: CompassSunProps) {
	return (
		<svg
			className={mergeClassNames(styles.svg, animated && styles.animated, className)}
			viewBox="0 0 96 96"
			role={title ? 'img' : 'presentation'}
			aria-label={title}
			aria-hidden={title ? undefined : true}
			focusable="false"
		>
			<circle className={styles.orbit} cx="48" cy="48" r="44.5" />
			<g className={styles.ticks} strokeLinecap="round">
				<path d="M81 48h5" />
				<path d="M76.6 64.5l4.3 2.5" />
				<path d="M64.5 76.6l2.5 4.3" />
				<path d="M48 81v5" />
				<path d="M31.5 76.6l-2.5 4.3" />
				<path d="M19.4 64.5l-4.3 2.5" />
				<path d="M15 48h-5" />
				<path d="M19.4 31.5l-4.3-2.5" />
				<path d="M31.5 19.4l-2.5-4.3" />
				<path d="M48 15v-5" />
				<path d="M64.5 19.4l2.5-4.3" />
				<path d="M76.6 31.5l4.3-2.5" />
			</g>
			<circle
				cx="48"
				cy="48"
				r="28"
				fill="var(--illustration-ochre)"
				stroke="var(--illustration-ink)"
				strokeWidth="2.6"
			/>
			<path
				d="M48 22 52.5 43.5 74 48 52.5 52.5 48 74 43.5 52.5 22 48 43.5 43.5Z"
				fill="var(--illustration-paper)"
				stroke="var(--illustration-ink)"
				strokeWidth="2.4"
				strokeLinejoin="round"
			/>
			<path
				d="M59.5 36.5 53.5 48 59.5 59.5 48 53.5 36.5 59.5 42.5 48 36.5 36.5 48 42.5Z"
				fill="var(--illustration-crimson)"
				stroke="var(--illustration-ink)"
				strokeWidth="2.2"
				strokeLinejoin="round"
			/>
			<circle cx="48" cy="48" r="3" fill="var(--illustration-ink)" />
			<circle cx="48" cy="48" r="1.2" fill="var(--illustration-paper)" />
			<path
				className={styles.sparkle}
				d="M14 20 15.5 16.5 19 15 15.5 13.5 14 10 12.5 13.5 9 15 12.5 16.5Z"
				fill="var(--illustration-crimson)"
				stroke="var(--illustration-ink)"
				strokeWidth="1.6"
				strokeLinejoin="round"
			/>
			<path
				className={styles.sparkle}
				d="M83 82 84 79.5 86.5 78.5 84 77.5 83 75 82 77.5 79.5 78.5 82 79.5Z"
				fill="var(--illustration-ochre)"
				stroke="var(--illustration-ink)"
				strokeWidth="1.4"
				strokeLinejoin="round"
			/>
		</svg>
	);
}

export default CompassSun;
