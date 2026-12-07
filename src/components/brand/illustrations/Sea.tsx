import styles from './Sea.module.css';
import {mergeClassNames, type IllustrationProps} from '../types';

/**
 * Sea: a small paper-sailed boat, ochre sun and pine waves. The Turkey / beach /
 * Egypt coast card motif.
 */
export function Sea({className, title}: IllustrationProps) {
	return (
		<svg
			className={mergeClassNames(styles.svg, className)}
			viewBox="0 0 96 96"
			role={title ? 'img' : 'presentation'}
			aria-label={title}
			aria-hidden={title ? undefined : true}
			focusable="false"
		>
			{/* Sun + horizon */}
			<circle
				cx="70"
				cy="26"
				r="11"
				fill="var(--illustration-ochre)"
				stroke="var(--illustration-ink)"
				strokeWidth="2.4"
			/>
			<g stroke="var(--illustration-ink)" strokeWidth="2" strokeLinecap="round">
				<path d="M70 10v-4" />
				<path d="M84 26h4" />
				<path d="M81 15.5l3-3" />
				<path d="M59 15.5 56 12.5" />
			</g>
			<path
				d="M6 54h84"
				stroke="var(--illustration-ink)"
				strokeWidth="2.2"
				strokeLinecap="round"
			/>

			{/* Boat */}
			<path
				d="M33 52h34l-6 11H39z"
				fill="var(--illustration-pine)"
				stroke="var(--illustration-ink)"
				strokeWidth="2.4"
				strokeLinejoin="round"
			/>
			<path
				d="M50 52V25"
				stroke="var(--illustration-ink)"
				strokeWidth="2.4"
				strokeLinecap="round"
			/>
			<path
				d="M48 28 32 49h16z"
				fill="var(--illustration-paper)"
				stroke="var(--illustration-ink)"
				strokeWidth="2"
				strokeLinejoin="round"
			/>
			<path
				d="M52 30 68 49H52z"
				fill="var(--illustration-sand)"
				stroke="var(--illustration-ink)"
				strokeWidth="2"
				strokeLinejoin="round"
			/>
			<path d="M50 24l10 4-10 4z" fill="var(--illustration-crimson)" />
			<circle cx="50" cy="24" r="1.6" fill="var(--illustration-ink)" />

			{/* Waves */}
			<g fill="none" strokeLinecap="round" strokeLinejoin="round">
				<path
					d="M8 62c6-5 12-5 18 0s12 5 18 0 12-5 18 0 12 5 18 0"
					stroke="var(--illustration-pine)"
					strokeWidth="2.4"
				/>
				<path
					d="M4 72c6-5 12-5 18 0s12 5 18 0 12-5 18 0 12 5 18 0 8-4 14 0"
					stroke="var(--illustration-olive)"
					strokeWidth="2.2"
				/>
				<path
					d="M10 82c6-5 12-5 18 0s12 5 18 0 12-5 18 0 12 5 18 0"
					stroke="var(--illustration-pine)"
					strokeWidth="2"
				/>
			</g>
			<g stroke="var(--illustration-ochre)" strokeWidth="2.4" strokeLinecap="round">
				<path d="M62 60h6" />
				<path d="M66 68h7" />
				<path d="M61 76h5" />
			</g>

			{/* Birds */}
			<g fill="none" stroke="var(--illustration-ink)" strokeWidth="1.8" strokeLinecap="round">
				<path d="M16 30c2-2 4-2 6 0 2-2 4-2 6 0" />
				<path d="M30 20c1.6-1.6 3.2-1.6 4.8 0 1.6-1.6 3.2-1.6 4.8 0" />
			</g>
		</svg>
	);
}

export default Sea;
