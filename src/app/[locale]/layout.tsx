import type {Metadata, Viewport} from 'next';
import {NextIntlClientProvider, hasLocale} from 'next-intl';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import {notFound} from 'next/navigation';
import {Caveat, Golos_Text, Prata, Unbounded} from 'next/font/google';
import {routing, type Locale} from '@/i18n/routing';
import {site} from '@/lib/site';
import Header from '@/components/layout/Header';
import Footer from '@/components/layout/Footer';
import {Grain} from '@/components/brand';
import '../globals.css';

type LocaleLayoutProps = {
	children: React.ReactNode;
	params: Promise<{locale: string}>;
};

const prata = Prata({
	weight: '400',
	subsets: ['cyrillic', 'latin'],
	variable: '--font-prata',
	display: 'swap',
});

const unbounded = Unbounded({
	subsets: ['cyrillic', 'latin'],
	variable: '--font-unbounded',
	display: 'swap',
});

const golos = Golos_Text({
	weight: ['400', '500', '600', '700'],
	subsets: ['cyrillic', 'latin'],
	variable: '--font-golos',
	display: 'swap',
});

const caveat = Caveat({
	subsets: ['cyrillic', 'latin'],
	variable: '--font-caveat',
	display: 'swap',
});

export function generateStaticParams() {
	return routing.locales.map((locale) => ({locale}));
}

export const viewport: Viewport = {
	width: 'device-width',
	initialScale: 1,
	themeColor: '#f2e9da',
	colorScheme: 'light',
};

export async function generateMetadata({
	params,
}: Omit<LocaleLayoutProps, 'children'>): Promise<Metadata> {
	const {locale: requested} = await params;
	if (!hasLocale(routing.locales, requested)) return {};
	const locale = requested as Locale;
	const t = await getTranslations({locale, namespace: 'meta'});

	return {
		metadataBase: new URL(site.url),
		title: {
			default: t('title'),
			template: `%s — ${t('siteName')}`,
		},
		description: t('description'),
		keywords: t('keywords'),
		applicationName: t('siteName'),
		authors: [{name: site.creditAuthor, url: site.creditAuthorUrl}],
		creator: site.creditBrand,
		publisher: t('siteName'),
		formatDetection: {telephone: false, address: false, email: false},
		icons: {
			icon: [
				{url: '/brand/favicon.svg', type: 'image/svg+xml'},
				{url: '/brand/icon.png', sizes: '512x512', type: 'image/png'},
			],
			apple: [{url: '/brand/apple-icon.png', sizes: '180x180', type: 'image/png'}],
		},
	};
}

export default async function LocaleLayout({children, params}: LocaleLayoutProps) {
	const {locale} = await params;
	if (!hasLocale(routing.locales, locale)) {
		notFound();
	}

	setRequestLocale(locale);
	const t = await getTranslations('a11y');

	return (
		<html
			lang={locale}
			className={`${prata.variable} ${unbounded.variable} ${golos.variable} ${caveat.variable}`}
		>
			<body>
				<NextIntlClientProvider>
					<a className="skip-link" href="#main">
						{t('skipToContent')}
					</a>
					<Header />
					<main id="main">{children}</main>
					<Footer />
					<Grain />
				</NextIntlClientProvider>
			</body>
		</html>
	);
}
