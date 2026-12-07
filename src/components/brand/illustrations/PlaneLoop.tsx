import styles from './PlaneLoop.module.css';
import {mergeClassNames, type IllustrationProps} from '../types';

type PlaneLoopProps = IllustrationProps & {
	/** Marches the dashed route slowly — only for hero/decorative accents. */
	animated?: boolean;
};

/**
 * Plane loop: a long dashed arc crossing a wide, shallow frame, with a small
 * crimson jet and two outline clouds. Designed to span 320–960 px; use it as
 * a horizontal connector between hero fragments or section numbers.
 */
export function PlaneLoop({className, title, animated = false}: PlaneLoopProps) {
	return (
		<svg
			className={mergeClassNames(styles.svg, animated && styles.animated, className)}
			viewBox="0 0 240 96"
			role={title ? 'img' : 'presentation'}
			aria-label={title}
			aria-hidden={title ? undefined : true}
			focusable="false"
		>
			<path
				className={styles.route}
				d="M224 24 C 182 2 128 6 98 30 S 44 86 12 68"
				fill="none"
				stroke="var(--illustration-ink)"
				strokeWidth="2.4"
				strokeLinecap="round"
				strokeDasharray="6 8"
			/>
			<circle cx="224" cy="24" r="2.8" fill="var(--illustration-crimson)" />
			<circle cx="12" cy="68" r="3.2" fill="var(--illustration-ochre)" />
			<circle cx="12" cy="68" r="1.3" fill="var(--illustration-ink)" />

			{/* Clouds */}
			<path
				d="M196 78c-5 0-8-3-6-7 1-3 6-4 8-2 1-4 8-5 10-1 3-1 7 1 6 4-1 4-5 6-9 6z"
				fill="var(--illustration-paper)"
				stroke="var(--illustration-ink)"
				strokeWidth="1.7"
				strokeLinejoin="round"
			/>
			<path
				d="M40 24c-4 0-6-2-5-5 1-2 5-3 6-1 1-3 6-4 8-1 3-1 5 1 4 3-1 3-4 4-7 4z"
				fill="var(--illustration-paper)"
				stroke="var(--illustration-ink)"
				strokeWidth="1.5"
				strokeLinejoin="round"
			/>

			{/* Jet */}
			<g transform="translate(150 30) rotate(-14)">
				<path
					d="M-16 2c4-6 14-8 24-6l10 3-2 3-10 2c-8 2-17 2-22-2z"
					fill="var(--illustration-crimson)"
					stroke="var(--illustration-ink)"
					strokeWidth="2"
					strokeLinejoin="round"
				/>
				<path
					d="M-2-3 6-13l7 1-8 11z"
					fill="var(--illustration-crimson)"
					stroke="var(--illustration-ink)"
					strokeWidth="1.8"
					strokeLinejoin="round"
				/>
				<path
					d="M-2 3 6 13l7-1-8-11z"
					fill="var(--illustration-crimson)"
					stroke="var(--illustration-ink)"
					strokeWidth="1.8"
					strokeLinejoin="round"
				/>
				<path
					d="M-16 1-22-5l-2 5 2 4z"
					fill="var(--illustration-pine)"
					stroke="var(--illustration-ink)"
					strokeWidth="1.8"
					strokeLinejoin="round"
				/>
				<circle cx="16" cy="0" r="1.6" fill="var(--illustration-ochre)" />
			</g>
			<circle cx="122" cy="37" r="1.6" fill="var(--illustration-ochre)" />
			<circle cx="104" cy="51" r="1.2" fill="var(--illustration-ochre)" />
		</svg>
	);
}

export default PlaneLoop;
