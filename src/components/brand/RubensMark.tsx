import Seal from './Seal';
import styles from './RubensMark.module.css';
import {mergeClassNames} from './types';

export type RubensMarkLayout = 'wordmark' | 'lockup' | 'seal';
export type RubensMarkTone = 'ink' | 'inverse' | 'accent';
export type RubensMarkSize = 'sm' | 'md' | 'lg';

type RubensMarkProps = {
	/** `wordmark` = serif РУБЕНС + hairline rule; `lockup` = seal above wordmark; `seal` = seal only. */
	layout?: RubensMarkLayout;
	/** `ink` on ivory, `inverse` in black rooms, `accent` for stamped contexts. */
	tone?: RubensMarkTone;
	size?: RubensMarkSize;
	/** Wordmark text — the agency name is the only copy this component carries. */
	wordmark?: string;
	/** Shows the catalogue micro-line under the rule (default: true for wordmark/lockup). */
	microline?: boolean;
	/** Latin catalogue subtitle; override only for a different brand line. */
	microlineText?: string;
	/** Hides the mark from assistive tech, e.g. inside a link that already has an aria-label. */
	decorative?: boolean;
	className?: string;
};

/**
 * The Rubens wordmark: Prata all-caps «РУБЕНС» with wide tracking, a hairline
 * rule and the small catalogue line. The seal is the engraved R monogram used
 * by the header, footer, favicon and social cards.
 */
export function RubensMark({
	layout = 'wordmark',
	tone = 'ink',
	size = 'md',
	wordmark = 'РУБЕНС',
	microline = true,
	microlineText = 'VOLKOVYSK · SINCE 2012',
	decorative = false,
	className,
}: RubensMarkProps) {
	const showSeal = layout !== 'wordmark';
	const showWordmark = layout !== 'seal';
	const layoutClass =
		layout === 'wordmark'
			? styles.layoutWordmark
			: layout === 'lockup'
				? styles.layoutLockup
				: styles.layoutSeal;

	return (
		<span
			className={mergeClassNames(
				styles.mark,
				layoutClass,
				styles[tone],
				styles[size],
				className,
			)}
			aria-hidden={decorative || undefined}
		>
			{showSeal ? (
				<Seal
					tone={tone === 'inverse' ? 'inverse' : tone === 'accent' ? 'accent' : 'ink'}
					className={styles.sealSize}
					size={64}
				/>
			) : null}
			{showWordmark ? (
				<span className={styles.wordBlock}>
					<span className={styles.wordmark}>{wordmark}</span>
					<span className={styles.rule} aria-hidden="true" />
					{microline ? <span className={styles.microline}>{microlineText}</span> : null}
				</span>
			) : null}
		</span>
	);
}

export default RubensMark;
