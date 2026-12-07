import styles from './PassportStamp.module.css';
import {mergeClassNames, type IllustrationProps} from '../types';

type PassportStampProps = IllustrationProps & {
	/** Latin decorative label inside the stamp ring. */
	label?: string;
};

/**
 * A passport-stamp block: double frame, dashed ring, jet, stars and a small
 * uppercase place label. Purely decorative — the visible text is a brand label,
 * not content. Rotate it with the consumer's own class.
 */
export function PassportStamp({className, title, label = 'VOLKOVYSK'}: PassportStampProps) {
	return (
		<svg
			className={mergeClassNames(styles.svg, className)}
			viewBox="0 0 96 72"
			role={title ? 'img' : 'presentation'}
			aria-label={title}
			aria-hidden={title ? undefined : true}
			focusable="false"
		>
			<rect
				x="7"
				y="7"
				width="82"
				height="58"
				rx="3"
				fill="none"
				stroke="var(--illustration-crimson)"
				strokeWidth="2.2"
			/>
			<rect
				x="12"
				y="12"
				width="72"
				height="48"
				rx="2"
				fill="none"
				stroke="var(--illustration-crimson)"
				strokeWidth="1"
				strokeDasharray="2 2.6"
			/>
			<circle
				cx="48"
				cy="33"
				r="16.5"
				fill="none"
				stroke="var(--illustration-crimson)"
				strokeWidth="1.8"
			/>
			<circle
				cx="48"
				cy="33"
				r="13"
				fill="none"
				stroke="var(--illustration-crimson)"
				strokeWidth="1"
				strokeDasharray="1.4 2.4"
			/>
			<g transform="translate(48 33) rotate(-12)">
				<path
					d="M-12 1c3-4 10-6 17-4l7 2-1.5 2-7 1.5c-6 1.5-12 1.5-15.5-0.5z"
					fill="var(--illustration-crimson)"
				/>
				<path d="M-1-2 4-9l5 1-5 7z" fill="var(--illustration-crimson)" />
				<path d="M-1 2 4 9l5-1-5-7z" fill="var(--illustration-crimson)" />
			</g>
			<path
				d="M30 27 31.2 29.5 33.7 30.7 31.2 31.9 30 34.4 28.8 31.9 26.3 30.7 28.8 29.5Z"
				fill="var(--illustration-crimson)"
			/>
			<path
				d="M66 30 67.2 32.5 69.7 33.7 67.2 34.9 66 37.4 64.8 34.9 62.3 33.7 64.8 32.5Z"
				fill="var(--illustration-crimson)"
			/>
			<text
				className={styles.label}
				x="48"
				y="56.5"
				textAnchor="middle"
				fill="var(--illustration-crimson)"
			>
				{label}
			</text>
			<path
				d="M17 55h10M69 55h10"
				stroke="var(--illustration-crimson)"
				strokeWidth="1.6"
				strokeLinecap="round"
			/>
		</svg>
	);
}

export default PassportStamp;
