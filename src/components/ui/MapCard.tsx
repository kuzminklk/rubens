import {getTranslations} from 'next-intl/server';
import {site} from '@/lib/site';
import ArrowIcon from './ArrowIcon';
import styles from './MapCard.module.css';

type MapCardProps = {
	className?: string;
};

/**
 * Illustrated static map of the office: no third-party iframe, no runtime
 * requests. The whole card links out to the verified Yandex Maps listing.
 */
export default async function MapCard({className}: MapCardProps) {
	const [t, a11y] = await Promise.all([
		getTranslations('contactPage'),
		getTranslations('a11y'),
	]);

	return (
		<figure className={className ? `${styles.card} ${className}` : styles.card}>
			<div className={styles.frame}>
				<svg
					className={styles.map}
					viewBox="0 0 720 460"
					role="presentation"
					aria-hidden="true"
					focusable="false"
				>
					<rect className={styles.paper} width="720" height="460" />

					<g className={styles.blocks}>
						<rect x="36" y="28" width="150" height="92" />
						<rect x="206" y="28" width="94" height="60" />
						<rect x="320" y="28" width="180" height="92" />
						<rect x="522" y="28" width="120" height="60" />
						<rect x="664" y="28" width="90" height="92" />
						<rect x="36" y="140" width="110" height="120" />
						<rect x="166" y="140" width="134" height="72" />
						<rect x="452" y="140" width="136" height="68" />
						<rect x="608" y="228" width="120" height="120" />
						<rect x="36" y="290" width="96" height="70" />
						<rect x="152" y="290" width="150" height="62" />
						<rect x="322" y="290" width="90" height="140" />
						<rect x="432" y="300" width="150" height="72" />
					</g>

					<g className={styles.roads}>
						<path d="M0 130 L720 118" />
						<path d="M0 272 L720 258" />
						<path d="M190 0 L190 460" />
						<path d="M306 0 L306 460" />
						<path d="M436 0 L436 460" />
						<path d="M592 0 L592 460" />
					</g>

					<path
						className={styles.park}
						d="M470 96 C 520 66, 604 76, 612 128 C 620 178, 540 206, 494 186 C 452 168, 442 116, 470 96 Z"
					/>
					<path
						className={styles.river}
						d="M-20 398 C 120 358, 232 452, 366 408 C 500 364, 588 410, 740 402 L740 480 L-20 480 Z"
					/>

					<path
						className={styles.route}
						d="M152 372 C 216 330, 258 296, 330 268"
					/>

					<g className={styles.pin} transform="translate(330 268)">
						<circle className={styles.pinHalo} r="32" />
						<path
							className={styles.pinBody}
							d="M0 26 C -13 11, -19 2, -19 -9 A19 19 0 1 1 19 -9 C19 2, 13 11, 0 26 Z"
						/>
						<circle className={styles.pinDot} cy="-9" r="5.5" />
					</g>

					<g className={styles.compass} transform="translate(648 386)">
						<circle r="27" />
						<path className={styles.compassNeedle} d="M0 -17 L7 1 L0 17 L-7 1 Z" />
					</g>

					<rect className={styles.labelBox} x="470" y="330" width="128" height="34" />
				</svg>
			</div>

			<figcaption className={styles.body}>
				<p className={styles.title}>{t('mapTitle')}</p>
				<p className={styles.note}>{t('mapNote')}</p>
				<a
					href={site.mapUrl}
					target="_blank"
					rel="noopener noreferrer"
					className={styles.link}
					aria-label={`${t('mapCta')}. ${a11y('mapLink')}`}
				>
					{t('mapCta')}
					<ArrowIcon />
				</a>
			</figcaption>
		</figure>
	);
}
