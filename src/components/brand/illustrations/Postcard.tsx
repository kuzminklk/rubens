import styles from './Postcard.module.css';
import {mergeClassNames, type IllustrationProps} from '../types';

/**
 * A blank postcard: ochre stamp, crimson postmark, three ruled address lines
 * and a handwritten message squiggle. Used as a hero collage piece and as the
 * "travel, not booking" motif on format cards.
 */
export function Postcard({className, title}: IllustrationProps) {
	return (
		<svg
			className={mergeClassNames(styles.svg, className)}
			viewBox="0 0 120 84"
			role={title ? 'img' : 'presentation'}
			aria-label={title}
			aria-hidden={title ? undefined : true}
			focusable="false"
		>
			<rect
				x="8"
				y="8"
				width="104"
				height="68"
				rx="2"
				fill="var(--illustration-paper)"
				stroke="var(--illustration-ink)"
				strokeWidth="2.6"
			/>
			<path d="M64 14v56" stroke="var(--illustration-ink)" strokeWidth="1.6" opacity="0.6" />

			{/* Handwritten message */}
			<path
				className={styles.hand}
				d="M16 28c6-4 12-3 16 1s10 4 14-1"
				fill="none"
				stroke="var(--illustration-ink)"
				strokeWidth="1.7"
				strokeLinecap="round"
			/>
			<path
				d="M16 38h38M16 46h30M16 54h34"
				stroke="var(--illustration-ink)"
				strokeWidth="1.4"
				strokeLinecap="round"
				opacity="0.55"
			/>

			{/* Address lines */}
			<path
				d="M74 34h30M74 43h30M74 52h22"
				stroke="var(--illustration-ink)"
				strokeWidth="1.8"
				strokeLinecap="round"
			/>

			{/* Stamp with perforated dashed edge */}
			<rect
				x="90"
				y="14"
				width="16"
				height="20"
				fill="var(--illustration-ochre)"
				stroke="var(--illustration-ink)"
				strokeWidth="1.8"
				strokeDasharray="1.6 1.8"
			/>
			<path
				d="M94 26 98 19l4 7z"
				fill="var(--illustration-crimson)"
				stroke="var(--illustration-ink)"
				strokeWidth="1.3"
				strokeLinejoin="round"
			/>
			<circle cx="98" cy="18" r="1" fill="var(--illustration-paper)" />

			{/* Postmark over the stamp */}
			<g className={styles.postmark}>
				<circle
					cx="86"
					cy="24"
					r="12.5"
					fill="none"
					stroke="var(--illustration-crimson)"
					strokeWidth="1.9"
				/>
				<circle
					cx="86"
					cy="24"
					r="9"
					fill="none"
					stroke="var(--illustration-crimson)"
					strokeWidth="1.1"
					strokeDasharray="1.6 2.2"
				/>
				<path
					d="M80 20c2 1 4 1 6 0M80 24c2 1 4 1 6 0M80 28c2 1 4 1 6 0"
					fill="none"
					stroke="var(--illustration-crimson)"
					strokeWidth="1.1"
					strokeLinecap="round"
				/>
			</g>
			<path
				d="M66 16c4-2 8-2 10 1M66 22c4-2 8-2 10 1"
				fill="none"
				stroke="var(--illustration-crimson)"
				strokeWidth="1.3"
				strokeLinecap="round"
			/>
		</svg>
	);
}

export default Postcard;
