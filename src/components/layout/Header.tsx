'use client';

import {useCallback, useEffect, useState} from 'react';
import {useTranslations} from 'next-intl';
import {Link, usePathname} from '@/i18n/navigation';
import {mainNav, site} from '@/lib/site';
import {Icon, RubensMark} from '@/components/brand';
import LanguageSwitcher from '@/components/ui/LanguageSwitcher';
import MobileMenu from '@/components/ui/MobileMenu';
import styles from './Header.module.css';

const MENU_ID = 'site-menu';

/**
 * Gallery header: serif wordmark over a hairline rule, small-caps catalogue
 * navigation, circular language switcher, phone as a catalogue line and the
 * accessible mobile-menu trigger.
 */
export default function Header() {
	const t = useTranslations();
	const pathname = usePathname();
	const [open, setOpen] = useState(false);
	const [scrolled, setScrolled] = useState(false);

	const closeMenu = useCallback(() => setOpen(false), []);

	useEffect(() => {
		const onScroll = () => setScrolled(window.scrollY > 8);
		onScroll();
		window.addEventListener('scroll', onScroll, {passive: true});
		return () => window.removeEventListener('scroll', onScroll);
	}, []);

	const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);

	return (
		<header
			id="top"
			className={styles.header}
			data-scrolled={scrolled ? 'true' : 'false'}
			data-open={open ? 'true' : 'false'}
		>
			<div className={styles.inner}>
				<Link
					href="/"
					className={styles.brand}
					aria-label={t('common.brand')}
					onClick={closeMenu}
				>
					<RubensMark
						layout="horizontal"
						size="md"
						wordmark={t('common.brand')}
						microline
						decorative
						className={styles.brandWide}
					/>
					<RubensMark
						layout="horizontal"
						size="md"
						wordmark={t('common.brand')}
						microline={false}
						decorative
						className={styles.brandNarrow}
					/>
				</Link>

				<nav className={styles.nav} aria-label={t('a11y.mainNav')}>
					<ul className={styles.navList} role="list">
						{mainNav.map((item) => {
							const active = isActive(item.href);
							return (
								<li key={item.key}>
									<Link
										href={item.href}
										className={styles.navLink}
										data-active={active ? 'true' : 'false'}
										aria-current={active ? 'page' : undefined}
									>
										{t(`nav.${item.key}`)}
									</Link>
								</li>
							);
						})}
					</ul>
				</nav>

				<div className={styles.actions}>
					<LanguageSwitcher className={styles.languages} />

					<span className={styles.verticalRule} aria-hidden="true" />

					<a
						href={`tel:${site.phone}`}
						className={styles.phone}
						aria-label={`${t('nav.phoneLabel')}: ${site.phoneDisplay}`}
					>
						<Icon name="phone" size={20} className={styles.phoneIcon} />
						<span className={styles.phoneText}>
							<span className={styles.phoneNumber}>{site.phoneDisplay}</span>
							<span className={styles.phoneLabel}>{site.cityRu}</span>
						</span>
					</a>

					<button
						type="button"
						className={styles.toggle}
						aria-expanded={open}
						aria-controls={MENU_ID}
						aria-label={open ? t('a11y.closeMenu') : t('a11y.openMenu')}
						onClick={() => setOpen((value) => !value)}
					>
						<Icon name={open ? 'close' : 'menu'} size={18} />
					</button>
				</div>
			</div>

			<MobileMenu open={open} onClose={closeMenu} id={MENU_ID} />
		</header>
	);
}
