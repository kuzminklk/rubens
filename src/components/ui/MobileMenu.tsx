'use client';

import {useEffect, useRef} from 'react';
import {useTranslations} from 'next-intl';
import {Link} from '@/i18n/navigation';
import {Icon, RubensMark} from '@/components/brand';
import {mainNav, site} from '@/lib/site';
import ArrowIcon from './ArrowIcon';
import LanguageSwitcher from './LanguageSwitcher';
import styles from './MobileMenu.module.css';

type MobileMenuProps = {
	open: boolean;
	onClose: () => void;
	id: string;
};

const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI'];

/**
 * Full-height navigation plate for small screens. Locks page scroll, traps Tab
 * focus inside the panel, closes on Escape and restores focus on close.
 */
export default function MobileMenu({open, onClose, id}: MobileMenuProps) {
	const t = useTranslations();
	const common = useTranslations('common');
	const footer = useTranslations('footer');
	const a11y = useTranslations('a11y');
	const panelRef = useRef<HTMLDivElement>(null);

	useEffect(() => {
		if (!open) return;

		const panel = panelRef.current;
		const previouslyFocused = document.activeElement as HTMLElement | null;
		const getFocusable = () =>
			Array.from(
				panel?.querySelectorAll<HTMLElement>(
					'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])',
				) ?? [],
			);

		// The panel's `visibility` flips when the open state renders; focus only
		// after that frame so the browser does not silently reject the call on a
		// still-hidden element. Retry once in case styles are recomputed late.
		let frame = 0;
		let retry = 0;
		frame = window.requestAnimationFrame(() => {
			const first = getFocusable()[0];
			if (!first) return;
			first.focus();
			if (document.activeElement !== first) {
				retry = window.setTimeout(() => getFocusable()[0]?.focus(), 50);
			}
		});

		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key === 'Escape') {
				event.preventDefault();
				onClose();
				return;
			}
			if (event.key !== 'Tab') return;

			const focusable = getFocusable();
			if (focusable.length === 0) return;

			const first = focusable[0];
			const last = focusable[focusable.length - 1];
			if (event.shiftKey && document.activeElement === first) {
				event.preventDefault();
				last.focus();
			} else if (!event.shiftKey && document.activeElement === last) {
				event.preventDefault();
				first.focus();
			}
		};

		const previousOverflow = document.body.style.overflow;
		document.body.style.overflow = 'hidden';
		document.addEventListener('keydown', onKeyDown);

		const desktop = window.matchMedia('(min-width: 1120px)');
		const onBreakpoint = (event: MediaQueryListEvent) => {
			if (event.matches) onClose();
		};
		desktop.addEventListener('change', onBreakpoint);

		return () => {
			window.cancelAnimationFrame(frame);
			window.clearTimeout(retry);
			document.removeEventListener('keydown', onKeyDown);
			desktop.removeEventListener('change', onBreakpoint);
			document.body.style.overflow = previousOverflow;
			previouslyFocused?.focus();
		};
	}, [open, onClose]);

	return (
		<div
			id={id}
			ref={panelRef}
			className={styles.panel}
			data-open={open ? 'true' : 'false'}
			aria-hidden={!open}
			inert={!open}
			role="dialog"
			aria-modal="true"
			aria-label={common('menu')}
		>
			<div className={styles.inner}>
				<header className={styles.panelHead}>
					<RubensMark
						layout="horizontal"
						size="sm"
						wordmark={common('brand')}
						microline={false}
						decorative
					/>
					<span className={styles.panelHeadRule} aria-hidden="true" />
				</header>

				<nav aria-label={a11y('mainNav')} className={styles.nav}>
					<ul className={styles.navList} role="list">
						{mainNav.map((item, index) => (
							<li key={item.key}>
								<Link href={item.href} className={styles.navLink} onClick={onClose}>
									<span className={styles.navIndex} aria-hidden="true">
										{ROMAN[index] ?? String(index + 1).padStart(2, '0')}
									</span>
									<span className={styles.navLabel}>
										{t(`nav.${item.key}`)}
									</span>
									<ArrowIcon
										size={18}
										direction="e"
										className={styles.navArrow}
									/>
								</Link>
							</li>
						))}
					</ul>
				</nav>

				<div className={styles.foot}>
					<Link href="/contact" className={styles.cta} onClick={onClose}>
						<span>{common('ctaSelect')}</span>
						<span className={styles.ctaCircle} aria-hidden="true">
							<ArrowIcon size={18} />
						</span>
					</Link>

					<div className={styles.contact}>
						<a href={`tel:${site.phone}`} className={styles.phone}>
							{site.phoneDisplay}
						</a>
						<a href={`mailto:${site.email}`} className={styles.email}>
							{site.email}
						</a>
						<p className={styles.hours}>
							<span className={styles.hoursLabel}>{footer('hoursLabel')}</span>
							{footer('hours')}
						</p>
					</div>

					<div className={styles.locales}>
						<p className={styles.localesLabel}>
							<Icon name="globe" size={16} />
							{footer('languageLabel')}
						</p>
						<LanguageSwitcher variant="panel" />
					</div>
				</div>
			</div>
		</div>
	);
}
