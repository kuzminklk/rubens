'use client';

import {useCallback, useEffect, useState} from 'react';
import {useTranslations} from 'next-intl';
import {Link, usePathname} from '@/i18n/navigation';
import {mainNav, site} from '@/lib/site';
import {RubensMark} from '@/components/brand';
import LanguageSwitcher from '@/components/ui/LanguageSwitcher';
import MobileMenu from '@/components/ui/MobileMenu';
import styles from './Header.module.css';

const MENU_ID = 'site-menu';

function PhoneIcon({className}: {className?: string}) {
	return (
		<svg
			className={className}
			width="15"
			height="15"
			viewBox="0 0 16 16"
			fill="none"
			aria-hidden="true"
			focusable="false"
		>
			<path
				d="M3.2 2.2h2.3l1 2.6-1.5 1.1a9.7 9.7 0 0 0 4.1 4.1l1.1-1.5 2.6 1v2.3c0 .7-.6 1.2-1.3 1.1A12.6 12.6 0 0 1 2.1 3.5c-.1-.7.4-1.3 1.1-1.3Z"
				stroke="currentColor"
				strokeWidth="1"
				strokeLinejoin="round"
			/>
		</svg>
	);
}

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
						layout="wordmark"
						size="md"
						wordmark={t('common.brand')}
						microline={false}
						decorative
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
						<PhoneIcon className={styles.phoneIcon} />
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
						<span className={styles.toggleBar} aria-hidden="true" />
						<span className={styles.toggleBar} aria-hidden="true" />
					</button>
				</div>
			</div>

			<MobileMenu open={open} onClose={closeMenu} id={MENU_ID} />
		</header>
	);
}
