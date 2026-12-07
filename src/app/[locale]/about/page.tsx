import type {Metadata} from 'next';
import {getTranslations, setRequestLocale} from 'next-intl/server';
import type {Locale} from '@/i18n/routing';
import {Link} from '@/i18n/navigation';
import {site} from '@/lib/site';
import {pageMetadata} from '@/lib/seo';
import {ArrowIcon, ArtPlate, CtaBand, PageHero, Reveal} from '@/components/ui';
import styles from './about.module.css';

type AboutPageProps = {params: Promise<{locale: string}>};

type ValueItem = {num: string; title: string; text: string};
type TeamMember = {name: string; role: string; note: string};

function initials(name: string): string {
	return name
		.split(/\s+/)
		.filter(Boolean)
		.map((part) => part.charAt(0))
		.join('')
		.slice(0, 2)
		.toUpperCase();
}

export async function generateMetadata({params}: AboutPageProps): Promise<Metadata> {
	const {locale: requested} = await params;
	const locale = requested as Locale;
	const pages = await getTranslations({locale, namespace: 'pages'});

	return pageMetadata({
		locale,
		path: '/about',
		title: pages('about.title'),
		description: pages('about.intro'),
	});
}

export default async function AboutPage({params}: AboutPageProps) {
	const {locale: requested} = await params;
	const locale = requested as Locale;
	setRequestLocale(locale);

	const [t, contact, footer, common, nav] = await Promise.all([
		getTranslations('aboutPage'),
		getTranslations('contactPage'),
		getTranslations('footer'),
		getTranslations('common'),
		getTranslations('nav'),
	]);

	const story = t.raw('story') as string[];
	const values = t.raw('values') as ValueItem[];
	const team = t.raw('team') as TeamMember[];
	const introParagraphs = t.raw('introParagraphs') as string[];

	return (
		<>
			<PageHero
				breadcrumbs={[{label: nav('about')}]}
				eyebrow={t('heroEyebrow')}
				title={t('heroTitle')}
				accent={t('heroTitleAccent')}
				lead={t('heroLead')}
				aside={t('heroAside')}
			/>

			<section className={`section ${styles.story}`} aria-labelledby="about-story">
				<div className="container">
					<div className={styles.storyLayout}>
						<div className={styles.storyCopy}>
							<h2 id="about-story" className={styles.sectionTitle}>
								{t('storyTitle')}
							</h2>
							<div className={styles.prose}>
								{story.map((paragraph) => (
									<p key={paragraph}>{paragraph}</p>
								))}
							</div>
						</div>

						<aside className={styles.storyAside}>
							<div className={styles.artFrame}>
								<ArtPlate name="compass" />
							</div>
							<p className={styles.signature}>{common('since')}</p>
						</aside>
					</div>
				</div>
			</section>

			<section className={`section ${styles.values}`} aria-labelledby="about-values">
				<div className="container">
					<header className={styles.head}>
						<h2 id="about-values" className={styles.sectionTitle}>
							{t('valuesTitle')}
						</h2>
					</header>

					<ul className={styles.valuesGrid} role="list">
						{values.map((value, index) => (
							<li key={value.num}>
								<Reveal delay={index * 60} className={styles.valueCard}>
									<span className={styles.valueNum} aria-hidden="true">
										{value.num}
									</span>
									<h3 className={styles.valueTitle}>{value.title}</h3>
									<p className={styles.valueText}>{value.text}</p>
								</Reveal>
							</li>
						))}
					</ul>
				</div>
			</section>

			<section className={`section ${styles.team}`} aria-labelledby="about-team">
				<div className="container">
					<div className={styles.teamLayout}>
						<div className={styles.teamHead}>
							<h2 id="about-team" className={styles.sectionTitle}>
								{t('teamTitle')}
							</h2>
							<p className={styles.teamIntro}>{t('teamIntro')}</p>
						</div>

						<ul className={styles.teamGrid} role="list">
							{team.map((member) => (
								<li key={member.name} className={styles.teamCard}>
									<span className={styles.avatar} aria-hidden="true">
										{initials(member.name)}
									</span>
									<div className={styles.teamBody}>
										<h3 className={styles.teamName}>{member.name}</h3>
										<p className={styles.teamRole}>{member.role}</p>
										<p className={styles.teamNote}>{member.note}</p>
									</div>
								</li>
							))}
						</ul>
					</div>
				</div>
			</section>

			<section className={`section ${styles.how}`} aria-labelledby="about-how">
				<div className="container">
					<div className={styles.howLayout}>
						<h2 id="about-how" className={styles.sectionTitle}>
							{t('introTitle')}
						</h2>
						<div className={styles.prose}>
							{introParagraphs.map((paragraph) => (
								<p key={paragraph}>{paragraph}</p>
							))}
							<Link href="/contact" className="btn btn--outline">
								{common('ctaContact')}
								<ArrowIcon />
							</Link>
						</div>
					</div>
				</div>
			</section>

			<section className={`section ${styles.legal}`} aria-labelledby="about-legal">
				<div className="container">
					<div className={styles.legalLayout}>
						<div className={styles.legalCopy}>
							<h2 id="about-legal" className={styles.sectionTitle}>
								{t('legalTitle')}
							</h2>
							<p className={styles.legalNote}>{t('legalNote')}</p>
							<Link href="/privacy" className={`link-arrow ${styles.legalLink}`}>
								{footer('privacyLink')}
								<ArrowIcon size={12} />
							</Link>
						</div>

						<div className={styles.legalList}>
							<p className={styles.legalName}>{footer('legalName')}</p>
							<dl className={styles.legalRows}>
							<div className={styles.legalRow}>
								<dt>{contact('addressTitle')}</dt>
								<dd>{contact('addressValue')}</dd>
							</div>
							<div className={styles.legalRow}>
								<dt>{contact('phoneTitle')}</dt>
								<dd>
									<a href={`tel:${site.phone}`}>{site.phoneDisplay}</a>
									{' · '}
									<a href={`tel:${site.phoneCity}`}>{site.phoneCityDisplay}</a>
								</dd>
							</div>
							<div className={styles.legalRow}>
								<dt>{contact('emailTitle')}</dt>
								<dd>
									<a href={`mailto:${site.email}`}>{site.email}</a>
								</dd>
							</div>
							<div className={styles.legalRow}>
								<dt>{contact('hoursTitle')}</dt>
								<dd>
									{contact('hoursValue')} · {contact('hoursValue2')}
								</dd>
							</div>
							</dl>
						</div>
					</div>
				</div>
			</section>

			<CtaBand />
		</>
	);
}
