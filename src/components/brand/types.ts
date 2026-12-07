/**
 * Shared props for the Rubens brand illustration set.
 *
 * Illustrations are decorative by default (`aria-hidden`): all meaning must
 * exist in the surrounding text. Pass `title` only when the drawing carries
 * information that is not repeated elsewhere; it then becomes `role="img"`
 * with that accessible name.
 */
export type IllustrationProps = {
	/** Optional class from the consuming CSS Module (size, rotation, layout). */
	className?: string;
	/** Accessible name. Omit to keep the drawing decorative. */
	title?: string;
};

/** Merge a component's own class with an optional consumer class. */
export function mergeClassNames(
	...values: Array<string | false | null | undefined>
): string {
	return values.filter((value): value is string => Boolean(value)).join(' ');
}
