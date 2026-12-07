import {getTranslations, setRequestLocale} from 'next-intl/server';
import type {Locale} from '@/i18n/routing';
import {Link} from '@/i18n/navigation';

type HomePageProps = {params: Promise<{locale: string}>};

/** Placeholder home page — owned by the home frontend workstream. */
export default async function HomePage({params}: HomePageProps) {
	const {locale} = await params;
	setRequestLocale(locale as Locale);
	const t = await getTranslations();

	return (
		<section className="container section">
			<p className="eyebrow">{t('hero.eyebrow')}</p>
			<h1 className="hero-title">
				{t('hero.titleLine1')} {t('hero.titleLine2')}
			</h1>
			<p>{t('hero.description')}</p>
			<Link className="btn btn--primary" href="/contact">
				{t('hero.primaryCta')}
			</Link>
		</section>
	);
}
