import type {ReactNode} from 'react';
import Reveal from './Reveal';
import styles from './SectionHeading.module.css';

type SectionHeadingProps = {
	/** Two-digit section index, e.g. `03`. */
	index: string;
	/** Tiny uppercase section label, e.g. `Направления`. */
	label: string;
	title: string;
	/** Second half of the statement, rendered in the accent colour. */
	accent?: string;
	intro?: string;
	/** `stack` puts the meta line above the title instead of beside it. */
	align?: 'split' | 'stack';
	id?: string;
	children?: ReactNode;
};

/** Consistent section masthead: numbered index, label and display statement. */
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
					<span className={styles.index}>{index}</span>
					<span className={styles.rule} aria-hidden="true" />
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
