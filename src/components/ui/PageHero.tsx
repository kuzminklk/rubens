import type {ReactNode} from 'react';
import Breadcrumbs, {type Crumb} from './Breadcrumbs';
import styles from './PageHero.module.css';

type PageHeroProps = {
	/** Tiny uppercase context line above the title. */
	eyebrow?: string;
	title: string;
	/** Second half of the display title, rendered on its own line in the accent colour. */
	accent?: string;
	lead?: string;
	/** Short facts or notes shown beside the lead. */
	aside?: ReactNode;
	breadcrumbs?: Crumb[];
	/** Primary actions rendered below the lead. */
	children?: ReactNode;
};

/** Shared inner-page hero: breadcrumbs, eyebrow, one h1, lead and aside facts. */
export default function PageHero({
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
				</div>

				{eyebrow ? <p className={`eyebrow ${styles.eyebrow}`}>{eyebrow}</p> : null}

				<h1 id="page-title" className={styles.title}>
					{title}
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
