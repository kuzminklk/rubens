import {getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';
import {site} from '@/lib/site';

/**
 * Placeholder shell footer — owned by the pages frontend workstream.
 * Keeps the base build green until the real Footer lands.
 */
export default async function Footer() {
	const t = await getTranslations();
	const year = new Date().getFullYear();

	return (
		<footer className="container">
			<p>{t('footer.description')}</p>
			<a href={`tel:${site.phone}`}>{site.phoneDisplay}</a>
			<a href={`mailto:${site.email}`}>{site.email}</a>
			<Link href="/privacy">{t('footer.privacyLink')}</Link>
			<p>{t('footer.rights', {year})}</p>
		</footer>
	);
}
