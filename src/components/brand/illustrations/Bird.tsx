import styles from './Bird.module.css';
import {mergeClassNames, type IllustrationProps} from '../types';

/**
 * Swallow: the Augustow Canal / lakes / "a light trip" motif. Pine body, olive
 * wing and an ochre beak.
 */
export function Bird({className, title}: IllustrationProps) {
	return (
		<svg
			className={mergeClassNames(styles.svg, className)}
			viewBox="0 0 96 96"
			role={title ? 'img' : 'presentation'}
			aria-label={title}
			aria-hidden={title ? undefined : true}
			focusable="false"
		>
			{/* Body + tail */}
			<path
				d="M64 34c9 1 11 8 5 13-7 6-20 8-31 5L12 68l11-16c-2-9 8-17 24-19 7-1 13-1 17 1z"
				fill="var(--illustration-pine)"
				stroke="var(--illustration-ink)"
				strokeWidth="2.6"
				strokeLinejoin="round"
			/>
			{/* Wing */}
			<path
				d="M47 41c0-11 6-20 17-23-1 10-5 18-10 24z"
				fill="var(--illustration-olive)"
				stroke="var(--illustration-ink)"
				strokeWidth="2.4"
				strokeLinejoin="round"
			/>

			{/* Head, eye, beak */}
			<circle
				cx="64"
				cy="35"
				r="9.5"
				fill="var(--illustration-pine)"
				stroke="var(--illustration-ink)"
				strokeWidth="2.4"
			/>
			<circle cx="67" cy="32" r="1.9" fill="var(--illustration-ink)" />
			<circle cx="67.6" cy="31.4" r="0.6" fill="var(--illustration-paper)" />
			<path
				d="M73 34 84 38 73 41Z"
				fill="var(--illustration-ochre)"
				stroke="var(--illustration-ink)"
				strokeWidth="2"
				strokeLinejoin="round"
			/>
			<path
				d="M60 44c4 2 9 2 13 0"
				fill="none"
				stroke="var(--illustration-ochre)"
				strokeWidth="2.4"
				strokeLinecap="round"
			/>

			{/* Motion dashes + sparkle */}
			<g
				fill="none"
				stroke="var(--illustration-ink)"
				strokeWidth="1.8"
				strokeLinecap="round"
				opacity="0.55"
			>
				<path d="M6 56h11" />
				<path d="M2 64h8" />
				<path d="M10 72h10" />
			</g>
			<path
				d="M26 26 27 23 30 22 27 21 26 18 25 21 22 22 25 23Z"
				fill="var(--illustration-crimson)"
				stroke="var(--illustration-ink)"
				strokeWidth="1.3"
				strokeLinejoin="round"
			/>
		</svg>
	);
}

export default Bird;
