import {getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {DESTINATIONS} from '@/content/pages';
import {sectionIds} from '@/lib/site';
import {ArrowIcon, ArtPlate, Reveal, SectionHeading} from '@/components/ui';
import styles from './DestinationsPreview.module.css';

/**
 * Six destination cards. The heading statement carries the "all directions"
 * link; every card is a single localized link to its destination page.
 */
export default async function DestinationsPreview() {
	const t = await getTranslations('destinations');
	const pages = await getTranslations('destinationPages');

	return (
		<section id={sectionIds.destinations} className={`section ${styles.destinations}`}>
			<div className="container">
				<SectionHeading
					index={t('index')}
					label={t('label')}
					title={t('title')}
					accent={t('titleAccent')}
					intro={t('intro')}
				>
					<Link href="/destinations" className={`link-arrow ${styles.viewAll}`}>
						{t('viewAll')}
						<ArrowIcon direction="e" />
					</Link>
				</SectionHeading>

				<ul role="list" className={styles.grid}>
					{DESTINATIONS.map((destination, index) => (
						<li key={destination.slug} className={styles.cell}>
							<Reveal delay={index * 50} className={styles.reveal}>
								<Link
									href={`/destinations/${destination.slug}`}
									className={styles.card}
								>
									<div className={styles.plate}>
										<ArtPlate name={destination.art} className={styles.art} />
										<span className={`mono-label ${styles.index}`}>
											{String(index + 1).padStart(2, '0')}
										</span>
									</div>
									<div className={styles.body}>
										<div className={styles.titleRow}>
											<h3 className={styles.title}>
												{pages(`${destination.slug}.title`)}
											</h3>
											<ArrowIcon className={styles.arrow} />
										</div>
										<p className={styles.tagline}>
											{pages(`${destination.slug}.tagline`)}
										</p>
										<p className={styles.meta}>
											<span className={styles.metaLabel}>
												{t('seasonLabel')}
											</span>
											<span>{pages(`${destination.slug}.season`)}</span>
										</p>
									</div>
								</Link>
							</Reveal>
						</li>
					))}
				</ul>

				<p className={styles.note}>{t('note')}</p>
			</div>
		</section>
	);
}
