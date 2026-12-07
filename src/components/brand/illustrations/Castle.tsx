import styles from './Castle.module.css';
import {mergeClassNames, type IllustrationProps} from '../types';

/**
 * Castle: sand walls, crimson roofs and a small ochre flag — the Mir / Nesvizh
 * excursion motif, deliberately stylised rather than an architectural drawing.
 */
export function Castle({className, title}: IllustrationProps) {
	return (
		<svg
			className={mergeClassNames(styles.svg, className)}
			viewBox="0 0 96 96"
			role={title ? 'img' : 'presentation'}
			aria-label={title}
			aria-hidden={title ? undefined : true}
			focusable="false"
		>
			{/* Sun + clouds */}
			<circle
				cx="80"
				cy="18"
				r="6.5"
				fill="var(--illustration-ochre)"
				stroke="var(--illustration-ink)"
				strokeWidth="2"
			/>
			<path
				d="M14 20c-4 0-6-2-5-5 1-2 4-3 6-1 1-3 6-4 8-1 2-1 5 1 4 3-1 2-4 4-7 4z"
				fill="var(--illustration-paper)"
				stroke="var(--illustration-ink)"
				strokeWidth="1.6"
				strokeLinejoin="round"
			/>

			{/* Wall */}
			<rect
				x="16"
				y="56"
				width="64"
				height="28"
				fill="var(--illustration-sand)"
				stroke="var(--illustration-ink)"
				strokeWidth="2.6"
			/>
			<g
				stroke="var(--illustration-ink)"
				strokeWidth="1"
				opacity="0.35"
				strokeLinecap="round"
			>
				<path d="M18 64h60M18 72h60M18 80h60" />
				<path d="M28 56v28M44 56v28M58 56v28M72 56v28" />
			</g>
			<path
				d="M16 56v-4h6v4h6v-4h6v4h6v-4h6v4h6v-4h6v4h6v-4h6v4h6v-4h6v8h-64z"
				fill="var(--illustration-sand)"
				stroke="var(--illustration-ink)"
				strokeWidth="2"
				strokeLinejoin="round"
			/>

			{/* Side towers */}
			<rect
				x="18"
				y="46"
				width="16"
				height="30"
				fill="var(--illustration-sand)"
				stroke="var(--illustration-ink)"
				strokeWidth="2.4"
			/>
			<path
				d="M16 47 26 32l10 15z"
				fill="var(--illustration-crimson)"
				stroke="var(--illustration-ink)"
				strokeWidth="2.2"
				strokeLinejoin="round"
			/>
			<rect
				x="62"
				y="46"
				width="16"
				height="30"
				fill="var(--illustration-sand)"
				stroke="var(--illustration-ink)"
				strokeWidth="2.4"
			/>
			<path
				d="M60 47 70 32l10 15z"
				fill="var(--illustration-crimson)"
				stroke="var(--illustration-ink)"
				strokeWidth="2.2"
				strokeLinejoin="round"
			/>

			{/* Central tower */}
			<rect
				x="39"
				y="34"
				width="18"
				height="42"
				fill="var(--illustration-sand)"
				stroke="var(--illustration-ink)"
				strokeWidth="2.4"
			/>
			<path
				d="M37 35 48 18l11 17z"
				fill="var(--illustration-crimson)"
				stroke="var(--illustration-ink)"
				strokeWidth="2.2"
				strokeLinejoin="round"
			/>
			<path
				d="M48 19V9"
				stroke="var(--illustration-ink)"
				strokeWidth="2"
				strokeLinecap="round"
			/>
			<path
				d="M48 9l9 3-9 3z"
				fill="var(--illustration-ochre)"
				stroke="var(--illustration-ink)"
				strokeWidth="1.6"
				strokeLinejoin="round"
			/>

			{/* Windows + gate */}
			<g fill="var(--illustration-ink)">
				<path d="M24 54c0-3 1.5-4 2.5-4s2.5 1 2.5 4v6h-5z" />
				<path d="M67 54c0-3 1.5-4 2.5-4s2.5 1 2.5 4v6h-5z" />
				<path d="M45 42c0-3 1.4-4 3-4s3 1 3 4v6h-6z" />
			</g>
			<path d="M41 84V70c0-7 14-7 14 0v14z" fill="var(--illustration-ink)" />
			<path d="M45 84V72c0-4 6-4 6 0v12z" fill="var(--illustration-sand)" />

			{/* Trees */}
			<g
				fill="var(--illustration-pine)"
				stroke="var(--illustration-ink)"
				strokeWidth="1.8"
				strokeLinejoin="round"
			>
				<path d="M8 84 12 72l4 12z" />
				<path d="M10 84v-6" stroke="var(--illustration-ink)" strokeWidth="2" />
				<path d="M84 84 88 72l4 12z" />
				<path d="M86 84v-6" stroke="var(--illustration-ink)" strokeWidth="2" />
			</g>
			<path
				d="M6 86h84"
				stroke="var(--illustration-ink)"
				strokeWidth="1.6"
				strokeLinecap="round"
				opacity="0.4"
			/>
		</svg>
	);
}

export default Castle;
