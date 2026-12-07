import {getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {ArrowIcon} from '@/components/ui';
import {MuseumCaption, Plate} from '@/components/brand';
import {ART} from '@/content/art';
import styles from './Hero.module.css';

/**
 * Gallery hero, treatment B: an ivory wall with the museum-scale headline and
 * wall text, then the Rubens landscape as a full-bleed painting plate in a
 * black room with its Latin catalogue caption.
 */
export default async function Hero() {
	const t = await getTranslations('hero');
	const common = await getTranslations('common');
	const art = ART.hero;

	return (
		<section className={styles.hero}>
			<div className={`container ${styles.wall}`}>
				<div className={styles.topline}>
					<p className={`label label--rule ${styles.eyebrow}`}>{t('eyebrow')}</p>
					<p className={`label ${styles.topMeta}`}>
						<span>{common('city')}</span>
						<span aria-hidden="true">·</span>
						<span>{common('since')}</span>
					</p>
				</div>

				<h1 id="hero-title" className={styles.title}>
					<span className={styles.titleLine1}>{t('titleLine1')}</span>{' '}
					<span className={styles.titleLine2}>{t('titleLine2')}</span>
				</h1>

				<div className={styles.foot}>
					<div className={styles.lead}>
						<p className={styles.description}>{t('description')}</p>
						<p className={styles.note}>{t('note')}</p>
					</div>

					<div className={styles.actions}>
						<Link href="/contact" className={`btn btn--circle btn--circle-lg ${styles.circle}`}>
							<span className={styles.circleLabel}>{t('primaryCta')}</span>
							<ArrowIcon size={14} />
						</Link>
						<Link href="/destinations" className={`link-arrow ${styles.secondary}`}>
							{t('secondaryCta')}
							<ArrowIcon size={14} />
						</Link>
					</div>
				</div>
			</div>

			<div className="on-ink">
				<Plate
					art={art}
					variant="full"
					ratio="2 / 1"
					priority
					sizes="100vw"
					caption={false}
					alt=""
					className={styles.roomPlate}
				/>
				<div className={`container ${styles.roomCaption}`}>
					<MuseumCaption art={art} />
					<span className="credit">{art.credit}</span>
				</div>
			</div>
		</section>
	);
}
