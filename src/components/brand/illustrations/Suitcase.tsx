import styles from './Suitcase.module.css';
import {mergeClassNames, type IllustrationProps} from '../types';

type SuitcaseProps = IllustrationProps & {
	/** Gentle hover tilt; use only where the suitcase is an interactive accent. */
	animated?: boolean;
};

/**
 * Sticker-covered suitcase: crimson body, ochre straps, luggage tag and four
 * travel stickers (compass seal, star, pine label, ticket). One of the hero
 * collage anchors.
 */
export function Suitcase({className, title, animated = false}: SuitcaseProps) {
	return (
		<svg
			className={mergeClassNames(styles.svg, animated && styles.animated, className)}
			viewBox="0 0 96 96"
			role={title ? 'img' : 'presentation'}
			aria-label={title}
			aria-hidden={title ? undefined : true}
			focusable="false"
		>
			{/* Handle + luggage tag */}
			<path
				d="M36 31v-6c0-6 24-6 24 0v6"
				fill="none"
				stroke="var(--illustration-ink)"
				strokeWidth="2.6"
				strokeLinecap="round"
			/>
			<path
				d="M46 25c-1 5-4 7-7 9"
				fill="none"
				stroke="var(--illustration-ink)"
				strokeWidth="1.8"
				strokeLinecap="round"
			/>
			<g transform="rotate(16 58 33)">
				<rect
					x="51"
					y="28"
					width="15"
					height="10"
					rx="1.5"
					fill="var(--illustration-paper)"
					stroke="var(--illustration-ink)"
					strokeWidth="1.9"
				/>
				<circle cx="54" cy="31" r="1.1" fill="var(--illustration-ink)" />
				<path d="M57 33h6" stroke="var(--illustration-ink)" strokeWidth="1.2" />
			</g>

			{/* Body */}
			<rect
				x="12"
				y="30"
				width="72"
				height="50"
				rx="5"
				fill="var(--illustration-crimson)"
				stroke="var(--illustration-ink)"
				strokeWidth="2.6"
			/>
			<path d="M12 45h72" stroke="var(--illustration-ink)" strokeWidth="2" />
			<path d="M12 50h72" stroke="var(--illustration-ink)" strokeWidth="1.4" opacity="0.45" />

			{/* Ochre straps */}
			<rect
				x="25"
				y="30"
				width="8"
				height="50"
				fill="var(--illustration-ochre)"
				stroke="var(--illustration-ink)"
				strokeWidth="2.2"
			/>
			<rect
				x="63"
				y="30"
				width="8"
				height="50"
				fill="var(--illustration-ochre)"
				stroke="var(--illustration-ink)"
				strokeWidth="2.2"
			/>
			<path d="M25 62h8M63 62h8" stroke="var(--illustration-ink)" strokeWidth="2" />
			<rect x="28.5" y="60" width="1.6" height="2" fill="var(--illustration-ink)" />
			<rect x="66.5" y="60" width="1.6" height="2" fill="var(--illustration-ink)" />

			{/* Stickers */}
			<circle
				cx="42"
				cy="62"
				r="7.5"
				fill="var(--illustration-ochre)"
				stroke="var(--illustration-ink)"
				strokeWidth="2"
			/>
			<circle
				cx="42"
				cy="62"
				r="4.4"
				fill="none"
				stroke="var(--illustration-ink)"
				strokeWidth="1.1"
				strokeDasharray="1.6 2.2"
			/>
			<path
				d="M42 59.5 43 61.4 45 62 43 62.6 42 64.5 41 62.6 39 62 41 61.4Z"
				fill="var(--illustration-ink)"
			/>
			<path
				d="M61 37 62.7 41 67 42 62.7 43 61 47 59.3 43 55 42 59.3 41Z"
				fill="var(--illustration-paper)"
				stroke="var(--illustration-ink)"
				strokeWidth="1.7"
				strokeLinejoin="round"
			/>
			<path
				d="M54 66 60 55 66 66Z"
				fill="var(--illustration-pine)"
				stroke="var(--illustration-ink)"
				strokeWidth="1.8"
				strokeLinejoin="round"
			/>
			<g transform="rotate(-8 26 64)">
				<rect
					x="19"
					y="60"
					width="14"
					height="9"
					rx="1.2"
					fill="var(--illustration-paper)"
					stroke="var(--illustration-ink)"
					strokeWidth="1.7"
				/>
				<path d="M22 63.5h8M22 66h5" stroke="var(--illustration-ink)" strokeWidth="1.1" />
			</g>

			{/* Wheels + studs */}
			<circle cx="26" cy="83" r="4" fill="var(--illustration-ink)" />
			<circle cx="70" cy="83" r="4" fill="var(--illustration-ink)" />
			<circle cx="17" cy="35" r="1.4" fill="var(--illustration-ink)" />
			<circle cx="79" cy="35" r="1.4" fill="var(--illustration-ink)" />
		</svg>
	);
}

export default Suitcase;
