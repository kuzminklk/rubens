import {getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {site} from '@/lib/site';
import styles from './CtaBand.module.css';

type CtaBandProps = {
	kicker?: string;
	title?: string;
	accent?: string;
	text?: string;
	note?: string;
	primaryLabel?: string;
	secondaryLabel?: string;
	/** Hides the «or call» phone line when the band sits next to other contact options. */
	showPhone?: boolean;
};

/** Black room closing the page: huge Prata statement, circular CTA, phone line. */
export default async function CtaBand({
	kicker,
	title,
	accent,
	text,
	note,
	primaryLabel,
	secondaryLabel,
	showPhone = true,
}: CtaBandProps) {
	const t = await getTranslations('ctaBand');

	const bandTitle = title ?? t('title');
	const bandAccent = accent ?? t('titleAccent');

	return (
		<section className={`on-ink ${styles.band}`} aria-labelledby="cta-title">
			<div className={`container ${styles.inner}`}>
				<div className={styles.copy}>
					<p className={styles.kicker}>{kicker ?? t('kicker')}</p>
					<h2 id="cta-title" className={styles.title}>
						{bandTitle}
						{bandAccent ? <span className={styles.accent}>{bandAccent}</span> : null}
					</h2>
					<p className={styles.text}>{text ?? t('text')}</p>
				</div>

				<div className={styles.side}>
					<Link
						href="/contact"
						className={`btn btn--circle btn--circle-lg ${styles.circle}`}
					>
						{primaryLabel ?? t('primary')}
					</Link>

					{showPhone ? (
						<a href={`tel:${site.phone}`} className={styles.phone}>
							<span className={styles.phoneLabel}>
								{secondaryLabel ?? t('secondary')}
							</span>
							<span className={styles.phoneNumber}>{site.phoneDisplay}</span>
						</a>
					) : null}

					<p className={styles.note}>{note ?? t('note')}</p>
				</div>
			</div>
		</section>
	);
}
