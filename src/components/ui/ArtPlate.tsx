import type {ComponentType} from 'react';
import {
	Bird,
	Bus,
	Castle,
	CompassSun,
	Deer,
	Mountains,
	Pyramid,
	Postcard,
	Suitcase,
	type IllustrationProps,
} from '@/components/brand';
import styles from './ArtPlate.module.css';

export type ArtName =
	| 'sun'
	| 'pyramid'
	| 'suitcase'
	| 'mountains'
	| 'bus'
	| 'postcard'
	| 'compass'
	| 'castle'
	| 'deer'
	| 'bird';

type ArtPlateProps = {
	name: string;
	className?: string;
};

const ART: Record<ArtName, ComponentType<IllustrationProps>> = {
	sun: CompassSun,
	pyramid: Pyramid,
	suitcase: Suitcase,
	mountains: Mountains,
	bus: Bus,
	postcard: Postcard,
	compass: CompassSun,
	castle: Castle,
	deer: Deer,
	bird: Bird,
};

function isArtName(value: string): value is ArtName {
	return value in ART;
}

/**
 * Framed decorative illustration plate used on destination and excursion
 * cards. Composes a designer illustration on a paper plate; purely decorative
 * because every card carries its meaning in text.
 */
export default function ArtPlate({name, className}: ArtPlateProps) {
	const Art = isArtName(name) ? ART[name] : CompassSun;

	return (
		<div
			className={className ? `${styles.plate} ${className}` : styles.plate}
			role="presentation"
			aria-hidden="true"
		>
			<span className={styles.ring} aria-hidden="true" />
			<Art className={styles.art} />
		</div>
	);
}
