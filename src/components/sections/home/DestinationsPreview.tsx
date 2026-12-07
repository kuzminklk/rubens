import {getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {DESTINATIONS, type DestinationSlug} from '@/content/pages';
import {sectionIds} from '@/lib/site';
import {ArrowIcon, Reveal, SectionHeading} from '@/components/ui';
import {MuseumCaption, Plate} from '@/components/brand';
import {ART, type ArtId} from '@/content/art';
import styles from './DestinationsPreview.module.css';

/** Which painting plate represents each destination. */
const DESTINATION_ART: Record<DestinationSlug, ArtId> = {
	turkey: 'turkey',
	egypt: 'egypt',
	poland: 'poland',
	georgia: 'georgia',
	'europe-by-bus': 'europe',
	belarus: 'belarus',
};

/**
 * Six destinations as gallery plates: catalogue number, painting, Prata title,
 * small-caps season meta and the Latin museum label. The whole card is one link.
 */
export default async function DestinationsPreview() {
	const t = await getTranslations('destinations');
	const pages = await getTranslations('destinationPages');

	return (
		<section id={sectionIds.destinations} className={styles.destinations}>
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
						<ArrowIcon size={14} direction="e" />
					</Link>
				</SectionHeading>

				<ul role="list" className={styles.grid}>
					{DESTINATIONS.map((destination, index) => {
						const art = ART[DESTINATION_ART[destination.slug]];

						return (
							<li key={destination.slug} className={styles.cell}>
								<Reveal delay={index * 50} className={styles.reveal}>
									<Link
										href={`/destinations/${destination.slug}`}
										className={styles.card}
									>
										<Plate
											art={art}
											ratio="4 / 3"
											number={String(index + 1).padStart(2, '0')}
											caption={false}
											alt=""
											sizes="(max-width: 40rem) 100vw, (max-width: 64rem) 50vw, 33vw"
											className={styles.plate}
										/>

										<div className={styles.body}>
											<div className={styles.titleRow}>
												<h3 className={styles.title}>
													{pages(`${destination.slug}.title`)}
												</h3>
												<ArrowIcon size={14} className={styles.arrow} />
											</div>
											<p className={styles.tagline}>
												{pages(`${destination.slug}.tagline`)}
											</p>
											<div className={styles.meta}>
												<span className="label">{t('seasonLabel')}</span>
												<span className={styles.season}>
													{pages(`${destination.slug}.season`)}
												</span>
											</div>
											<p className={styles.artCaption}>
												<MuseumCaption art={art} />
											</p>
										</div>
									</Link>
								</Reveal>
							</li>
						);
					})}
				</ul>

				<p className={styles.note}>{t('note')}</p>
			</div>
		</section>
	);
}
