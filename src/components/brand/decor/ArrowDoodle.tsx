import styles from './ArrowDoodle.module.css';
import {mergeClassNames, type IllustrationProps} from '../types';

/**
 * Hand-drawn annotation arrow: a wobbly ink curve with a crimson start dot and
 * a sketchy arrowhead. Use it next to Caveat annotations, never as UI chrome.
 * Rotate/resize with the consumer's own class.
 */
export function ArrowDoodle({className, title}: IllustrationProps) {
	return (
		<svg
			className={mergeClassNames(styles.svg, className)}
			viewBox="0 0 120 60"
			role={title ? 'img' : 'presentation'}
			aria-label={title}
			aria-hidden={title ? undefined : true}
			focusable="false"
		>
			<path
				d="M6 46c22 2 36-4 54-12s38-12 49-8"
				fill="none"
				stroke="var(--illustration-ink)"
				strokeWidth="2.6"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
			<path
				d="M8 50c22 1 34-4 52-12s38-12 48-9"
				fill="none"
				stroke="var(--illustration-ink)"
				strokeWidth="1.1"
				strokeLinecap="round"
				opacity="0.35"
			/>
			<path
				d="M110 26l-10-5M110 26l-9 8"
				fill="none"
				stroke="var(--illustration-ink)"
				strokeWidth="2.6"
				strokeLinecap="round"
				strokeLinejoin="round"
			/>
			<circle cx="6" cy="46" r="2.8" fill="var(--illustration-crimson)" />
			<path
				d="M28 20 29 16.5 32.5 15.5 29 14.5 28 11 27 14.5 23.5 15.5 27 16.5Z"
				fill="var(--illustration-ochre)"
				stroke="var(--illustration-ink)"
				strokeWidth="1.2"
				strokeLinejoin="round"
			/>
		</svg>
	);
}

export default ArrowDoodle;
