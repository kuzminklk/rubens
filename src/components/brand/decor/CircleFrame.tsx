import type {ReactNode} from 'react';
import styles from './CircleFrame.module.css';
import {mergeClassNames} from '../types';

type CircleFrameProps = {
	/** Content centred inside the circle — usually a link or a number. */
	children?: ReactNode;
	size?: 'sm' | 'md' | 'lg';
	/** Adds tick marks at the four compass points of the ring. */
	ticked?: boolean;
	className?: string;
};

/**
 * CANTO circular hairline frame: two concentric hairlines with optional tick
 * marks, sized fluidly but always perfectly round. Decorative container only —
 * the content it wraps stays fully accessible.
 */
export function CircleFrame({children, size = 'md', ticked = false, className}: CircleFrameProps) {
	return (
		<span
			className={mergeClassNames(
				styles.frame,
				styles[size],
				ticked && styles.ticked,
				className,
			)}
		>
			<span className={styles.inner}>{children}</span>
		</span>
	);
}

export default CircleFrame;
