import {getTranslations} from 'next-intl/server';
import {Link} from '@/i18n/navigation';

/** Localized 404 — owned by the pages frontend workstream. */
export default async function NotFound() {
	const t = await getTranslations('notFound');

	return (
		<section className="container section">
			<p className="mono-label">{t('code')}</p>
			<h1 className="display">{t('title')}</h1>
			<p>{t('description')}</p>
			<Link className="btn btn--primary" href="/">
				{t('cta')}
			</Link>
			<Link className="btn btn--ghost" href="/tours">
				{t('secondary')}
			</Link>
		</section>
	);
}
