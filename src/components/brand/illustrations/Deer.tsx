import styles from './Deer.module.css';
import {mergeClassNames, type IllustrationProps} from '../types';

/**
 * Deer: olive body, ink antlers, paper tail. The Belovezha Forest / nature
 * excursion motif.
 */
export function Deer({className, title}: IllustrationProps) {
	return (
		<svg
			className={mergeClassNames(styles.svg, className)}
			viewBox="0 0 96 96"
			role={title ? 'img' : 'presentation'}
			aria-label={title}
			aria-hidden={title ? undefined : true}
			focusable="false"
		>
			{/* Antlers */}
			<g fill="none" stroke="var(--illustration-ink)" strokeWidth="2.6" strokeLinecap="round">
				<path d="M37 16C35 9 31 5 25 3" />
				<path d="M35 11c-2-3-5-5-9-5" />
				<path d="M43 15c2-6 6-9 11-10" />
				<path d="M44 10c2-3 5-4 8-4" />
			</g>

			{/* Legs */}
			<g fill="var(--illustration-olive)" stroke="var(--illustration-ink)" strokeWidth="2.2">
				<rect x="33" y="67" width="7" height="21" rx="3" />
				<rect x="43" y="67" width="7" height="21" rx="3" />
				<rect x="61" y="67" width="7" height="21" rx="3" />
				<rect x="71" y="67" width="7" height="21" rx="3" />
			</g>
			<g fill="var(--illustration-ink)">
				<rect x="32" y="86" width="9" height="5" rx="2" />
				<rect x="42" y="86" width="9" height="5" rx="2" />
				<rect x="60" y="86" width="9" height="5" rx="2" />
				<rect x="70" y="86" width="9" height="5" rx="2" />
			</g>

			{/* Tail, body, neck */}
			<ellipse
				cx="77"
				cy="50"
				rx="4"
				ry="6.5"
				transform="rotate(24 77 50)"
				fill="var(--illustration-paper)"
				stroke="var(--illustration-ink)"
				strokeWidth="2"
			/>
			<path
				d="M27 57c0-9 9-14 22-14h13c9 0 15 4 15 12v18H27z"
				fill="var(--illustration-olive)"
				stroke="var(--illustration-ink)"
				strokeWidth="2.6"
				strokeLinejoin="round"
			/>
			<path
				d="M34 54c-3-8-4-17-1-23l11-4 5 5c-3 8-4 14-2 22z"
				fill="var(--illustration-olive)"
				stroke="var(--illustration-ink)"
				strokeWidth="2.4"
				strokeLinejoin="round"
			/>

			{/* Head, ear, eye, nose */}
			<ellipse
				cx="41"
				cy="25"
				rx="10"
				ry="7.5"
				fill="var(--illustration-olive)"
				stroke="var(--illustration-ink)"
				strokeWidth="2.4"
			/>
			<ellipse
				cx="31"
				cy="28"
				rx="5.5"
				ry="4.2"
				fill="var(--illustration-sand)"
				stroke="var(--illustration-ink)"
				strokeWidth="2"
			/>
			<ellipse cx="28.5" cy="27" rx="2.2" ry="1.7" fill="var(--illustration-ink)" />
			<path
				d="M46 17c4-4 8-3 8 1 0 3-4 5-7 4z"
				fill="var(--illustration-olive)"
				stroke="var(--illustration-ink)"
				strokeWidth="2"
				strokeLinejoin="round"
			/>
			<circle cx="38" cy="23" r="1.8" fill="var(--illustration-ink)" />
			<circle cx="38.5" cy="22.5" r="0.55" fill="var(--illustration-paper)" />

			{/* Ochre collar band */}
			<path
				d="M36 33c4 3 9 3 13 0"
				fill="none"
				stroke="var(--illustration-ochre)"
				strokeWidth="3"
				strokeLinecap="round"
			/>

			{/* Ground */}
			<path
				d="M12 89h72"
				stroke="var(--illustration-ink)"
				strokeWidth="1.6"
				strokeLinecap="round"
				opacity="0.4"
			/>
			<g
				fill="none"
				stroke="var(--illustration-pine)"
				strokeWidth="1.8"
				strokeLinecap="round"
			>
				<path d="M16 92c0-3 1-5 3-6M19 92c0-2 2-4 4-5M80 92c0-3-1-5-3-6" />
			</g>
		</svg>
	);
}

export default Deer;
