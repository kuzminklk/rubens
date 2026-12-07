import {getTranslations} from 'next-intl/server';
import {sectionIds} from '@/lib/site';
import {SectionHeading} from '@/components/ui';
import {ArrowDoodle, CircleFrame, Deer} from './BrandArt';
import styles from './Manifesto.module.css';

/**
 * Manifesto: the agency's editorial statement — a small Volkovysk office
 * with a wide world on its doorstep.
 */
export default async function Manifesto() {
	const t = await getTranslations('manifesto');

	return (
		<section id={sectionIds.manifesto} className={`section ${styles.manifesto}`}>
			<div className="container">
				<SectionHeading
					index={t('index')}
					label={t('label')}
					title={t('titleLine1')}
					accent={t('titleLine2')}
				/>

				<div className={styles.layout}>
					<div className={styles.body}>
						<p className={styles.body1}>{t('body1')}</p>
						<p className={styles.body2}>{t('body2')}</p>

						<footer className={styles.signature}>
							<span className={`script ${styles.signatureName}`}>{t('signature')}</span>
							<span className="mono-label">{t('signatureRole')}</span>
						</footer>
					</div>

					<aside className={styles.aside}>
						<CircleFrame size="lg" ticked className={styles.plate}>
							<Deer className={styles.deer} />
						</CircleFrame>
						<p className={`script ${styles.asideText}`}>{t('aside')}</p>
						<ArrowDoodle className={styles.doodle} />
					</aside>
				</div>
			</div>
		</section>
	);
}
