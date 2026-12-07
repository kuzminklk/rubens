import styles from './Fleuron.module.css';
import {mergeClassNames} from './types';

export type FleuronTone = 'ink' | 'inverse' | 'gilt' | 'muted';

type FleuronProps = {
	/** Decorative engraved divider: hairline — lozenge — hairline. */
	tone?: FleuronTone;
	className?: string;
};

/**
 * Classical fleuron used as a section divider: two hairlines meeting a small
 * engraved lozenge. Purely decorative, no ids, currentColor-based.
 */
export function Fleuron({tone = 'muted', className}: FleuronProps) {
	return (
		<svg
			className={mergeClassNames(styles.fleuron, styles[tone], className)}
			viewBox="0 0 200 16"
			role="presentation"
			focusable="false"
			aria-hidden="true"
			preserveAspectRatio="xMidYMid meet"
		>
			<path className={styles.line} d="M0 8h84" />
			<path className={styles.line} d="M116 8h84" />
			<path className={styles.lozenge} d="M100 2.5 105.5 8 100 13.5 94.5 8Z" />
			<circle className={styles.dot} cx="100" cy="8" r="1.1" />
		</svg>
	);
}

export default Fleuron;
