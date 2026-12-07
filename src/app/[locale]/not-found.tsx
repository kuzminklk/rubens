import {getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {ArrowIcon, ArtPlate} from '@/components/ui';
import styles from './not-found.module.css';

/** Localized 404 — illustration, message and the two useful ways back. */
export default async function NotFound() {
	const [t, common] = await Promise.all([
		getTranslations('notFound'),
		getTranslations('common'),
	]);

	return (
		<section className={styles.wrap} aria-labelledby="not-found-title">
			<div className={`container ${styles.inner}`}>
				<div className={styles.copy}>
					<p className={styles.code}>{t('code')}</p>
					<h1 id="not-found-title" className={styles.title}>
						{t('title')}
					</h1>
					<p className={styles.description}>{t('description')}</p>
					<div className={styles.actions}>
						<Link href="/" className="btn btn--primary">
							{t('cta')}
							<ArrowIcon />
						</Link>
						<Link href="/tours" className="btn btn--outline">
							{t('secondary')}
							<ArrowIcon direction="e" />
						</Link>
					</div>
				</div>

				<div className={styles.art} aria-hidden="true">
					<ArtPlate name="compass" />
				</div>
			</div>
			<p className={styles.stamp} aria-hidden="true">
				{common('tagline')}
			</p>
		</section>
	);
}
