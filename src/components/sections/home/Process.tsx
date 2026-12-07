import {getTranslations} from 'next-intl/server';
import {sectionIds} from '@/lib/site';
import {Reveal, SectionHeading, toRoman} from '@/components/ui';
import styles from './Process.module.css';

type ProcessStep = {
	num: string;
	title: string;
	text: string;
	duration: string;
};

/**
 * Four steps along an engraved rule: catalogue numerals, duration labels,
 * Prata titles and wall text in four quiet columns.
 */
export default async function Process() {
	const t = await getTranslations('process');
	const steps = t.raw('steps') as ProcessStep[];

	return (
		<section id={sectionIds.process} className={styles.process}>
			<div className="container">
				<SectionHeading
					index={t('index')}
					label={t('label')}
					title={t('title')}
					accent={t('titleAccent')}
					intro={t('intro')}
				/>

				<div className={styles.rule} aria-hidden="true" />

				<ol role="list" className={styles.steps}>
					{steps.map((step, index) => (
						<li key={step.num} className={styles.step}>
							<Reveal delay={index * 70}>
								<div className={styles.head}>
									<span className={`numeral ${styles.num}`}>{toRoman(step.num)}</span>
									<span className={`label ${styles.duration}`}>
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
