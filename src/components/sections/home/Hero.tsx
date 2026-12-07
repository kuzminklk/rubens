import {getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {sectionIds, site} from '@/lib/site';
import {ArrowIcon} from '@/components/ui';
import ScrollCueIcon from './ScrollCueIcon';
import {
	Bear,
	CompassSun,
	PassportStamp,
	PlaneLoop,
	Postcard,
	Sparkle,
	Suitcase,
} from './BrandArt';
import styles from './Hero.module.css';

/**
 * Landing hero: the editorial word-picture of the agency.
 * Server component; the collage is decorative and therefore hidden from
 * assistive technology — every fact it hints at is in the text.
 */
export default async function Hero() {
	const t = await getTranslations('hero');
	const common = await getTranslations('common');

	return (
		<section className={styles.hero}>
			<div className={`container ${styles.inner}`}>
				<div className={styles.topline}>
					<p className="eyebrow">{t('eyebrow')}</p>
					<p className={styles.topMeta}>
						<span className="mono-label">{common('city')}</span>
						<span className={styles.topDot} aria-hidden="true" />
						<span className="mono-label">{common('since')}</span>
					</p>
				</div>

				<h1
					id="hero-title"
					className={`hero-title ${styles.title}`}
					aria-label={`${t('titleLine1')} ${t('titleLine2')}`}
				>
					<span className={styles.titleLine}>{t('titleLine1')}</span>{' '}
					<span className={`${styles.titleLine} ${styles.titleLineOffset}`}>
						{t('titleLine2')}
					</span>
				</h1>

				<div className={styles.main}>
					<div className={styles.lead}>
						<p className={`script ${styles.note}`}>{t('note')}</p>
						<p className={styles.description}>{t('description')}</p>

						<div className={styles.actions}>
							<Link href="/contact" className="btn btn--primary">
								{t('primaryCta')}
								<ArrowIcon className={styles.btnIcon} />
							</Link>
							<Link href="/destinations" className="btn btn--outline">
								{t('secondaryCta')}
								<ArrowIcon className={styles.btnIcon} />
							</Link>
						</div>

						<div className={styles.leadFoot}>
							<div className={styles.contacts}>
								<a className={styles.contactLink} href={`tel:${site.phone}`}>
									{site.phoneDisplay}
								</a>
								<a className={styles.contactLink} href={`mailto:${site.email}`}>
									{site.email}
								</a>
							</div>

							<a
								className={styles.scroll}
								href={`#${sectionIds.manifesto}`}
								aria-label={t('scroll')}
							>
								<span aria-hidden="true">{t('scroll')}</span>
								<ScrollCueIcon className={styles.scrollIcon} />
							</a>
						</div>
					</div>

					<div className={styles.collage} aria-hidden="true">
						<CompassSun className={styles.sun} />
						<PlaneLoop className={styles.loop} />
						<Postcard className={styles.postcard} />
						<PassportStamp className={styles.passport} />
						<Bear className={styles.bear} />
						<Suitcase className={styles.suitcase} />
						<Sparkle className={styles.sparkle} />
						<p className={`stamp ${styles.stamp}`}>{t('stampText')}</p>
					</div>
				</div>
			</div>
		</section>
	);
}
