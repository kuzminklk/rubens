import {getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {mainNav, site} from '@/lib/site';
import {RubensMark} from '@/components/brand';
import ArrowIcon from '@/components/ui/ArrowIcon';
import LanguageSwitcher from '@/components/ui/LanguageSwitcher';
import styles from './Footer.module.css';

/** Site footer: brand statement, navigation, contacts, hours, legal data, socials and credit. */
export default async function Footer() {
	const [t, common, a11y, nav] = await Promise.all([
		getTranslations('footer'),
		getTranslations('common'),
		getTranslations('a11y'),
		getTranslations('nav'),
	]);
	const year = new Date().getFullYear();

	return (
		<footer className={styles.footer}>
			<div className={`container ${styles.inner}`}>
				<div className={styles.top}>
					<div className={styles.brandColumn}>
						<Link
							href="/"
							className={styles.brand}
							aria-label={common('brand')}
						>
							<RubensMark
								layout="lockup"
								size="lg"
								wordmark={common('brand')}
								decorative
							/>
						</Link>
						<p className={styles.tagline}>{common('tagline')}</p>
						<p className={styles.description}>{t('description')}</p>
						<p className={styles.status}>
							<span className={styles.statusDot} aria-hidden="true" />
							{t('status')}
						</p>
					</div>

					<nav className={styles.column} aria-label={a11y('footerNav')}>
						<p className={styles.columnTitle}>{t('navLabel')}</p>
						<ul className={styles.list} role="list">
							{mainNav.map((item) => (
								<li key={item.key}>
									<Link href={item.href} className={styles.link}>
										{nav(item.key)}
									</Link>
								</li>
							))}
						</ul>
					</nav>

					<div className={styles.column}>
						<p className={styles.columnTitle}>{t('contactsLabel')}</p>
						<ul className={styles.list} role="list">
							<li>
								<a href={`tel:${site.phone}`} className={styles.link}>
									{site.phoneDisplay}
								</a>
							</li>
							<li>
								<a href={`tel:${site.phoneCity}`} className={styles.link}>
									{site.phoneCityDisplay}
								</a>
							</li>
							<li>
								<a href={`mailto:${site.email}`} className={styles.link}>
									{site.email}
								</a>
							</li>
							<li className={styles.muted}>{t('addressShort')}</li>
						</ul>
					</div>

					<div className={styles.column}>
						<p className={styles.columnTitle}>{t('hoursLabel')}</p>
						<p className={styles.hours}>{t('hours')}</p>

						<p className={`${styles.columnTitle} ${styles.socialTitle}`}>
							{t('socialLabel')}
						</p>
						<ul className={`${styles.list} ${styles.socialList}`} role="list">
							<li>
								<a
									href={site.instagram}
									target="_blank"
									rel="noopener noreferrer"
									className={styles.link}
								>
									Instagram · {site.instagramHandle}
									<span className="sr-only"> ({common('external')})</span>
								</a>
							</li>
							<li>
								<a
									href={site.vk}
									target="_blank"
									rel="noopener noreferrer"
									className={styles.link}
								>
									VK · vk.ru/rubens_tour
									<span className="sr-only"> ({common('external')})</span>
								</a>
							</li>
						</ul>
					</div>
				</div>

				<div className={styles.middle}>
					<ul className={styles.legal} role="list">
						<li className={styles.legalName}>{t('legalName')}</li>
						<li>
							<Link href="/privacy" className={styles.legalLink}>
								{t('privacyLink')}
							</Link>
						</li>
					</ul>

					<LanguageSwitcher variant="footer" />
				</div>

				<div className={styles.bottom}>
					<p className={styles.credit}>
						<span>{t('creditPrefix')}</span>{' '}
						<a
							href={site.creditBrandUrl}
							target="_blank"
							rel="noopener noreferrer"
							className={styles.creditLink}
						>
							{t('creditBrand')}
							<span className="sr-only"> ({common('external')})</span>
						</a>
						<span className={styles.creditSeparator} aria-hidden="true">
							·
						</span>
						<a
							href={site.creditAuthorUrl}
							target="_blank"
							rel="noopener noreferrer"
							className={styles.creditLink}
						>
							{t('creditAuthor')}
							<span className="sr-only"> ({common('external')})</span>
						</a>
					</p>

					<p className={styles.rights}>{t('rights', {year})}</p>

					<a href="#top" className={styles.toTop}>
						{t('backToTop')}
						<ArrowIcon size={12} direction="up" />
					</a>
				</div>
			</div>
		</footer>
	);
}
