import styles from './Emblem.module.css';
import {mergeClassNames} from './types';

export type EmblemTone = 'ink' | 'inverse' | 'mono' | 'mono-inverse' | 'accent';

type EmblemProps = {
	tone?: EmblemTone;
	/** Rendered square size; the emblem is always proportional (64-unit grid). */
	size?: number | string;
	className?: string;
};

/** The Portal emblem geometry — frozen, shared by the SVG print pack. */
const ARCH = 'M8 58V30a24 24 0 0 1 48 0v28h-8V30a16 16 0 0 0-32 0v28z';
const HALF_SUN = 'M24.8 44a7.2 7.2 0 0 1 14.4 0Z';
const RAYS = [
	'M32 16.6v6.4',
	'M23.6 20.2l3.4 5.2',
	'M40.4 20.2l-3.4 5.2',
	'M18.4 30.2l4.9 3.1',
	'M45.6 30.2l-4.9 3.1',
];

/**
 * «The Portal»: a classical archway with a half-sun rising on the horizon and
 * five fine rays. Inline vector, no ids, no fonts — identical to the print SVGs
 * in `public/brand/logo/`. Decorative by default; keep it beside the wordmark or
 * inside a link that carries the accessible name.
 */
export function Emblem({tone = 'ink', size = 40, className}: EmblemProps) {
	return (
		<svg
			className={mergeClassNames(styles.emblem, styles[tone], className)}
			width={size}
			height={size}
			viewBox="0 0 64 64"
			role="presentation"
			focusable="false"
			aria-hidden="true"
		>
			<path className={styles.wall} fill="currentColor" fillRule="evenodd" d={ARCH} />
			<path className={styles.sun} d={HALF_SUN} />
			<path className={styles.horizon} d="M16 44H48" fill="none" />
			<g className={styles.rays} fill="none">
				{RAYS.map((ray) => (
					<path key={ray} d={ray} />
				))}
			</g>
		</svg>
	);
}

export default Emblem;
