import styles from './RubensMark.module.css';
import {mergeClassNames} from './types';

export type RubensMarkLayout = 'lockup' | 'wordmark' | 'seal';
export type RubensMarkTone = 'ink' | 'inverse' | 'accent';
export type RubensMarkSize = 'sm' | 'md' | 'lg';

type RubensMarkProps = {
	/** `lockup` = seal + wordmark, `wordmark` = type only, `seal` = monogram only. */
	layout?: RubensMarkLayout;
	/** `ink` on parchment, `inverse` on ink, `accent` for stamped/crimson contexts. */
	tone?: RubensMarkTone;
	size?: RubensMarkSize;
	/** Latin/Cyrillic wordmark text — the agency name is the only copy this component carries. */
	wordmark?: string;
	/** Hides the whole lockup from assistive tech, e.g. inside a link that already has an aria-label. */
	decorative?: boolean;
	className?: string;
};

/**
 * The Rubens lockup: a circular seal holding a custom R monogram whose leg ends
 * in an ochre route dot, paired with the chunky Unbounded wordmark.
 *
 * The monogram is pure geometry (no font, no SVG ids, no gradients), so it
 * renders identically before webfonts load, inside emails and in the generated
 * favicon/OG assets. Keep it in sync with scripts/generate-brand-assets.py.
 */
export function RubensMark({
	layout = 'lockup',
	tone = 'ink',
	size = 'md',
	wordmark = 'РУБЕНС',
	decorative = false,
	className,
}: RubensMarkProps) {
	const showSeal = layout !== 'wordmark';
	const showWordmark = layout !== 'seal';

	return (
		<span
			className={mergeClassNames(
				styles.mark,
				styles[layout],
				styles[tone],
				styles[size],
				className,
			)}
			aria-hidden={decorative || undefined}
		>
			{showSeal ? (
				<svg
					className={styles.seal}
					viewBox="0 0 64 64"
					role="presentation"
					focusable="false"
					aria-hidden="true"
				>
					<circle className={styles.ring} cx="32" cy="32" r="30" />
					<circle className={styles.ringDashed} cx="32" cy="32" r="26.6" />
					<g className={styles.monogram} transform="translate(2.4 -0.6)">
						<path d="M10 12h19v4H10z" />
						<path d="M17.5 12h6v37h-6z" />
						<path d="M9.5 45h19v4h-19z" />
						<path d="M23 12h9a14.5 14.5 0 0 1 0 29h-9v-6h8.5a8.5 8.5 0 0 0 0-17H23z" />
						<path className={styles.leg} d="M33.5 38.5 44.5 49" />
						<circle className={styles.dot} cx="46.5" cy="50" r="3.2" />
					</g>
				</svg>
			) : null}
			{showWordmark ? (
				<span className={styles.wordBlock}>
					<span className={styles.wordmark}>{wordmark}</span>
					<span className={styles.microline}>Volkovysk · Since 2012</span>
				</span>
			) : null}
		</span>
	);
}

export default RubensMark;
