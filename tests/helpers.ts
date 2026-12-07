/**
 * Shared helpers for the Rubens invariant test suite.
 *
 * The suite is intentionally dependency-free (Vitest + Node built-ins only):
 * it reads the three message catalogues and the source tree directly and
 * asserts the contracts documented in AGENTS.md and docs/content/business-data.md.
 */
import {readdirSync, readFileSync} from 'node:fs';
import {join} from 'node:path';

export const LOCALES = ['ru', 'be', 'en'] as const;

export type Locale = (typeof LOCALES)[number];

export type JsonPrimitive = string | number | boolean | null;
export type JsonObject = {[key: string]: JsonValue};
export type JsonValue = JsonPrimitive | JsonObject | JsonValue[];

/** Top-level message namespaces that make up the frozen catalogue schema. */
export const MESSAGE_NAMESPACES = [
	'meta',
	'common',
	'nav',
	'a11y',
	'hero',
	'marquee',
	'manifesto',
	'formats',
	'destinations',
	'destinationPages',
	'why',
	'process',
	'local',
	'faqTeaser',
	'ctaBand',
	'faq',
	'toursPage',
	'destinationsPage',
	'excursionsPage',
	'aboutPage',
	'contactPage',
	'privacyPage',
	'footer',
	'notFound',
	'pages',
] as const;

export function loadCatalogue(locale: Locale): JsonObject {
	const path = join(process.cwd(), 'messages', `${locale}.json`);
	return JSON.parse(readFileSync(path, 'utf8')) as JsonObject;
}

/** Catalogues keyed by locale, loaded once per test worker. */
export const catalogues: Record<Locale, JsonObject> = {
	ru: loadCatalogue('ru'),
	be: loadCatalogue('be'),
	en: loadCatalogue('en'),
};

type PathToken = string | number;

function tokenize(path: string): PathToken[] {
	return path.split('.').flatMap((segment) => {
		const match = /^([^[\]]+)((?:\[\d+\])*)$/.exec(segment);
		if (!match) return [segment];
		const tokens: PathToken[] = [match[1]];
		for (const index of match[2].matchAll(/\[(\d+)\]/g)) {
			tokens.push(Number(index[1]));
		}
		return tokens;
	});
}

/** Reads a nested catalogue value, supporting `a.b[0].c` paths. */
export function getPath(input: JsonValue, path: string): JsonValue | undefined {
	let current: JsonValue | undefined = input;
	for (const token of tokenize(path)) {
		if (typeof token === 'number') {
			if (!Array.isArray(current)) return undefined;
			current = current[token];
		} else {
			if (current === null || typeof current !== 'object' || Array.isArray(current)) {
				return undefined;
			}
			current = current[token];
		}
	}
	return current;
}

export function requireValue(input: JsonValue, path: string): JsonValue {
	const value = getPath(input, path);
	if (value === undefined) throw new Error(`Missing catalogue value at ${path}`);
	return value;
}

export function requireArray(input: JsonValue, path: string): JsonValue[] {
	const value = requireValue(input, path);
	if (!Array.isArray(value)) throw new Error(`Expected an array at ${path}`);
	return value;
}

export function requireObject(input: JsonValue, path: string): JsonObject {
	const value = requireValue(input, path);
	if (value === null || typeof value !== 'object' || Array.isArray(value)) {
		throw new Error(`Expected an object at ${path}`);
	}
	return value;
}

export function requireString(input: JsonValue, path: string): string {
	const value = requireValue(input, path);
	if (typeof value !== 'string') throw new Error(`Expected a string at ${path}`);
	return value;
}

export function flattenStrings(value: JsonValue, path = ''): Array<{path: string; value: string}> {
	if (typeof value === 'string') return [{path, value}];
	if (Array.isArray(value)) {
		return value.flatMap((entry, index) => flattenStrings(entry, `${path}[${index}]`));
	}
	if (value !== null && typeof value === 'object') {
		return Object.entries(value).flatMap(([key, entry]) =>
			flattenStrings(entry, path === '' ? key : `${path}.${key}`),
		);
	}
	return [];
}

/** ICU placeholder names used in a message, e.g. `{year}` → `['year']`. */
export function icuPlaceholders(text: string): string[] {
	return [...text.matchAll(/\{([a-zA-Z][\w]*)/g)].map((match) => match[1]).sort();
}

/** Every file under `directory`, as project-relative POSIX paths. */
export function listRelativeFiles(directory: string): string[] {
	return readdirSync(join(process.cwd(), directory), {recursive: true, encoding: 'utf8'}).map(
		(file) => `${directory}/${file.replaceAll('\\', '/')}`,
	);
}

export function readProjectFile(relativePath: string): string {
	return readFileSync(join(process.cwd(), relativePath), 'utf8');
}
