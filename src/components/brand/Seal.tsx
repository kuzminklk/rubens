import styles from './Seal.module.css';
import {mergeClassNames} from './types';

export type SealTone = 'ink' | 'inverse' | 'accent';

type SealProps = {
	/** Rendered width; the seal is always circular. */
	size?: number | string;
	tone?: SealTone;
	className?: string;
};

/**
 * Engraved gallery seal: a double hairline ring holding the custom serif R
 * monogram, with a small gallery-red lozenge at the base. Pure geometry, no
 * fonts and no ids, so it is identical in the header, the favicon and the
 * generated social cards. Mirrored by scripts/generate-brand-assets.py.
 */
export function Seal({size = 40, tone = 'ink', className}: SealProps) {
	return (
		<svg
			className={mergeClassNames(styles.seal, styles[tone], className)}
			width={size}
			height={size}
			viewBox="0 0 64 64"
			role="presentation"
			focusable="false"
			aria-hidden="true"
		>
			<circle className={styles.ring} cx="32" cy="32" r="30" />
			<circle className={styles.ringInner} cx="32" cy="32" r="26.6" />
			<g className={styles.monogram} transform="translate(3.2 1.4) scale(0.88)">
				<path d="M10 12h19v4H10z" />
				<path d="M17.5 12h6v37h-6z" />
				<path d="M9.5 45h19v4h-19z" />
				<path d="M23 12h9a14.5 14.5 0 0 1 0 29h-9v-6h8.5a8.5 8.5 0 0 0 0-17H23z" />
				<path className={styles.leg} d="M33.5 38.5 44.5 49" />
			</g>
			<path className={styles.lozenge} d="M32 51.4 34.2 54 32 56.6 29.8 54Z" />
		</svg>
	);
}

export default Seal;
