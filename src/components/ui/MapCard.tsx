import {getTranslations} from 'next-intl/server';
import {Icon} from '@/components/brand';
import {site} from '@/lib/site';
import styles from './MapCard.module.css';

type MapCardProps = {
	className?: string;
};

/**
 * Engraved city-plan plate marking the office: no third-party iframe and no
 * runtime requests. The whole caption links to the verified Yandex Maps entry.
 */
export default async function MapCard({className}: MapCardProps) {
	const [t, a11y] = await Promise.all([
		getTranslations('contactPage'),
		getTranslations('a11y'),
	]);

	return (
		<figure className={className ? `plate ${styles.mapPlate} ${className}` : `plate ${styles.mapPlate}`}>
			<div className="plate__frame">
				<div className={`plate__media ${styles.media}`}>
					<svg
						className={styles.svg}
						viewBox="0 0 800 500"
						role="presentation"
						aria-hidden="true"
						focusable="false"
					>
						{/* City blocks, engraved hatching */}
						<g className={styles.blocks}>
							<path d="M46 44h164v86H46zM232 44h96v50h-96zM350 44h188v86H350zM560 44h120v50H560zM702 44h72v86h-72z" />
							<path d="M46 152h118v110H46zM186 152h140v66H186zM474 152h152v66H474zM648 152h126v110H648z" />
							<path d="M46 302h96v74H46zM164 302h152v66H164zM338 302h102v112H338zM462 302h160v74H462z" />
						</g>
						<g className={styles.hatches}>
							<path d="M52 50l152 74M58 44l151 74M232 50l90 38M356 50l176 74M566 50l108 38M708 50l60 74" />
							<path d="M52 158l106 98M192 158l128 54M480 158l140 54M654 158l114 98" />
							<path d="M52 308l84 62M170 308l140 54M344 308l90 100M468 308l148 62" />
						</g>

						{/* Street grid */}
						<g className={styles.streets}>
							<path d="M0 138h800M0 286h800M0 394h800" />
							<path d="M214 0v500M330 0v500M462 0v500M636 0v500" />
							<path d="M0 0l800 500" className={styles.diagonal} />
						</g>

						{/* River and park */}
						<g className={styles.river}>
							<path d="M-10 424c96-26 172 6 262 18s168 4 240-14 156-16 320 2" />
							<path d="M-10 442c96-26 172 6 262 18s168 4 240-14 156-16 320 2" />
							<path d="M-10 460c96-26 172 6 262 18s168 4 240-14 156-16 320 2" />
						</g>
						<g className={styles.park}>
							<ellipse cx="560" cy="118" rx="66" ry="43" />
							<path d="M514 100c14-12 34-12 48 0s34 12 48 0M514 124c14-12 34-12 48 0s34 12 48 0" />
						</g>

						{/* Route to the office */}
						<path className={styles.route} d="M104 372c84-28 128-62 178-96s98-46 148-52" />

						{/* Marker */}
						<g className={styles.marker} transform="translate(432 224)">
							<circle className={styles.markerRing} r="30" />
							<circle className={styles.markerRing} r="18" />
							<path className={styles.markerCross} d="M-34 0h16M18 0h16M0-34v16M0 18v16" />
							<circle className={styles.markerDot} r="5" />
						</g>

						{/* Compass rose */}
						<g className={styles.compass} transform="translate(724 396)">
							<circle r="30" />
							<circle r="21" />
							<path d="M0-34v12M0 22v12M-34 0h12M22 0h12" />
							<path className={styles.compassNeedle} d="M0-18l6 12-6 24-6-24z" />
						</g>

						{/* Cartouche */}
						<g className={styles.cartouche}>
							<path d="M46 410h176v58H46z" />
							<path d="M54 418h160v42H54z" />
							<path d="M64 440h140M64 428h96" />
						</g>
					</svg>
				</div>
			</div>

			<figcaption className="plate__caption">
				<span className="plate__caption-title">{t('mapTitle')}</span>
				<span className={styles.note}>{t('mapNote')}</span>
				<span className={styles.actions}>
					<span className="credit">{t('addressValue')}</span>
					<a
						href={site.mapUrl}
						target="_blank"
						rel="noopener noreferrer"
						className={`link-arrow ${styles.link}`}
						aria-label={`${t('mapCta')}. ${a11y('mapLink')}`}
					>
						{t('mapCta')}
						<Icon name="map" size={14} />
					</a>
				</span>
			</figcaption>
		</figure>
	);
}
