import {getTranslations} from 'next-intl/server';
import {sectionIds} from '@/lib/site';
import {SectionHeading} from '@/components/ui';
import {Plate} from '@/components/brand';
import {ART} from '@/content/art';
import styles from './Manifesto.module.css';

/**
 * Manifesto as a museum wall: wall text and signature on the left, a framed
 * Rubens self-portrait plate with its catalogue label on the right.
 */
export default async function Manifesto() {
	const t = await getTranslations('manifesto');

	return (
		<section id={sectionIds.manifesto} className={styles.manifesto}>
			<div className="container">
				<SectionHeading
					index={t('index')}
					label={t('label')}
					title={t('titleLine1')}
					accent={t('titleLine2')}
				/>

				<div className={styles.layout}>
					<div className={styles.copy}>
						<p className={styles.body1}>{t('body1')}</p>
						<p className={styles.body2}>{t('body2')}</p>

						<blockquote className={styles.aside}>{t('aside')}</blockquote>

						<footer className={styles.signature}>
							<span className={styles.signatureName}>{t('signature')}</span>
							<span className="label">{t('signatureRole')}</span>
						</footer>
					</div>

					<Plate
						art={ART['self-portrait']}
						ratio="3 / 4"
						credit
						alt=""
						sizes="(max-width: 54rem) 100vw, 34vw"
						className={styles.plate}
					/>
				</div>
			</div>
		</section>
	);
}
