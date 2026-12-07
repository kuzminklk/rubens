import styles from './Icon.module.css';
import {
	COLLECTION_ICON_PATHS,
	UI_ICON_PATHS,
	type CollectionIconName,
	type IconName,
} from './icon-paths';
import {mergeClassNames} from './types';

export type {IconName};

type IconProps = {
	/** A name from the generated icon set (UI icons + collection marks). */
	name: IconName;
	/** Rendered square size in px (24 default; 16 inline, 20–24 buttons, 28–32 collection marks). */
	size?: number;
	className?: string;
	/** Accessible name. When provided the icon renders as role="img" with a <title>. */
	title?: string;
	/** Force decorative (aria-hidden) even when a title is present. */
	decorative?: boolean;
};

const COLLECTION_NAMES: ReadonlySet<CollectionIconName> = new Set([
	'sunrise',
	'coach',
	'landmark',
	'bag',
	'leaf',
	'compass',
]);

function isCollectionName(name: IconName): name is CollectionIconName {
	return (COLLECTION_NAMES as ReadonlySet<string>).has(name);
}

/**
 * Line icon from the Rubens interface set (`src/components/brand/icon-paths.ts`,
 * generated from `scripts/generate-logo-svgs.py`). UI icons use a 1.5 stroke,
 * collection marks 1.25; everything is `currentColor` on a 24-unit grid.
 *
 * Decorative by default. Use `title` only when the icon is the sole carrier of
 * meaning; otherwise give the surrounding link/button a localized aria-label.
 */
export function Icon({name, size = 24, className, title, decorative = false}: IconProps) {
	const collection = isCollectionName(name);
	const path = isCollectionName(name) ? COLLECTION_ICON_PATHS[name] : UI_ICON_PATHS[name];
	const hidden = decorative || !title;

	return (
		<svg
			className={mergeClassNames(styles.icon, className)}
			width={size}
			height={size}
			viewBox="0 0 24 24"
			fill="none"
			stroke="currentColor"
			strokeWidth={collection ? 1.25 : 1.5}
			strokeLinecap="round"
			strokeLinejoin="round"
			role={title && !decorative ? 'img' : 'presentation'}
			aria-hidden={hidden || undefined}
			focusable="false"
		>
			{title && !decorative ? <title>{title}</title> : null}
			<path d={path} />
		</svg>
	);
}

export default Icon;
