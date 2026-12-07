import {getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {sectionIds} from '@/lib/site';
import {ArrowIcon} from '@/components/ui';
import {Bird, Deer, Mountains, Postmark} from './BrandArt';
import styles from './Local.module.css';

type Place = {
	name: string;
	text: string;
};

/**
 * Local teaser: Volkovysk and its surroundings on an inverse ink surface.
 * The section is the home page's "stay close" counterpoint to the far-away
 * destinations above.
 */
export default async function Local() {
	const t = await getTranslations('local');
	const places = t.raw('places') as Place[];

	return (
		<section id={sectionIds.local} className={`on-ink ${styles.local}`}>
			<div className={`container ${styles.inner}`}>
				<header className={styles.head}>
					<p className={styles.meta}>
						<span className={styles.index}>{t('index')}</span>
						<span className={styles.rule} aria-hidden="true" />
						<span className={styles.label}>{t('label')}</span>
					</p>
					<div className={styles.headGrid}>
						<h2 className={styles.title}>
							{t('title')}
							<span className={styles.accent}> {t('titleAccent')}</span>
						</h2>
						<p className={styles.intro}>{t('intro')}</p>
					</div>
				</header>

				<div className={styles.layout}>
					<div className={styles.copy}>
						<p className={styles.body}>{t('body')}</p>
						<div className={styles.actions}>
							<Link href="/excursions" className={styles.cta}>
								{t('cta')}
								<ArrowIcon />
							</Link>
						</div>
						<p className={styles.note}>{t('note')}</p>
					</div>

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
				</div>

				<div className={styles.decor} aria-hidden="true">
					<div className={styles.decorPlate}>
						<Postmark className={styles.postmark} />
						<Mountains className={styles.mountains} />
						<Bird className={styles.bird} />
						<Deer className={styles.deer} />
					</div>
				</div>
			</div>
		</section>
	);
}
