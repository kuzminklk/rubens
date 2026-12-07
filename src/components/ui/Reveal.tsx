import type {CSSProperties, ReactNode} from 'react';
import styles from './Reveal.module.css';

type RevealProps = {
	children: ReactNode;
	className?: string;
	/** Delay in milliseconds, kept for API compatibility with staggered grids. */
	delay?: number;
};

/**
 * Progressive-enhancement reveal: a CSS-only settle driven by the view
 * timeline. Content is visible by default — no JavaScript is involved, so
 * no-JS visitors, print and screenshots always see the full copy; browsers
 * without scroll-driven animations simply render the final state.
 */
export default function Reveal({children, className, delay = 0}: RevealProps) {
	return (
		<div
			className={className ? `${styles.reveal} ${className}` : styles.reveal}
			style={{'--reveal-delay': `${delay}ms`} as CSSProperties}
		>
			{children}
		</div>
	);
}
