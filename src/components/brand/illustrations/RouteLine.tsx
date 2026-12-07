import styles from './RouteLine.module.css';
import {mergeClassNames, type IllustrationProps} from '../types';

type RouteLineProps = IllustrationProps & {
	/** Marches the dots slowly; only for decorative hero/section connectors. */
	animated?: boolean;
};

/**
 * A long dotted route with a crimson destination pin. Stretch it to any width
 * (it is 320×48 with `preserveAspectRatio` met) and use it between facts,
 * numbered sections or postcard cards.
 */
export function RouteLine({className, title, animated = false}: RouteLineProps) {
	return (
		<svg
			className={mergeClassNames(styles.svg, animated && styles.animated, className)}
			viewBox="0 0 320 28"
			role={title ? 'img' : 'presentation'}
			aria-label={title}
			aria-hidden={title ? undefined : true}
			focusable="false"
		>
			<path
				className={styles.route}
				d="M10 18c44-12 86 8 130-2s100-10 152 4"
				fill="none"
				stroke="var(--illustration-ink)"
				strokeWidth="2.2"
				strokeLinecap="round"
				strokeDasharray="0.1 9"
			/>
			<circle cx="10" cy="18" r="3.2" fill="var(--illustration-ochre)" />
			<circle cx="10" cy="18" r="1.2" fill="var(--illustration-ink)" />
			<path
				d="M292 3c-4.5 0-8 3-8 7 0 5 8 12 8 12s8-7 8-12c0-4-3.5-7-8-7z"
				fill="var(--illustration-crimson)"
				stroke="var(--illustration-ink)"
				strokeWidth="2"
				strokeLinejoin="round"
			/>
			<circle cx="292" cy="10" r="2.2" fill="var(--illustration-paper)" />
		</svg>
	);
}

export default RouteLine;
