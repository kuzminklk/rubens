import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import type {Locale} from '@/i18n/routing';
import {Link} from '@/i18n/navigation';
import {site} from '@/lib/site';
import {Icon} from '@/components/brand';
import {pageMetadata} from '@/lib/seo';
import {
	ArrowIcon,
	ContactForm,
	JsonLd,
	MapCard,
	PageHero,
} from '@/components/ui';
import styles from './contact.module.css';

type ContactPageProps = {params: Promise<{locale: string}>};

type Channel = {label: string; value: string; href: string};

const CITY_BY_LOCALE: Record<Locale, string> = {
	ru: site.cityRu,
	be: site.cityBe,
	en: site.city,
};

const STREET_BY_LOCALE: Record<Locale, string> = {
	ru: 'ул. Жолудева, 5',
	be: 'вул. Жолудзева, 5',
	en: '5 Zholudeva St.',
};

const LEGAL_NAME_BY_LOCALE: Record<Locale, string> = {
	ru: site.legalName,
	be: site.legalNameBe,
	en: site.legalName,
};

export async function generateMetadata({params}: ContactPageProps): Promise<Metadata> {
	const {locale: requested} = await params;
	const locale = requested as Locale;
	const pages = await getTranslations({locale, namespace: 'pages'});

	return pageMetadata({
		locale,
		path: '/contact',
		title: pages('contact.title'),
		description: pages('contact.intro'),
	});
}

export default async function ContactPage({params}: ContactPageProps) {
	const {locale: requested} = await params;
	const locale = requested as Locale;
	setRequestLocale(locale);

	const [t, common, footer, nav] = await Promise.all([
		getTranslations('contactPage'),
		getTranslations('common'),
		getTranslations('footer'),
		getTranslations('nav'),
	]);

	const channels = t.raw('channels') as Channel[];

	const structuredData = {
		'@context': 'https://schema.org',
		'@type': 'TravelAgency',
		'@id': `${site.url}/#agency`,
		name: common('brand'),
		alternateName: site.name,
		legalName: LEGAL_NAME_BY_LOCALE[locale],
		taxID: site.unp,
		url: site.url,
		logo: `${site.url}/brand/icon.png`,
		image: `${site.url}/og/${locale}.png`,
		telephone: [site.phone, site.phoneCity, site.phoneExtra],
		email: site.email,
		foundingDate: site.registered,
		address: {
			'@type': 'PostalAddress',
			streetAddress: STREET_BY_LOCALE[locale],
			addressLocality: CITY_BY_LOCALE[locale],
			postalCode: '231900',
			addressCountry: 'BY',
		},
		openingHoursSpecification: [
			{
				'@type': 'OpeningHoursSpecification',
				dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
				opens: '10:00',
				closes: '18:00',
			},
			{
				'@type': 'OpeningHoursSpecification',
				dayOfWeek: 'Saturday',
				opens: '11:00',
				closes: '15:00',
			},
		],
		sameAs: [site.instagram, site.vk],
		contactPoint: {
			'@type': 'ContactPoint',
			contactType: 'customer service',
			telephone: site.phone,
			email: site.email,
			availableLanguage: ['ru', 'be', 'en'],
		},
	};

	return (
		<>
			<PageHero
				breadcrumbs={[{label: nav('contact')}]}
				eyebrow={t('heroEyebrow')}
				title={t('heroTitle')}
				accent={t('heroTitleAccent')}
				lead={t('heroLead')}
				aside={t('heroAside')}
			>
				<Link href="/contact#enquiry" className="btn btn--solid">
					{t('formTitle')}
					<ArrowIcon size={12} />
				</Link>
			</PageHero>

			<section className={`section ${styles.channels}`} aria-labelledby="contact-channels">
				<div className="container">
					<div className={styles.channelsHead}>
						<h2 id="contact-channels" className={styles.sectionTitle}>
							{t('channelsTitle')}
						</h2>
						<p className={styles.sectionNote}>{t('phoneNote')}</p>
					</div>

					<ul className={styles.channelGrid} role="list">
						{channels.map((channel) => (
							<li key={channel.href} className={styles.channel}>
								<p className={styles.channelLabel}>
									<Icon
										name={
											channel.href.startsWith('tel:')
												? 'phone'
												: 'mail'
										}
										size={13}
										className={styles.channelIcon}
									/>
									{channel.label}
								</p>
								<a href={channel.href} className={styles.channelValue}>
									{channel.value}
								</a>
							</li>
						))}
					</ul>

					<p className={styles.emailNote}>{t('emailNote')}</p>
				</div>
			</section>

			<section className={`section ${styles.visit}`} aria-labelledby="contact-visit">
				<div className="container">
					<div className={styles.visitLayout}>
						<div className={styles.visitInfo}>
							<h2 id="contact-visit" className={styles.sectionTitle}>
								<Icon name="pin" size={22} className={styles.sectionIcon} />
								{t('addressTitle')}
							</h2>
							<p className={styles.addressValue}>{t('addressValue')}</p>
							<p className={styles.addressNote}>{t('addressNote')}</p>

							<div className={styles.hoursBlock}>
								<p className={styles.hoursLabel}>
									<Icon name="clock" size={12} />
									{t('hoursTitle')}
								</p>
								<p className={styles.hoursValue}>{t('hoursValue')}</p>
								<p className={styles.hoursValue}>{t('hoursValue2')}</p>
								<p className={styles.hoursNote}>{t('hoursNote')}</p>
							</div>
						</div>

						<MapCard className={styles.map} />
					</div>
				</div>
			</section>

			<section
				className={`section ${styles.enquiry}`}
				id="enquiry"
				aria-labelledby="contact-enquiry"
			>
				<div className="container">
					<div className={styles.enquiryLayout}>
						<div className={styles.enquiryAside}>
							<h2 id="contact-enquiry" className={styles.sectionTitle}>
								{t('formTitle')}
							</h2>

							<div className={styles.social}>
								<p className={styles.socialLabel}>{t('socialTitle')}</p>
								<p className={styles.socialNote}>{t('socialNote')}</p>
								<ul className={styles.socialList} role="list">
									<li>
										<a
											href={site.instagram}
											target="_blank"
											rel="noopener noreferrer"
											className={styles.socialLink}
										>
											<Icon
												name="instagram"
												size={14}
												className={styles.socialIcon}
											/>
											Instagram · {site.instagramHandle}
											<span className="sr-only">
												{' '}
												({common('external')})
											</span>
										</a>
									</li>
									<li>
										<a
											href={site.vk}
											target="_blank"
											rel="noopener noreferrer"
											className={styles.socialLink}
										>
											<Icon
												name="vk"
												size={14}
												className={styles.socialIcon}
											/>
											VK · vk.ru/rubens_tour
											<span className="sr-only">
												{' '}
												({common('external')})
											</span>
										</a>
									</li>
								</ul>
							</div>

							<p className={styles.legalLine}>
								{footer('legalName')}
								<br />
								<Link href="/privacy">{footer('privacyLink')}</Link>
							</p>
						</div>

						<div className={styles.formColumn}>
							<ContactForm />
						</div>
					</div>
				</div>
			</section>

			<JsonLd data={structuredData} />
		</>
	);
}
