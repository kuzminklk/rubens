import {notFound} from 'next/navigation';
import {setRequestLocale} from 'next-intl/server';
import type {Locale} from '@/i18n/routing';

/**
 * Catch-all for unknown routes inside a locale segment.
 *
 * Without this file Next.js falls back to the built-in English 404 document for
 * unmatched `/ru/...`, `/be/...`, `/en/...` URLs. Calling `notFound()` here
 * renders the localized `[locale]/not-found.tsx` inside the real locale layout
 * (header, footer, language and site chrome preserved) and keeps the 404 status.
 */
export default async function CatchAllPage({
	params,
}: {
	params: Promise<{locale: string; rest: string[]}>;
}) {
	const {locale} = await params;
	if (locale === 'ru' || locale === 'be' || locale === 'en') {
		setRequestLocale(locale as Locale);
	}
	notFound();
}
