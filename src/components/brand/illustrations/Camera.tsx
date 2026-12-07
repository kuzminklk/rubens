import styles from './Camera.module.css';
import {mergeClassNames, type IllustrationProps} from '../types';

/**
 * Camera with a crimson neck strap and two freshly printed photographs behind
 * it — the "excursions / memories" card motif.
 */
export function Camera({className, title}: IllustrationProps) {
	return (
		<svg
			className={mergeClassNames(styles.svg, className)}
			viewBox="0 0 96 96"
			role={title ? 'img' : 'presentation'}
			aria-label={title}
			aria-hidden={title ? undefined : true}
			focusable="false"
		>
			{/* Prints behind the body */}
			<g transform="rotate(14 82 46)">
				<rect
					x="72"
					y="36"
					width="18"
					height="15"
					fill="var(--illustration-paper)"
					stroke="var(--illustration-ink)"
					strokeWidth="1.8"
				/>
				<path d="M75 47l4-5 3 3 3-4 4 6z" fill="var(--illustration-olive)" />
			</g>
			<g transform="rotate(-10 14 40)">
				<rect
					x="4"
					y="32"
					width="16"
					height="13"
					fill="var(--illustration-paper)"
					stroke="var(--illustration-ink)"
					strokeWidth="1.8"
				/>
				<circle cx="12" cy="40" r="3.4" fill="var(--illustration-ochre)" />
			</g>

			{/* Neck strap */}
			<path
				d="M20 36C10 30 9 17 20 11M76 36c10-6 11-19 0-25"
				fill="none"
				stroke="var(--illustration-crimson)"
				strokeWidth="3"
				strokeLinecap="round"
			/>

			{/* Body */}
			<rect
				x="13"
				y="30"
				width="70"
				height="46"
				rx="6"
				fill="var(--illustration-pine)"
				stroke="var(--illustration-ink)"
				strokeWidth="2.6"
			/>
			<rect
				x="26"
				y="23"
				width="18"
				height="8"
				rx="2"
				fill="var(--illustration-pine)"
				stroke="var(--illustration-ink)"
				strokeWidth="2.2"
			/>
			<rect
				x="63"
				y="24"
				width="11"
				height="6"
				rx="1.5"
				fill="var(--illustration-ochre)"
				stroke="var(--illustration-ink)"
				strokeWidth="1.8"
			/>

			{/* Lens */}
			<circle
				cx="48"
				cy="53"
				r="16"
				fill="var(--illustration-paper)"
				stroke="var(--illustration-ink)"
				strokeWidth="2.6"
			/>
			<circle
				cx="48"
				cy="53"
				r="12.5"
				fill="none"
				stroke="var(--illustration-ink)"
				strokeWidth="1.2"
				strokeDasharray="1.6 2.4"
			/>
			<circle
				cx="48"
				cy="53"
				r="10"
				fill="var(--illustration-sky)"
				stroke="var(--illustration-ink)"
				strokeWidth="2"
			/>
			<circle cx="44.5" cy="49" r="3.2" fill="var(--illustration-paper)" />
			<path
				d="M53 60a8 8 0 0 1-9-4"
				fill="none"
				stroke="var(--illustration-paper)"
				strokeWidth="1.6"
				strokeLinecap="round"
			/>

			{/* Details */}
			<circle cx="24" cy="38" r="2.2" fill="var(--illustration-crimson)" />
			<path
				d="M22 66h12M68 66h12"
				stroke="var(--illustration-ink)"
				strokeWidth="1.6"
				strokeLinecap="round"
				opacity="0.6"
			/>
		</svg>
	);
}

export default Camera;
