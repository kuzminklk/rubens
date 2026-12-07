import {getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {site} from '@/lib/site';
import ArrowIcon from './ArrowIcon';
import styles from './CtaBand.module.css';

type CtaBandProps = {
	kicker?: string;
	title?: string;
	accent?: string;
	text?: string;
	note?: string;
	primaryLabel?: string;
	secondaryLabel?: string;
	/** Hides the «or call» phone link when the band sits next to other contact options. */
	showPhone?: boolean;
};

/** Dark closing call-to-action band used at the bottom of every inner page. */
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
	const [t, common] = await Promise.all([
		getTranslations('ctaBand'),
		getTranslations('common'),
	]);

	const bandTitle = title ?? t('title');
	const bandAccent = accent ?? t('titleAccent');

	return (
		<section className={`on-ink ${styles.band}`} aria-labelledby="cta-title">
			<div className={`container ${styles.inner}`}>
				<div className={styles.copy}>
					<p className={styles.kicker}>{kicker ?? t('kicker')}</p>
					<h2 id="cta-title" className={styles.title}>
						{bandTitle}
						{bandAccent ? (
							<>
								{' '}
								<span className={styles.titleAccent}>{bandAccent}</span>
							</>
						) : null}
					</h2>
					<p className={styles.text}>{text ?? t('text')}</p>
				</div>

				<div className={styles.side}>
					<div className={styles.actions}>
						<Link href="/contact" className={`btn btn--primary ${styles.primary}`}>
							{primaryLabel ?? t('primary')}
							<ArrowIcon />
						</Link>
						{showPhone ? (
							<a href={`tel:${site.phone}`} className={styles.secondary}>
								{secondaryLabel ?? t('secondary')}
								<span className={styles.secondaryNumber}>
									{site.phoneDisplay}
								</span>
							</a>
						) : null}
					</div>
					<p className={styles.note}>{note ?? t('note')}</p>
					<p className={styles.since}>
						<span className="sr-only">{common('brand')}</span>
						{common('since')}
					</p>
				</div>
			</div>
		</section>
	);
}
