import styles from './Pyramid.module.css';
import {mergeClassNames, type IllustrationProps} from '../types';

/**
 * Pyramid: two sun-washed pyramids, ochre sun, palm and a dotted caravan trail.
 * The Egypt / Cairo excursion motif.
 */
export function Pyramid({className, title}: IllustrationProps) {
	return (
		<svg
			className={mergeClassNames(styles.svg, className)}
			viewBox="0 0 96 96"
			role={title ? 'img' : 'presentation'}
			aria-label={title}
			aria-hidden={title ? undefined : true}
			focusable="false"
		>
			{/* Sun + birds */}
			<circle
				cx="74"
				cy="20"
				r="8"
				fill="var(--illustration-ochre)"
				stroke="var(--illustration-ink)"
				strokeWidth="2.2"
			/>
			<g fill="none" stroke="var(--illustration-ink)" strokeWidth="1.8" strokeLinecap="round">
				<path d="M22 22c2-2 4-2 6 0 2-2 4-2 6 0" />
				<path d="M38 14c1.4-1.4 2.8-1.4 4.2 0 1.4-1.4 2.8-1.4 4.2 0" />
			</g>

			{/* Back pyramid */}
			<path
				d="M4 84 26 50l22 34z"
				fill="var(--illustration-paper)"
				stroke="var(--illustration-ink)"
				strokeWidth="2.4"
				strokeLinejoin="round"
			/>
			<path d="M26 50v34" stroke="var(--illustration-ink)" strokeWidth="1.2" opacity="0.4" />

			{/* Front pyramid: sunlit / shaded faces */}
			<path
				d="M30 84 58 24l28 60z"
				fill="var(--illustration-sand)"
				stroke="var(--illustration-ink)"
				strokeWidth="2.6"
				strokeLinejoin="round"
			/>
			<path
				d="M58 24 86 84H58z"
				fill="var(--illustration-ochre)"
				stroke="var(--illustration-ink)"
				strokeWidth="2.6"
				strokeLinejoin="round"
			/>
			<path d="M58 24v60" stroke="var(--illustration-ink)" strokeWidth="1.4" opacity="0.5" />

			{/* Dunes + trail */}
			<path
				d="M2 84c10-8 20-8 30 0s22 8 32 0 22-8 30 0"
				fill="none"
				stroke="var(--illustration-ink)"
				strokeWidth="2.2"
				strokeLinecap="round"
			/>
			<path
				d="M8 78c8-6 16-4 24-2"
				fill="none"
				stroke="var(--illustration-ink)"
				strokeWidth="1.8"
				strokeLinecap="round"
				strokeDasharray="0.1 5"
				opacity="0.6"
			/>

			{/* Palm */}
			<path
				d="M88 84c-1-6-3-10-7-13"
				fill="none"
				stroke="var(--illustration-ink)"
				strokeWidth="2.4"
				strokeLinecap="round"
			/>
			<g
				fill="var(--illustration-pine)"
				stroke="var(--illustration-ink)"
				strokeWidth="1.8"
				strokeLinejoin="round"
			>
				<path d="M81 70c-4-4-8-4-12-2 4 3 7 5 11 5z" />
				<path d="M82 70c1-5 4-8 8-9-1 5-3 8-7 10z" />
				<path d="M81 71c-1-5-4-8-8-9 1 5 3 8 7 10z" />
			</g>
		</svg>
	);
}

export default Pyramid;
