import {getTranslations} from 'next-intl/server';
import {sectionIds} from '@/lib/site';
import {Reveal, SectionHeading} from '@/components/ui';
import {RouteLine} from './BrandArt';
import styles from './Process.module.css';

type ProcessStep = {
	num: string;
	title: string;
	text: string;
	duration: string;
};

/**
 * Four-step process drawn along a dashed route line — from the first
 * conversation to the road itself.
 */
export default async function Process() {
	const t = await getTranslations('process');
	const steps = t.raw('steps') as ProcessStep[];

	return (
		<section id={sectionIds.process} className={`section ${styles.process}`}>
			<div className="container">
				<SectionHeading
					index={t('index')}
					label={t('label')}
					title={t('title')}
					accent={t('titleAccent')}
					intro={t('intro')}
				/>

				<div className={styles.rail} aria-hidden="true">
					<RouteLine className={styles.route} />
				</div>

				<ol role="list" className={styles.steps}>
					{steps.map((step, index) => (
						<li key={step.num} className={styles.step}>
							<Reveal delay={index * 70}>
								<div className={styles.stepTop}>
									<span className={styles.num}>{step.num}</span>
									<span className={`mono-label ${styles.duration}`}>
										{step.duration}
									</span>
								</div>
								<h3 className={styles.title}>{step.title}</h3>
								<p className={styles.text}>{step.text}</p>
							</Reveal>
						</li>
					))}
				</ol>
			</div>
		</section>
	);
}
