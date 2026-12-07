import {getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {ART} from '@/content/art';
import {Emblem, Plate} from '@/components/brand';
import styles from './not-found.module.css';

/** Localized 404 — an empty gallery wall with the hero plate and two ways back. */
export default async function NotFound() {
	const t = await getTranslations('notFound');

	return (
		<section className={styles.wrap} aria-labelledby="not-found-title">
			<div className={`container ${styles.inner}`}>
				<div className={styles.plaque}>
					<Emblem size={44} className={styles.emblem} />
					<p className={styles.code}>{t('code')}</p>
					<h1 id="not-found-title" className={styles.title}>
						{t('title')}
					</h1>
					<p className={styles.description}>{t('description')}</p>
					<div className={styles.actions}>
						<Link href="/" className="btn btn--solid">
							{t('cta')}
						</Link>
						<Link href="/tours" className="link-arrow">
							{t('secondary')}
						</Link>
					</div>
				</div>

				<div className={styles.plateWrap}>
					<Plate
						art={ART.hero}
						ratio="16 / 9"
						priority
						credit
						sizes="(min-width: 1024px) 52vw, 100vw"
					/>
				</div>
			</div>
		</section>
	);
}
