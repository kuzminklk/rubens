import styles from './Bus.module.css';
import {mergeClassNames, type IllustrationProps} from '../types';

/**
 * Coach bus: pine body, paper windows, ochre roof luggage and a crimson case.
 * The Europe-by-bus / group-trip card motif.
 */
export function Bus({className, title}: IllustrationProps) {
	return (
		<svg
			className={mergeClassNames(styles.svg, className)}
			viewBox="0 0 96 96"
			role={title ? 'img' : 'presentation'}
			aria-label={title}
			aria-hidden={title ? undefined : true}
			focusable="false"
		>
			{/* Roof luggage */}
			<rect
				x="26"
				y="15"
				width="16"
				height="8"
				rx="1.5"
				fill="var(--illustration-ochre)"
				stroke="var(--illustration-ink)"
				strokeWidth="2"
			/>
			<rect
				x="46"
				y="17"
				width="12"
				height="6"
				rx="1.5"
				fill="var(--illustration-crimson)"
				stroke="var(--illustration-ink)"
				strokeWidth="2"
			/>
			<path
				d="M60 20h6"
				stroke="var(--illustration-ink)"
				strokeWidth="2"
				strokeLinecap="round"
			/>

			{/* Body */}
			<rect
				x="8"
				y="26"
				width="80"
				height="38"
				rx="8"
				fill="var(--illustration-pine)"
				stroke="var(--illustration-ink)"
				strokeWidth="2.6"
			/>

			{/* Destination board */}
			<rect
				x="18"
				y="30"
				width="26"
				height="5"
				rx="1"
				fill="var(--illustration-paper)"
				stroke="var(--illustration-ink)"
				strokeWidth="1.4"
			/>
			<path
				d="M21 32.5h6M30 32.5h9"
				stroke="var(--illustration-ink)"
				strokeWidth="1.2"
				strokeLinecap="round"
			/>

			{/* Windows + door */}
			<g fill="var(--illustration-paper)" stroke="var(--illustration-ink)" strokeWidth="2">
				<rect x="16" y="39" width="13" height="12" rx="2" />
				<rect x="33" y="39" width="13" height="12" rx="2" />
				<rect x="50" y="39" width="13" height="12" rx="2" />
				<rect x="70" y="38" width="11" height="25" rx="2" />
			</g>
			<path
				d="M75.5 37v27"
				stroke="var(--illustration-ink)"
				strokeWidth="1.4"
				opacity="0.7"
			/>

			{/* Livery stripe + lights */}
			<rect x="10" y="55" width="76" height="4" rx="2" fill="var(--illustration-ochre)" />
			<circle cx="83" cy="60" r="2.2" fill="var(--illustration-ochre)" />

			{/* Wheels */}
			<circle cx="27" cy="65" r="7.5" fill="var(--illustration-ink)" />
			<circle cx="69" cy="65" r="7.5" fill="var(--illustration-ink)" />
			<circle cx="27" cy="65" r="2.8" fill="var(--illustration-paper)" />
			<circle cx="69" cy="65" r="2.8" fill="var(--illustration-paper)" />
		</svg>
	);
}

export default Bus;
