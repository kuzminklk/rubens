import styles from './Pyramid.module.css';
import {mergeClassNames, type IllustrationProps} from '../types';

/**
 * Pyramid: two sun-washed pyramids with stone coursing, ochre sun, palm and a
 * dotted caravan trail. The Egypt / Cairo excursion motif. The pyramids are
 * drawn wider than tall and carry horizontal courses so they never read as
 * mountains in a card grid.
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
				cx="79"
				cy="17"
				r="7.5"
				fill="var(--illustration-ochre)"
				stroke="var(--illustration-ink)"
				strokeWidth="2.2"
			/>
			<g fill="none" stroke="var(--illustration-ink)" strokeWidth="1.8" strokeLinecap="round">
				<path d="M18 22c2-2 4-2 6 0 2-2 4-2 6 0" />
				<path d="M34 13c1.4-1.4 2.8-1.4 4.2 0 1.4-1.4 2.8-1.4 4.2 0" />
			</g>

			{/* Back pyramid, slightly washed out */}
			<path
				d="M27 45 4 84h46z"
				fill="var(--illustration-paper)"
				stroke="var(--illustration-ink)"
				strokeWidth="2.4"
				strokeLinejoin="round"
			/>
			<path
				d="M27 45a38 38 0 0 1 8 0L50 84H27z"
				fill="var(--illustration-sand)"
				stroke="var(--illustration-ink)"
				strokeWidth="2.2"
				strokeLinejoin="round"
				opacity="0.9"
			/>
			<path d="M27 45v39" stroke="var(--illustration-ink)" strokeWidth="1.2" opacity="0.35" />

			{/* Front pyramid: sunlit / shaded faces */}
			<path
				d="M62 26 30 84h64z"
				fill="var(--illustration-sand)"
				stroke="var(--illustration-ink)"
				strokeWidth="2.6"
				strokeLinejoin="round"
			/>
			<path
				d="M62 26 94 84H62z"
				fill="var(--illustration-ochre)"
				stroke="var(--illustration-ink)"
				strokeWidth="2.6"
				strokeLinejoin="round"
			/>
			<path d="M62 26v58" stroke="var(--illustration-ink)" strokeWidth="1.4" opacity="0.5" />
			{/* Stone courses on the shaded face */}
			<g stroke="var(--illustration-ink)" strokeWidth="1" opacity="0.4" strokeLinecap="round">
				<path d="M62 44h10" />
				<path d="M62 58h15" />
				<path d="M62 72h19" />
			</g>
			{/* A couple of lighter courses on the sunlit face */}
			<g
				stroke="var(--illustration-ink)"
				strokeWidth="1"
				opacity="0.22"
				strokeLinecap="round"
			>
				<path d="M40 56h21" />
				<path d="M34 70h28" />
			</g>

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
				opacity="0.55"
			/>

			{/* Palm */}
			<path
				d="M89 84c-1-7-3-12-8-15"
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
				<path d="M81 68c-4-4-9-4-13-1 4 3 8 5 12 4z" />
				<path d="M82 68c1-5 4-9 9-10-1 5-4 9-8 11z" />
				<path d="M81 69c-1-5-4-9-9-10 1 5 4 9 8 11z" />
			</g>
		</svg>
	);
}

export default Pyramid;
