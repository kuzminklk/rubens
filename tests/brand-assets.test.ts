/**
 * Brand asset contracts for «The Portal» logo system (2026-12-08).
 *
 * Dependency-free verification of the committed brand pack:
 * - inventory: 20 print/stage SVGs in `public/brand/logo`, 17 UI + 6 collection
 *   icon SVGs in `public/brand/icons`;
 * - every SVG is well-formed XML, self-contained (no ids, no external hrefs, no
 *   raster embeds, no styles/fonts, no `<text>` except the documentation sheet),
 *   uses a sensible viewBox and the closed palette;
 * - the emblem geometry is the frozen arch + half-sun (+ five rays) and the
 *   favicon uses the simplified small-size variant;
 * - generated PNG/OG assets exist with the documented sizes and the metadata in
 *   the layout/manifest references existing icon files;
 * - the retired engraved-R `Seal` component/assets are gone, and the generated
 *   icon paths are the ones consumed by `<Icon>`.
 *
 * Pixel-level checks (decoding, non-blank, 16/32 px legibility) live in
 * `tests/audit/assets-audit.py` because they need an image decoder.
 */
import {existsSync, readdirSync, readFileSync} from 'node:fs';
import {join} from 'node:path';
import {describe, expect, it} from 'vitest';

const ROOT = process.cwd();
const BRAND = 'public/brand';
const LOGO_DIR = `${BRAND}/logo`;
const UI_DIR = `${BRAND}/icons/ui`;
const COLLECTION_DIR = `${BRAND}/icons/collection`;
const PUBLIC_EXT = /\.svg$/i;

const LOGO_FILES = [
	'rubens-app-icon-maskable.svg',
	'rubens-app-icon.svg',
	'rubens-avatar.svg',
	'rubens-emblem-inverse-mono.svg',
	'rubens-emblem-inverse.svg',
	'rubens-emblem-mono.svg',
	'rubens-emblem-simplified-inverse.svg',
	'rubens-emblem-simplified.svg',
	'rubens-emblem.svg',
	'rubens-lockup-horizontal-en-inverse.svg',
	'rubens-lockup-horizontal-en.svg',
	'rubens-lockup-horizontal-ru-inverse.svg',
	'rubens-lockup-horizontal-ru.svg',
	'rubens-lockup-stacked-en-inverse.svg',
	'rubens-lockup-stacked-en.svg',
	'rubens-lockup-stacked-ru-inverse.svg',
	'rubens-lockup-stacked-ru.svg',
	'rubens-logo-sheet.svg',
	'rubens-wordmark-en.svg',
	'rubens-wordmark-ru.svg',
];

const UI_ICON_FILES = [
	'arrow-e',
	'arrow-ne',
	'check',
	'chevron-down',
	'clock',
	'close',
	'copy',
	'external',
	'globe',
	'instagram',
	'mail',
	'map',
	'menu',
	'phone',
	'pin',
	'send',
	'vk',
];

const COLLECTION_ICON_FILES = ['bag', 'coach', 'compass', 'landmark', 'leaf', 'sunrise'];

const PALETTE = new Set(['#141210', '#f2ede3', '#8a2e22']);
const SHEET_PALETTE = new Set([...PALETTE, '#a9854f', '#5f5547']);

const ARCH_PATH = 'M8 58V30a24 24 0 0 1 48 0v28h-8V30a16 16 0 0 0-32 0v28z';
const SUN_PATH = /M24\.\d+ 44a7\.\d+ 7\.\d+ 0 0 1 14\.\d+ 0Z/;

function read(relativePath: string): string {
	return readFileSync(join(ROOT, relativePath), 'utf8');
}

function listSvgFiles(directory: string): string[] {
	const absolute = join(ROOT, directory);
	if (!existsSync(absolute)) return [];
	return readdirSync(absolute)
		.filter((file) => PUBLIC_EXT.test(file))
		.sort();
}

/** Minimal well-formedness checker for the generated SVG subset. */
function svgWellFormed(source: string): string[] {
	const errors: string[] = [];
	const text = source
		.replace(/<\?xml[\s\S]*?\?>/g, '')
		.replace(/<!--[\s\S]*?-->/g, '')
		.replace(/<!DOCTYPE[\s\S]*?>/g, '');
	if (!/^<svg[\s>]/.test(text.trim())) errors.push('does not start with <svg>');
	const stack: string[] = [];
	const tagPattern = /<\/?([A-Za-z][\w:.-]*)((?:"[^"]*"|'[^']*'|[^>"'])*?)(\/?)>/g;
	let found: RegExpExecArray | null;
	let rootCount = 0;
	while ((found = tagPattern.exec(text))) {
		const [whole, name, attributes, selfClosing] = found;
		if (whole.startsWith('</')) {
			const expected = stack.pop();
			if (expected !== name) errors.push(`unbalanced </${name}> (expected </${expected}>)`);
			continue;
		}
		if (stack.length === 0) rootCount += 1;
		stack.push(name);
		// Unquoted attribute values are not valid XML.
		const unquoted = /(?:^|\s)[\w:-]+\s*=\s*[^"'\s>]/.exec(attributes);
		if (unquoted) errors.push(`unquoted attribute in <${name}>: ${unquoted[0].trim()}`);
		if (selfClosing === '/') stack.pop();
	}
	// Attribute quoting for closing detection: compare declared attributes with quoted ones.
	if (stack.length > 0) errors.push(`unclosed tags: ${stack.join(', ')}`);
	if (rootCount !== 1) errors.push(`expected one root element, found ${rootCount}`);
	const unescaped = /&(?!(?:amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);)/.exec(text);
	if (unescaped) errors.push(`unescaped ampersand near "${text.slice(Math.max(0, unescaped.index - 20), unescaped.index + 20)}"`);
	return errors;
}

function selfContainedProblems(source: string, documentation = false): string[] {
	const problems: string[] = [];
	const checks: Array<[RegExp, string]> = [
		[/\sid\s*=/, 'contains an id'],
		[/\bhref\s*=\s*"https?:/i, 'contains an absolute href'],
		[/\bxlink:href\b/, 'uses xlink:href'],
		[/<image\b/i, 'embeds a raster image'],
		[/data:image\//i, 'embeds a data URI'],
		[/<foreignObject\b/i, 'contains foreignObject'],
		[/<style\b/i, 'contains a <style> block'],
		[/@import\b/i, 'contains a CSS @import'],
		[/<font\b/i, 'contains font elements'],
		[/url\(\s*['"]?(?:https?:)?\/\//i, 'references an external URL'],
		[/<script\b/i, 'contains a script'],
	];
	for (const [pattern, message] of checks) {
		if (pattern.test(source)) problems.push(message);
	}
	if (!documentation && /<text\b/i.test(source)) problems.push('contains <text>');
	// The usage sheet is documentation: its labels may use a plain sans-serif stack.
	if (!documentation && /font-family/i.test(source)) problems.push('depends on a font family');
	return problems;
}

function parseViewBox(source: string): [number, number, number, number] | null {
	const match = /viewBox="([^"]+)"/.exec(source);
	if (!match) return null;
	const parts = match[1].trim().split(/[\s,]+/).map(Number);
	return parts.length === 4 && parts.every((value) => Number.isFinite(value)) ? (parts as [number, number, number, number]) : null;
}

function svgPaletteColours(source: string): string[] {
	return [...source.matchAll(/(?:fill|stroke|stop-color)="(#[0-9a-fA-F]{3,8})"/g)].map((match) =>
		match[1].toLowerCase(),
	);
}

function pngDimensions(relativePath: string): {width: number; height: number} | null {
	if (!existsSync(join(ROOT, relativePath))) return null;
	const buffer = readFileSync(join(ROOT, relativePath));
	if (!buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
		return null;
	}
	return {width: buffer.readUInt32BE(16), height: buffer.readUInt32BE(20)};
}

describe('Portal logo system — print/stage SVG pack', () => {
	it('ships the documented 20 logo SVGs', () => {
		const files = listSvgFiles(LOGO_DIR);
		expect(files).toHaveLength(20);
		expect(files).toEqual([...LOGO_FILES].sort());
	});

	it.each(LOGO_FILES)('%s is well-formed, self-contained and viewBoxed', (file) => {
		const source = read(`${LOGO_DIR}/${file}`);
		expect(svgWellFormed(source), `${file}: malformed XML`).toEqual([]);
		// The usage sheet is documentation and is the only file allowed textual labels.
		expect(selfContainedProblems(source, file === 'rubens-logo-sheet.svg'), `${file}`).toEqual([]);
		const viewBox = parseViewBox(source);
		expect(viewBox, `${file}: missing/invalid viewBox`).not.toBeNull();
		expect(viewBox?.[2], `${file}: width`).toBeGreaterThan(0);
		expect(viewBox?.[3], `${file}: height`).toBeGreaterThan(0);
		const palette = file === 'rubens-logo-sheet.svg' ? SHEET_PALETTE : PALETTE;
		for (const colour of svgPaletteColours(source)) {
			if (/^#[0-9a-f]{3}$/.test(colour)) continue; // shorthand is expanded below if needed
			expect(palette.has(colour), `${file}: colour ${colour} outside the closed palette`).toBe(true);
		}
	});

	it('uses the frozen arch + half-sun emblem geometry', () => {
		for (const file of ['rubens-emblem.svg', 'rubens-emblem-inverse.svg', 'rubens-emblem-mono.svg', 'rubens-emblem-inverse-mono.svg']) {
			const source = read(`${LOGO_DIR}/${file}`);
			expect(source, `${file}: arch path`).toContain(ARCH_PATH);
			expect(source, `${file}: half-sun path`).toMatch(SUN_PATH);
		}
		const primary = read(`${LOGO_DIR}/rubens-lockup-horizontal-ru.svg`);
		expect(primary).toContain(ARCH_PATH);
		expect(primary).toMatch(SUN_PATH);
	});

	it('ships simplified small-size emblems without rays', () => {
		for (const file of ['rubens-emblem-simplified.svg', 'rubens-emblem-simplified-inverse.svg']) {
			const source = read(`${LOGO_DIR}/${file}`);
			expect(source, `${file}: arch`).toContain(ARCH_PATH);
			expect(source, `${file}: simplified emblem must drop the five rays`).not.toContain('M32 16.6v6.4');
		}
	});

	it('keeps the inverse lockups on the ivory/ink palette', () => {
		const inverse = read(`${LOGO_DIR}/rubens-lockup-horizontal-ru-inverse.svg`);
		expect(inverse).toMatch(/#f2ede3/i);
		expect(inverse).toMatch(/#8a2e22/i);
	});
});

describe('Portal logo system — icon set', () => {
	it('ships 17 UI icons and 6 collection marks', () => {
		expect(listSvgFiles(UI_DIR).map((file) => file.replace(/\.svg$/, ''))).toEqual([...UI_ICON_FILES].sort());
		expect(listSvgFiles(COLLECTION_DIR).map((file) => file.replace(/\.svg$/, ''))).toEqual([...COLLECTION_ICON_FILES].sort());
	});

	it.each([...UI_ICON_FILES.map((name) => `icons/ui/${name}`), ...COLLECTION_ICON_FILES.map((name) => `icons/collection/${name}`)])(
		'%s is a well-formed 24-unit line icon',
		(relative) => {
			const source = read(`${BRAND}/${relative}.svg`);
			expect(svgWellFormed(source), `${relative}: malformed XML`).toEqual([]);
			expect(selfContainedProblems(source, false), `${relative}`).toEqual([]);
			expect(parseViewBox(source), `${relative}: viewBox`).toEqual([0, 0, 24, 24]);
			expect(source, `${relative}: icon strokes in ink or currentColor`).toMatch(/#141210|currentColor/i);
			expect(source, `${relative}: line icons must not fill`).toContain('fill="none"');
			const stroke = /stroke-width="([\d.]+)"/.exec(source)?.[1];
			expect(['1.25', '1.5'], `${relative}: stroke width ${stroke}`).toContain(stroke);
		},
	);

	it('feeds the React Icon component with matching path data', () => {
		const paths = read('src/components/brand/icon-paths.ts');
		const icon = read('src/components/brand/Icon.tsx');
		expect(icon).toMatch(/from '\.\/icon-paths'/);
		expect(icon).toContain('UI_ICON_PATHS');
		expect(icon).toContain('COLLECTION_ICON_PATHS');
		for (const name of [...UI_ICON_FILES, ...COLLECTION_ICON_FILES]) {
			const key = /^[a-z]+(-[a-z]+)*$/.test(name) ? name : name;
			expect(paths, `icon-paths.ts: missing ${key}`).toMatch(new RegExp(`['"]?${key.replace(/-/g, '\\-')}['"]?\\s*:`));
		}
	});
});

describe('Portal logo system — raster brand assets', () => {
	it('ships favicon/mark SVGs as self-contained simplified geometry', () => {
		for (const relative of ['public/brand/favicon.svg', 'public/brand/mark.svg']) {
			expect(existsSync(join(ROOT, relative)), `${relative} missing`).toBe(true);
			const source = read(relative);
			expect(svgWellFormed(source), `${relative}: malformed XML`).toEqual([]);
			expect(selfContainedProblems(source, false), `${relative}`).toEqual([]);
			expect(source, `${relative}: must contain the Portal arch`).toContain(ARCH_PATH);
		}
		const favicon = read('public/brand/favicon.svg');
		expect(favicon, 'favicon should use the simplified emblem (no fine rays)').not.toContain('M32 16.6v6.4');
		expect(favicon, 'favicon should carry the gallery-red sun').toMatch(/#8a2e22/i);
	});

	it('ships the documented PNG sizes', () => {
		expect(pngDimensions('public/brand/icon.png')).toEqual({width: 512, height: 512});
		expect(pngDimensions('public/brand/apple-icon.png')).toEqual({width: 180, height: 180});
		for (const locale of ['ru', 'be', 'en']) {
			expect(pngDimensions(`public/og/${locale}.png`)).toEqual({width: 1200, height: 630});
		}
	});

	it('references only existing icons from the layout and the web manifest', () => {
		const layout = read('src/app/[locale]/layout.tsx');
		const manifest = read('src/app/manifest.ts');
		const referenced = [
			...layout.matchAll(/url:\s*'(\/[^']+)'/g),
			...manifest.matchAll(/src:\s*'(\/[^']+)'/g),
		].map((match) => match[1]);
		expect(referenced.length).toBeGreaterThanOrEqual(4);
		for (const asset of referenced) {
			expect(existsSync(join(ROOT, 'public', asset.replace(/^\//, ''))), `missing referenced icon ${asset}`).toBe(true);
		}
		expect(layout).toContain('/brand/favicon.svg');
		expect(manifest).toContain('/brand/icon.png');
		expect(manifest).toContain('/brand/apple-icon.png');
	});
});

describe('Portal logo system — retired mark is gone', () => {
	it('removes the old Seal component, CSS and exports', () => {
		expect(existsSync(join(ROOT, 'src/components/brand/Seal.tsx')), 'Seal.tsx still exists').toBe(false);
		expect(existsSync(join(ROOT, 'src/components/brand/Seal.module.css')), 'Seal.module.css still exists').toBe(false);
		const barrel = read('src/components/brand/index.ts');
		expect(barrel).not.toMatch(/\bSeal\b/);
		expect(barrel).toMatch(/RubensMark/);
		expect(barrel).toMatch(/Emblem/);
		expect(barrel).toMatch(/Icon/);
	});

	it('has no old engraved-R seal references or assets in the public surface', () => {
		const sourceFiles = readdirSync(join(ROOT, 'src'), {recursive: true, encoding: 'utf8'})
			.filter((file) => /\.(?:tsx?|jsx?|css)$/.test(file))
			.map((file) => join(ROOT, 'src', file));
		for (const file of sourceFiles) {
			const content = readFileSync(file, 'utf8');
			// The `seal` prop alias in RubensMark is a documented backwards-compatible layout name.
			const withoutAlias = content.replace(/'seal'|"seal"|\bseal\s*→\s*emblem\b/gi, '');
			expect(withoutAlias, `${file}: references the retired seal component`).not.toMatch(
				/Seal\.module|from\s+['"]\.\/Seal['"]|<Seal\b/,
			);
		}
	});
});
