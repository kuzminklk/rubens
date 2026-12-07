import type {CSSProperties, ReactNode} from 'react';
import type {Artwork} from '@/content/art';
import {mergeClassNames} from './types';

export type PlateVariant = 'framed' | 'full' | 'room';

type PlateProps = {
	/** An entry from `ART` in src/content/art.ts. */
	art: Artwork;
	/**
	 * `framed` — ivory mat with a hairline frame (default gallery plate);
	 * `full` — image flush with the viewport edge (hero, full-bleed bands);
	 * `room` — plate for a black room (`.on-ink` ancestor), ivory hairlines.
	 */
	variant?: PlateVariant;
	/** CSS aspect-ratio for cropped plates (e.g. `'16 / 9'`); images are object-fit: cover. */
	ratio?: string;
	/** Overrides the artwork's focus point (CSS object-position, e.g. `'50% 40%'`). */
	focus?: string;
	/** Museum-label caption under the plate (artist, title, year · public domain). */
	caption?: boolean;
	/** Adds the credit/licence line under the caption. */
	credit?: boolean;
	/** Hero plates: eager loading + high fetch priority. */
	priority?: boolean;
	/** Responsive sizes hint for the browser. */
	sizes?: string;
	/** Accessible name override (defaults to the museum-label caption). */
	alt?: string;
	/** Small catalogue number overlaid on the image (decorative). */
	number?: string;
	/** Content laid over the image (hero headline etc.); rendered after the img. */
	children?: ReactNode;
	className?: string;
};

const FRAMED_SIZES = '(min-width: 80rem) 72rem, (min-width: 48rem) 90vw, 100vw';

/**
 * A painting as an exhibit: responsive `<img>` with intrinsic dimensions (no
 * CLS), optional crop ratio, hairline frame and a museum-label caption.
 *
 * Server component; plain `<img src srcSet>` from locally generated renditions
 * (no image CDN, no next/image loader config). Use `variant="full"` inside a
 * `.bleed` wrapper or a full-width section for the hero plate.
 */
export function Plate({
	art,
	variant = 'framed',
	ratio,
	focus,
	caption = true,
	credit = false,
	priority = false,
	sizes,
	alt,
	number,
	children,
	className,
}: PlateProps) {
	const cropped = Boolean(ratio);
	const defaultSizes = variant === 'framed' ? FRAMED_SIZES : '100vw';
	// Keep the year part of the museum label on one line ("c. 1632–35" never
	// breaks inside the range on narrow screens); the rest may wrap normally.
	const captionParts = art.caption.match(/^(.*,\s*)(.+)$/s);

	return (
		<figure
			className={mergeClassNames(
				'plate',
				`plate--${variant}`,
				cropped && 'plate--crop',
				className,
			)}
		>
			<div className="plate__frame">
				<div
					className="plate__media"
					style={cropped ? ({aspectRatio: ratio} as CSSProperties) : undefined}
				>
					{number ? (
						<span className="plate__number" aria-hidden="true">
							{number}
						</span>
					) : null}
					{/* eslint-disable-next-line @next/next/no-img-element -- local pre-optimised static renditions; next/image adds no value for a static export */}
					<img
						className="plate__image"
						src={art.src}
						srcSet={art.srcSet}
						sizes={sizes ?? defaultSizes}
						width={art.width}
						height={art.height}
						alt={alt ?? art.caption}
						loading={priority ? 'eager' : 'lazy'}
						fetchPriority={priority ? 'high' : 'auto'}
						decoding="async"
						style={{objectPosition: focus ?? art.focal}}
					/>
					{children}
				</div>
			</div>
			{caption ? (
				<figcaption className="plate__caption">
					<span className="plate__caption-title">
						{captionParts ? (
							<>
								{captionParts[1]}
								<span className="plate__caption-year">{captionParts[2]}</span>
							</>
						) : (
							art.caption
						)}
					</span>
					{credit ? <span className="plate__credit">{art.credit}</span> : null}
				</figcaption>
			) : null}
		</figure>
	);
}

/**
 * Standalone museum-label caption for layouts that do not use the full plate
 * (e.g. a full-bleed hero image with a custom caption band). Keeps the year
 * range on one line exactly like <Plate>'s caption.
 */
export function MuseumCaption({art, className}: {art: Artwork; className?: string}) {
	const parts = art.caption.match(/^(.*,\s*)(.+)$/s);
	return (
		<span className={mergeClassNames('caption', className)}>
			{parts ? (
				<>
					{parts[1]}
					<span className="plate__caption-year">{parts[2]}</span>
				</>
			) : (
				art.caption
			)}
		</span>
	);
}

export default Plate;
