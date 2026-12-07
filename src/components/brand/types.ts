/** Merge a component's own class with optional consumer classes. */
export function mergeClassNames(...values: Array<string | false | null | undefined>): string {
	return values.filter((value): value is string => Boolean(value)).join(' ');
}
