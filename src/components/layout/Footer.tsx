import {getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {mainNav, site} from '@/lib/site';
import {Icon, RubensMark} from '@/components/brand';
import ArrowIcon from '@/components/ui/ArrowIcon';
import LanguageSwitcher from '@/components/ui/LanguageSwitcher';
import styles from './Footer.module.css';

/**
 * Catalogue colophon: brand line, navigation, contacts, hours and socials over
 * hairline rules, then the legal row, language choice, credit and back-to-top.
 */
export default async function Footer() {
	const [t, common, a11y, nav] = await Promise.all([
		getTranslations('footer'),
		getTranslations('common'),
		getTranslations('a11y'),
		getTranslations('nav'),
	]);
	const year = new Date().getFullYear();

	return (
		<footer className={`on-ink ${styles.footer}`}>
			<div className={`container ${styles.inner}`}>
				<div className={styles.top}>
					<div className={styles.brandColumn}>
						<Link href="/" className={styles.brand} aria-label={common('brand')}>
							<RubensMark
								layout="lockup"
								size="md"
								wordmark={common('brand')}
								decorative
							/>
						</Link>
						<p className={styles.tagline}>{common('tagline')}</p>
						<p className={styles.description}>{t('description')}</p>
						<p className={styles.status}>{t('status')}</p>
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
							<li className={styles.contactItem}>
								<Icon name="phone" size={14} className={styles.icon} />
								<a href={`tel:${site.phone}`} className={styles.link}>
									{site.phoneDisplay}
								</a>
							</li>
							<li className={styles.contactItem}>
								<Icon name="phone" size={14} className={styles.icon} />
								<a href={`tel:${site.phoneCity}`} className={styles.link}>
									{site.phoneCityDisplay}
								</a>
							</li>
							<li className={styles.contactItem}>
								<Icon name="mail" size={14} className={styles.icon} />
								<a href={`mailto:${site.email}`} className={styles.link}>
									{site.email}
								</a>
							</li>
							<li className={`${styles.contactItem} ${styles.muted}`}>
								<Icon name="pin" size={14} className={styles.icon} />
								{t('addressShort')}
							</li>
						</ul>
					</div>

					<div className={styles.column}>
						<p className={styles.columnTitle}>{t('hoursLabel')}</p>
						<p className={styles.hours}>
							<Icon name="clock" size={14} className={styles.icon} />
							{t('hours')}
						</p>

						<p className={`${styles.columnTitle} ${styles.socialTitle}`}>
							{t('socialLabel')}
						</p>
						<ul className={styles.list} role="list">
							<li>
								<a
									href={site.instagram}
									target="_blank"
									rel="noopener noreferrer"
									className={`${styles.link} ${styles.socialLink}`}
								>
									<Icon name="instagram" size={14} className={styles.icon} />
									Instagram · {site.instagramHandle}
									<span className="sr-only"> ({common('external')})</span>
								</a>
							</li>
							<li>
								<a
									href={site.vk}
									target="_blank"
									rel="noopener noreferrer"
									className={`${styles.link} ${styles.socialLink}`}
								>
									<Icon name="vk" size={14} className={styles.icon} />
									VK · vk.ru/rubens_tour
									<span className="sr-only"> ({common('external')})</span>
								</a>
							</li>
						</ul>
					</div>
				</div>

				<div className={styles.legalRow}>
					<p className={styles.legalName}>{t('legalName')}</p>
					<Link href="/privacy" className={styles.legalLink}>
						{t('privacyLink')}
					</Link>
					<LanguageSwitcher variant="footer" />
				</div>

				<div className={styles.bottom}>
					<p>{t('rights', {year})}</p>
					<p className={styles.credit}>
						<span>{t('creditPrefix')}</span>{' '}
						<a
							href={site.creditBrandUrl}
							target="_blank"
							rel="noopener noreferrer"
							className={styles.creditLink}
						>
							{t('creditBrand')}
							<Icon name="external" size={11} className={styles.externalIcon} />
							<span className="sr-only"> ({common('external')})</span>
						</a>
						<span className={styles.separator} aria-hidden="true">
							·
						</span>
						<a
							href={site.creditAuthorUrl}
							target="_blank"
							rel="noopener noreferrer"
							className={styles.creditLink}
						>
							{t('creditAuthor')}
							<Icon name="external" size={11} className={styles.externalIcon} />
							<span className="sr-only"> ({common('external')})</span>
						</a>
					</p>
					<a href="#top" className={styles.toTop}>
						{t('backToTop')}
						<ArrowIcon size={11} direction="up" />
					</a>
				</div>
			</div>
		</footer>
	);
}
