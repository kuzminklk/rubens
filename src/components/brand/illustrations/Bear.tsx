import styles from './Bear.module.css';
import {mergeClassNames, type IllustrationProps} from '../types';

type BearProps = IllustrationProps & {
	/** Soft breathing bob; only for hero collage pieces. */
	animated?: boolean;
};

/**
 * The travelling bear: a chunky pine bear with a sand muzzle, a crimson scarf
 * and a folded ochre map. Designed to peek out from behind a postcard or a
 * suitcase, so the silhouette stays readable when the lower body is cropped.
 */
export function Bear({className, title, animated = false}: BearProps) {
	return (
		<svg
			className={mergeClassNames(styles.svg, animated && styles.animated, className)}
			viewBox="0 0 96 96"
			role={title ? 'img' : 'presentation'}
			aria-label={title}
			aria-hidden={title ? undefined : true}
			focusable="false"
		>
			{/* Ears */}
			<circle
				cx="31"
				cy="20"
				r="7.5"
				fill="var(--illustration-pine)"
				stroke="var(--illustration-ink)"
				strokeWidth="2.6"
			/>
			<circle
				cx="65"
				cy="20"
				r="7.5"
				fill="var(--illustration-pine)"
				stroke="var(--illustration-ink)"
				strokeWidth="2.6"
			/>
			<circle cx="31" cy="20" r="3.4" fill="var(--illustration-sand)" />
			<circle cx="65" cy="20" r="3.4" fill="var(--illustration-sand)" />

			{/* Feet */}
			<ellipse
				cx="37"
				cy="84"
				rx="8"
				ry="5"
				fill="var(--illustration-pine)"
				stroke="var(--illustration-ink)"
				strokeWidth="2.4"
			/>
			<ellipse
				cx="59"
				cy="84"
				rx="8"
				ry="5"
				fill="var(--illustration-pine)"
				stroke="var(--illustration-ink)"
				strokeWidth="2.4"
			/>

			{/* Body + belly */}
			<path
				d="M30 56c0-7 7-11 18-11s18 4 18 11v18c0 7-8 10-18 10s-18-3-18-10z"
				fill="var(--illustration-pine)"
				stroke="var(--illustration-ink)"
				strokeWidth="2.6"
			/>
			<ellipse
				cx="48"
				cy="66"
				rx="11"
				ry="10"
				fill="var(--illustration-sand)"
				stroke="var(--illustration-ink)"
				strokeWidth="2"
			/>

			{/* Arms (ink outline then pine core) */}
			<path
				d="M31 57c-7 4-9 11-6 17"
				fill="none"
				stroke="var(--illustration-ink)"
				strokeWidth="11"
				strokeLinecap="round"
			/>
			<path
				d="M31 57c-7 4-9 11-6 17"
				fill="none"
				stroke="var(--illustration-pine)"
				strokeWidth="7"
				strokeLinecap="round"
			/>
			<path
				d="M65 57c7 4 9 11 6 17"
				fill="none"
				stroke="var(--illustration-ink)"
				strokeWidth="11"
				strokeLinecap="round"
			/>
			<path
				d="M65 57c7 4 9 11 6 17"
				fill="none"
				stroke="var(--illustration-pine)"
				strokeWidth="7"
				strokeLinecap="round"
			/>

			{/* Head */}
			<ellipse
				cx="48"
				cy="34"
				rx="21"
				ry="18"
				fill="var(--illustration-pine)"
				stroke="var(--illustration-ink)"
				strokeWidth="2.6"
			/>
			<ellipse
				cx="48"
				cy="40"
				rx="9.5"
				ry="6.5"
				fill="var(--illustration-sand)"
				stroke="var(--illustration-ink)"
				strokeWidth="2"
			/>
			<ellipse cx="48" cy="37" rx="3.4" ry="2.5" fill="var(--illustration-ink)" />
			<path
				d="M45 42.5c1.5 2 4.5 2 6 0"
				fill="none"
				stroke="var(--illustration-ink)"
				strokeWidth="1.6"
				strokeLinecap="round"
			/>
			<circle cx="40.5" cy="31" r="2" fill="var(--illustration-ink)" />
			<circle cx="55.5" cy="31" r="2" fill="var(--illustration-ink)" />
			<circle cx="41.1" cy="30.4" r="0.6" fill="var(--illustration-paper)" />
			<circle cx="56.1" cy="30.4" r="0.6" fill="var(--illustration-paper)" />

			{/* Scarf */}
			<path
				d="M27 47c8 4 34 4 42 0v7c-8 4-34 4-42 0z"
				fill="var(--illustration-crimson)"
				stroke="var(--illustration-ink)"
				strokeWidth="2.2"
				strokeLinejoin="round"
			/>
			<path
				d="M63 54l5 13 6-2-6-12z"
				fill="var(--illustration-crimson)"
				stroke="var(--illustration-ink)"
				strokeWidth="2"
				strokeLinejoin="round"
			/>
			<path
				d="M66 66h5"
				stroke="var(--illustration-ink)"
				strokeWidth="1.4"
				strokeLinecap="round"
			/>

			{/* Folded map held in paws */}
			<path
				d="M34 62 48 58l14 4-14 6z"
				fill="var(--illustration-ochre)"
				stroke="var(--illustration-ink)"
				strokeWidth="2"
				strokeLinejoin="round"
			/>
			<path d="M48 58v10" stroke="var(--illustration-ink)" strokeWidth="1.2" opacity="0.5" />
			<circle
				cx="34"
				cy="62"
				r="4"
				fill="var(--illustration-pine)"
				stroke="var(--illustration-ink)"
				strokeWidth="2"
			/>
			<circle
				cx="62"
				cy="62"
				r="4"
				fill="var(--illustration-pine)"
				stroke="var(--illustration-ink)"
				strokeWidth="2"
			/>
		</svg>
	);
}

export default Bear;
