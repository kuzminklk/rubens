import styles from './Postmark.module.css';
import {mergeClassNames, type IllustrationProps} from '../types';

/**
 * A postmark: three cancellation waves and a double-ring stamp. Single-ink
 * crimson, so it can be stamped anywhere on parchment without extra palette
 * noise. Decorative; rotate it with the consumer's own class.
 */
export function Postmark({className, title}: IllustrationProps) {
	return (
		<svg
			className={mergeClassNames(styles.svg, className)}
			viewBox="0 0 96 56"
			role={title ? 'img' : 'presentation'}
			aria-label={title}
			aria-hidden={title ? undefined : true}
			focusable="false"
		>
			<g
				fill="none"
				stroke="var(--illustration-crimson)"
				strokeWidth="2.2"
				strokeLinecap="round"
			>
				<path d="M4 18c5-4 10-4 15 0s10 4 15 0 10-4 15 0 10 4 15 0" />
				<path d="M4 28c5-4 10-4 15 0s10 4 15 0 10-4 15 0 10 4 15 0" />
				<path d="M4 38c5-4 10-4 15 0s10 4 15 0 10-4 15 0 10 4 15 0" />
			</g>
			<circle
				cx="74"
				cy="28"
				r="17"
				fill="none"
				stroke="var(--illustration-crimson)"
				strokeWidth="2.2"
			/>
			<circle
				cx="74"
				cy="28"
				r="13.5"
				fill="none"
				stroke="var(--illustration-crimson)"
				strokeWidth="1"
				strokeDasharray="1.6 2.4"
			/>
			<path
				d="M74 20 75.6 26.4 82 28 75.6 29.6 74 36 72.4 29.6 66 28 72.4 26.4Z"
				fill="var(--illustration-crimson)"
			/>
			<circle cx="74" cy="28" r="2.2" fill="var(--illustration-paper)" />
			<circle cx="74" cy="28" r="1.1" fill="var(--illustration-crimson)" />
		</svg>
	);
}

export default Postmark;
