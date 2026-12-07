import {getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {sectionIds} from '@/lib/site';
import {ArrowIcon, SectionHeading} from '@/components/ui';
import {Plate} from '@/components/brand';
import {ART} from '@/content/art';
import styles from './Local.module.css';

type Place = {
	name: string;
	text: string;
};

/**
 * Black room for the region: Napoleon Orda's Hniezno lithograph as a plate in
 * ivory hairlines, with the three nearby places as catalogue rows and a quiet
 * circular CTA to the excursions page.
 */
export default async function Local() {
	const t = await getTranslations('local');
	const places = t.raw('places') as Place[];

	return (
		<section id={sectionIds.local} className={`on-ink ${styles.local}`}>
			<div className="container">
				<SectionHeading
					index={t('index')}
					label={t('label')}
					title={t('title')}
					accent={t('titleAccent')}
					intro={t('intro')}
				/>

				<div className={styles.layout}>
					<Plate
						art={ART.local}
						variant="room"
						credit
						alt=""
						sizes="(max-width: 58rem) 100vw, 55vw"
						className={styles.plate}
					/>

					<div className={styles.copy}>
						<p className={styles.body}>{t('body')}</p>

						<ol role="list" className={styles.places}>
							{places.map((place, index) => (
								<li key={place.name} className={styles.place}>
									<span className={styles.placeNum}>
										{String(index + 1).padStart(2, '0')}
									</span>
									<h3 className={styles.placeName}>{place.name}</h3>
									<p className={styles.placeText}>{place.text}</p>
								</li>
							))}
						</ol>

						<Link href="/excursions" className={`btn btn--circle ${styles.cta}`}>
							<span className={styles.ctaLabel}>{t('cta')}</span>
							<ArrowIcon size={14} />
						</Link>
						<p className={styles.note}>{t('note')}</p>
					</div>
				</div>
			</div>
		</section>
	);
}
