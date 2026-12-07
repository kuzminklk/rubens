import {getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {mainNav, site} from '@/lib/site';

/**
 * Placeholder shell header — owned by the pages frontend workstream.
 * Keeps the base build green until the real Header lands.
 */
export default async function Header() {
	const t = await getTranslations();

	return (
		<header className="container">
			<Link href="/" aria-label={t('common.brandLatin')}>
				{t('common.brand')}
			</Link>
			<nav aria-label={t('a11y.mainNav')}>
				<ul>
					{mainNav.map((item) => (
						<li key={item.key}>
							<Link href={item.href}>{t(`nav.${item.key}`)}</Link>
						</li>
					))}
				</ul>
			</nav>
			<a href={`tel:${site.phone}`}>{site.phoneDisplay}</a>
		</header>
	);
}
