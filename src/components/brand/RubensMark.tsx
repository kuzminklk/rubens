import Emblem from './Emblem';
import styles from './RubensMark.module.css';
import {mergeClassNames} from './types';

export type RubensMarkLayout =
	| 'horizontal'
	| 'stacked'
	| 'wordmark'
	| 'emblem'
	// Backwards-compatible aliases from the previous brand layer:
	| 'lockup'
	| 'seal';
export type RubensMarkTone = 'ink' | 'inverse' | 'accent';
export type RubensMarkSize = 'sm' | 'md' | 'lg';

type RubensMarkProps = {
	/**
	 * `horizontal` (default primary lockup), `stacked`, `wordmark`, `emblem`.
	 * Legacy aliases: `lockup` → `stacked`, `seal` → `emblem`.
	 */
	layout?: RubensMarkLayout;
	/** `ink` on ivory/paper, `inverse` in black rooms, `accent` for rare red contexts. */
	tone?: RubensMarkTone;
	size?: RubensMarkSize;
	/** Wordmark text — the agency name is the only copy this component carries. */
	wordmark?: string;
	/** Catalogue microline under the rule (default true). */
	microline?: boolean;
	microlineText?: string;
	/** Hides the mark from assistive tech, e.g. inside a link that already has an aria-label. */
	decorative?: boolean;
	className?: string;
};

const LEGACY_LAYOUTS: Record<string, 'horizontal' | 'stacked' | 'wordmark' | 'emblem'> = {
	horizontal: 'horizontal',
	stacked: 'stacked',
	wordmark: 'wordmark',
	emblem: 'emblem',
	lockup: 'stacked',
	seal: 'emblem',
};

/**
 * «The Portal» lockup: the archway emblem beside (or above) the Prata wordmark,
 * a hairline rule and the catalogue microline. The wordmark is HTML text set in
 * the site's Prata webfont; the emblem is inline vector geometry (no ids, no
 * font dependency) and matches the print SVGs in `public/brand/logo/`.
 */
export function RubensMark({
	layout = 'horizontal',
	tone = 'ink',
	size = 'md',
	wordmark = 'РУБЕНС',
	microline = true,
	microlineText = 'VOLKOVYSK · SINCE 2012',
	decorative = false,
	className,
}: RubensMarkProps) {
	const resolved = LEGACY_LAYOUTS[layout] ?? 'horizontal';
	const showEmblem = resolved !== 'wordmark';
	const showWordmark = resolved !== 'emblem';
	const latin = !/[\u0400-\u04FF]/.test(wordmark);
	const layoutClass =
		resolved === 'horizontal'
			? styles.layoutHorizontal
			: resolved === 'stacked'
				? styles.layoutStacked
				: resolved === 'wordmark'
					? styles.layoutWordmark
					: styles.layoutEmblem;

	return (
		<span
			className={mergeClassNames(
				styles.mark,
				layoutClass,
				styles[tone],
				styles[size],
				className,
			)}
			data-layout={resolved}
			aria-hidden={decorative || undefined}
		>
			{showEmblem ? (
				<Emblem
					className={styles.emblemSize}
					tone={tone === 'inverse' ? 'inverse' : tone === 'accent' ? 'accent' : 'ink'}
					size={64}
				/>
			) : null}
			{showWordmark ? (
				<span className={styles.wordBlock}>
					<span
						className={mergeClassNames(
							styles.wordmark,
							latin ? styles.latin : styles.cyrillic,
						)}
					>
						{wordmark}
					</span>
					<span className={styles.rule} aria-hidden="true" />
					{microline ? <span className={styles.microline}>{microlineText}</span> : null}
				</span>
			) : null}
		</span>
	);
}

export default RubensMark;
