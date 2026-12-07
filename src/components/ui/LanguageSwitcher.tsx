'use client';

import {useLocale, useTranslations} from 'next-intl';
import {Link, usePathname} from '@/i18n/navigation';
import {localeNames, routing, type Locale} from '@/i18n/routing';
import styles from './LanguageSwitcher.module.css';

type LanguageSwitcherProps = {
	variant?: 'header' | 'panel' | 'footer';
	className?: string;
};

/**
 * RU / BE / EN switcher that keeps the visitor on the current page.
 * Every link carries `hrefLang`/`lang` for the target locale.
 */
export default function LanguageSwitcher({
	variant = 'header',
	className,
}: LanguageSwitcherProps) {
	const locale = useLocale() as Locale;
	const pathname = usePathname();
	const t = useTranslations('a11y');
	const variantClass =
		variant === 'panel' ? styles.panel : variant === 'footer' ? styles.footer : styles.header;

	return (
		<nav
			className={className ? `${styles.root} ${variantClass} ${className}` : `${styles.root} ${variantClass}`}
			aria-label={t('languageSwitcher')}
		>
			{routing.locales.map((item) => (
				<Link
					key={item}
					href={pathname || '/'}
					locale={item}
					hrefLang={item}
					lang={item}
					title={localeNames[item].native}
					className={styles.link}
					data-active={item === locale ? 'true' : 'false'}
					aria-current={item === locale ? 'true' : undefined}
				>
					{variant === 'panel' ? localeNames[item].native : localeNames[item].short}
				</Link>
			))}
		</nav>
	);
}
