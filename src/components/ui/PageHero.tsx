import type {ReactNode} from 'react';
import Breadcrumbs, {type Crumb} from './Breadcrumbs';
import {toRoman} from './numerals';
import styles from './PageHero.module.css';

type PageHeroProps = {
	/** Catalogue number shown in the meta line, e.g. `II` (numeric input is converted). */
	numeral?: string;
	/** Tiny uppercase context line above the title. */
	eyebrow?: string;
	title: string;
	/** Second, italic line of the title. */
	accent?: string;
	lead?: string;
	/** Catalogue facts shown beside the lead. */
	aside?: ReactNode;
	breadcrumbs?: Crumb[];
	/** Actions rendered below the lead. */
	children?: ReactNode;
};

/** Gallery page head: catalogue path, numeral/eyebrow meta, huge Prata h1. */
export default function PageHero({
	numeral,
	eyebrow,
	title,
	accent,
	lead,
	aside,
	breadcrumbs,
	children,
}: PageHeroProps) {
	return (
		<section className={styles.hero} aria-labelledby="page-title">
			<div className="container">
				<div className={styles.top}>
					{breadcrumbs?.length ? <Breadcrumbs items={breadcrumbs} /> : null}
					<span className={styles.topRule} aria-hidden="true" />
				</div>

				{numeral || eyebrow ? (
					<p className={styles.meta}>
						{numeral ? (
							<span className={styles.numeral} aria-hidden="true">
								{toRoman(numeral)}
							</span>
						) : null}
						{numeral ? <span className={styles.metaRule} aria-hidden="true" /> : null}
						{eyebrow ? <span className={styles.eyebrow}>{eyebrow}</span> : null}
					</p>
				) : null}

				<h1 id="page-title" className={styles.title}>
					<span className={styles.titleText}>{title}</span>
					{accent ? (
						<>
							{' '}
							<span className={styles.accent}>{accent}</span>
						</>
					) : null}
				</h1>

				{lead || aside || children ? (
					<div className={styles.bottom}>
						<div className={styles.leadColumn}>
							{lead ? <p className={styles.lead}>{lead}</p> : null}
							{children ? <div className={styles.actions}>{children}</div> : null}
						</div>
						{aside ? <div className={styles.aside}>{aside}</div> : null}
					</div>
				) : null}
			</div>
		</section>
	);
}
