import type {ReactNode} from 'react';
import Reveal from './Reveal';
import {toRoman} from './numerals';
import styles from './SectionHeading.module.css';

type SectionHeadingProps = {
	/** Catalogue number, e.g. `03`; numeric input is converted to Roman numerals. */
	index: string;
	/** Tiny uppercase section label. */
	label: string;
	title: string;
	/** Second, italic half of the statement. */
	accent?: string;
	intro?: string;
	/** `stack` puts the meta line above the title instead of beside it. */
	align?: 'split' | 'stack';
	id?: string;
	children?: ReactNode;
};

/** Catalogue section masthead: numeral, label, Prata statement, optional intro. */
export default function SectionHeading({
	index,
	label,
	title,
	accent,
	intro,
	align = 'split',
	id,
	children,
}: SectionHeadingProps) {
	return (
		<Reveal>
			<header
				id={id}
				className={align === 'stack' ? `${styles.head} ${styles.stack}` : styles.head}
			>
				<p className={styles.meta}>
					<span className={styles.numeral} aria-hidden="true">
						{toRoman(index)}
					</span>
					<span className={styles.metaRule} aria-hidden="true" />
					<span className={styles.label}>{label}</span>
				</p>
				<div className={styles.main}>
					<h2 className={styles.title}>
						{title}
						{accent ? (
							<>
								{' '}
								<span className={styles.accent}>{accent}</span>
							</>
						) : null}
					</h2>
					{intro ? <p className={styles.intro}>{intro}</p> : null}
					{children}
				</div>
			</header>
		</Reveal>
	);
}
