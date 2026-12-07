/**
 * Classical-gallery redesign contracts (2026-12-07, one design source: CANTO).
 *
 * These checks activate automatically as the redesign lands: they are keyed off the
 * new editorial font (Cormorant Garamond) and the artwork manifest (`src/content/art.ts`),
 * so the pre-redesign tree stays green while the contracts are still being built.
 *
 * Contracts under test:
 * - the playful layer is gone once the redesign lands: no Unbounded/Caveat fonts, no old
 *   cartoon illustration/decor imports outside `src/components/brand`;
 * - every artwork in `src/content/art.ts` points at a real local file in `public/art`,
 *   carries credit metadata, has plausible image dimensions and is referenced from `src/`;
 * - every `public/art` file is actually used, and no artwork is loaded from an external
 *   host at runtime (paintings must be local files);
 * - the catalogue/route/metadata contracts stay intact (covered by the other suites).
 */
import {existsSync, readFileSync, statSync} from 'node:fs';
import {join} from 'node:path';
import {describe, expect, it} from 'vitest';
import {listRelativeFiles, readProjectFile} from './helpers';

const ART_MANIFEST = 'src/content/art.ts';
const PUBLIC_ART_DIR = 'public/art';
const LAYOUT = 'src/app/[locale]/layout.tsx';
const TOKENS = 'src/styles/tokens.css';
const COMPONENTS = 'src/styles/components.css';

const layoutSource = readProjectFile(LAYOUT);
const artManifestExists = existsSync(join(process.cwd(), ART_MANIFEST));
// The new editorial font system is in place…
const fontsLanded = layoutSource.includes('Cormorant') && !/Unbounded/.test(layoutSource);
// …and the playful component layer is fully removed (guards stay green while the
// frontend workstream converts the remaining pages). When the old files disappear,
// the removal contracts below become binding.
const legacyRemoved =
	!existsSync(join(process.cwd(), 'src/components/ui/ArtPlate.tsx')) &&
	!existsSync(join(process.cwd(), 'src/components/brand/illustrations'));

const ARTWORK_FILE_PATH = /\/art\/[A-Za-z0-9._-]+\.(?:jpe?g|png|webp|avif|svg)/g;
const ALLOWED_ART_EXTENSIONS = /\.(?:jpe?g|png|webp|avif|svg)$/i;

/** Reads the pixel dimensions of the local artwork formats without any dependency. */
function imageDimensions(file: string): {width: number; height: number; format: string} | null {
	const buffer = readFileSync(file);
	if (buffer.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) {
		return {
			format: 'png',
			width: buffer.readUInt32BE(16),
			height: buffer.readUInt32BE(20),
		};
	}
	if (buffer.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) {
		let offset = 2;
		while (offset + 9 < buffer.length) {
			if (buffer[offset] !== 0xff) {
				offset += 1;
				continue;
			}
			const marker = buffer[offset + 1];
			const length = buffer.readUInt16BE(offset + 2);
			if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
				return {
					format: 'jpeg',
					height: buffer.readUInt16BE(offset + 5),
					width: buffer.readUInt16BE(offset + 7),
				};
			}
			offset += 2 + length;
		}
		return {format: 'jpeg', width: 0, height: 0};
	}
	if (buffer.subarray(0, 4).toString('ascii') === 'RIFF' && buffer.subarray(8, 12).toString('ascii') === 'WEBP') {
		const chunk = buffer.subarray(12, 16).toString('ascii');
		if (chunk === 'VP8X') {
			const width = 1 + buffer.readUIntLE(24, 3);
			const height = 1 + buffer.readUIntLE(27, 3);
			return {format: 'webp', width, height};
		}
		return {format: 'webp', width: 0, height: 0};
	}
	return null;
}

function artManifestText(): string {
	return existsSync(join(process.cwd(), ART_MANIFEST)) ? readProjectFile(ART_MANIFEST) : '';
}

function artPathsFromManifest(): string[] {
	return [...new Set(artManifestText().match(ARTWORK_FILE_PATH) ?? [])];
}

describe('classical redesign — legacy playful layer is replaced', () => {
	it.skipIf(!fontsLanded)('loads no Unbounded or Caveat fonts', () => {
		expect(layoutSource).not.toMatch(/\bUnbounded\b/);
		expect(layoutSource).not.toMatch(/\bCaveat\b/);
		for (const file of [TOKENS, COMPONENTS]) {
			const css = readProjectFile(file);
			expect(css, `${file}: legacy font variable`).not.toMatch(/--font-(?:unbounded|caveat)\b/);
			expect(css, `${file}: legacy font family`).not.toMatch(/['"](?:Unbounded|Caveat)['"]/);
		}
	});

	it.skipIf(!fontsLanded)('uses the new editorial type system', () => {
		const css = `${readProjectFile(TOKENS)}\n${readProjectFile(COMPONENTS)}`;
		expect(css).toContain('Prata');
		expect(css).toContain('Golos Text');
		expect(`${layoutSource}\n${css}`).toMatch(/Cormorant/);
	});

	it.skipIf(!legacyRemoved)('imports no cartoon illustrations or playful decor on public surfaces', () => {
		const publicSurfaces = listRelativeFiles('src')
			.filter((file) => /\.(?:tsx?|jsx?)$/.test(file))
			.filter((file) => !file.startsWith('src/components/brand/'));
		for (const file of publicSurfaces) {
			const content = readProjectFile(file);
			expect(content, `${file}: legacy illustration import`).not.toMatch(
				/from\s+['"]@\/components\/brand\/(?:illustrations|decor)/,
			);
		}
	});

	it.skipIf(!legacyRemoved)('keeps illustrations out of the rendered page components', () => {
		const pageSources = listRelativeFiles('src/app')
			.filter((file) => /\.(?:tsx?|jsx?)$/.test(file))
			.map((file) => readProjectFile(file))
			.join('\n');
		expect(pageSources).not.toMatch(/<ArtPlate\b/);
		expect(pageSources).not.toMatch(/\bCompassSun\b|\bPassportStamp\b|\bPlaneLoop\b/);
	});
});

describe('classical redesign — artwork manifest and local assets', () => {
	it.skipIf(!artManifestExists)('declares an artwork manifest with credit metadata', () => {
		const manifest = artManifestText();
		expect(manifest.length).toBeGreaterThan(400);
		// Each artwork needs provenance: credit and/or source/licence information.
		expect(manifest).toMatch(/credit/i);
		expect(manifest).toMatch(/source|licen[cs]e|public.?domain|wikimedia|museum/i);
	});

	it.skipIf(!artManifestExists)('maps every artwork reference to a local file in public/art', () => {
		const paths = artPathsFromManifest();
		expect(paths.length, 'no artwork file paths in the manifest').toBeGreaterThan(0);
		for (const publicPath of paths) {
			const relativeFile = publicPath.replace(/^\//, '');
			const absoluteFile = join(process.cwd(), 'public', relativeFile);
			expect(existsSync(absoluteFile), `missing local artwork: public${publicPath}`).toBe(true);
			expect(ALLOWED_ART_EXTENSIONS.test(publicPath), `unexpected artwork format: ${publicPath}`).toBe(
				true,
			);
		}
	});

	it.skipIf(!artManifestExists)('uses artwork files that are large enough to be real paintings', () => {
		for (const publicPath of artPathsFromManifest()) {
			const absoluteFile = join(process.cwd(), 'public', publicPath.replace(/^\//, ''));
			if (!existsSync(absoluteFile)) continue;
			const size = statSync(absoluteFile).size;
			// 400 px renditions are legitimately small; full plates are much heavier.
			const minimumSize = /-400\./.test(publicPath) ? 8_000 : 20_000;
			expect(size, `suspiciously small artwork file: ${publicPath}`).toBeGreaterThan(minimumSize);
			if (ALLOWED_ART_EXTENSIONS.test(publicPath) && !/\.svg$/i.test(publicPath)) {
				const dimensions = imageDimensions(absoluteFile);
				expect(dimensions, `unreadable image: ${publicPath}`).not.toBeNull();
				expect(dimensions?.width ?? 0, `artwork too narrow for a gallery plate: ${publicPath}`).toBeGreaterThan(300);
				expect(dimensions?.height ?? 0, `artwork too short: ${publicPath}`).toBeGreaterThan(200);
			}
		}
	});

	it.skipIf(!artManifestExists)('references every local artwork file from the manifest', () => {
		const manifest = artManifestText();
		const artFiles = existsSync(join(process.cwd(), PUBLIC_ART_DIR))
			? listRelativeFiles(PUBLIC_ART_DIR).filter((file) => ALLOWED_ART_EXTENSIONS.test(file))
			: [];
		expect(artFiles.length, 'no local artwork files').toBeGreaterThan(0);
		for (const file of artFiles) {
			const fileName = file.split('/').pop() ?? file;
			expect(manifest, `${file}: artwork file is not listed in src/content/art.ts`).toContain(fileName);
		}
		// Components consume the artwork by id through the manifest, never by hotlink.
		const consumers = listRelativeFiles('src')
			.filter((file) => /\.(?:tsx?|jsx?)$/.test(file))
			.filter((file) => file !== ART_MANIFEST)
			.map((file) => readProjectFile(file))
			.join('\n');
		expect(consumers).toMatch(/from\s+['"]@\/content\/art['"]|from\s+['"]\.\/content\/art['"]/);
	});

	it('loads no artwork from an external host at runtime', () => {
		// Credit/source URLs may appear in the artwork manifest, but public surfaces and
		// styles must never hotlink an image: every plate is a local /art/ file.
		const nonManifestSources = listRelativeFiles('src')
			.filter((file) => /\.(?:tsx?|jsx?|css)$/.test(file))
			.filter((file) => file !== ART_MANIFEST)
			.map((file) => readProjectFile(file))
			.join('\n');
		expect(nonManifestSources).not.toMatch(
			/['"`]\s*https?:\/\/[^'"`\s]+\.(?:jpe?g|png|webp|avif|svg)\b/i,
		);
		expect(nonManifestSources).not.toMatch(
			/url\(\s*['"]?https?:\/\//i,
		);
	});
});

describe('classical redesign — artwork catalogue metadata', () => {
	it.skipIf(!artManifestExists)('gives every artwork a complete museum-label record', async () => {
		const {ART} = (await import('@/content/art')) as {
			ART: Record<
				string,
				{
					id: string;
					title: string;
					artist: string;
					year: string;
					src: string;
					srcSet: string;
					width: number;
					height: number;
					caption: string;
					credit: string;
					license: string;
					source: string;
					focal: string;
				}
			>;
		};
		const entries = Object.entries(ART);
		expect(entries.length, 'too few artworks for the catalogue').toBeGreaterThanOrEqual(10);
		for (const [key, artwork] of entries) {
			expect(artwork.id, `${key}: id must match its key`).toBe(key);
			expect(artwork.title.length, `${key}: title`).toBeGreaterThan(1);
			expect(artwork.artist.length, `${key}: artist`).toBeGreaterThan(1);
			expect(artwork.year.length, `${key}: year`).toBeGreaterThan(1);
			expect(artwork.focal).toMatch(/^\d+(?:\.\d+)?% \d+(?:\.\d+)?%$/);
			expect(artwork.caption.length, `${key}: caption`).toBeGreaterThan(5);
			expect(artwork.credit.length, `${key}: credit`).toBeGreaterThan(5);
			expect(artwork.credit, `${key}: credit must state the licence`).toMatch(/public domain|pd-|cc0|cc by/i);
			expect(artwork.license, `${key}: licence`).toMatch(/public domain|pd-|cc0|cc by/i);
			expect(artwork.source, `${key}: source must be an https provenance URL`).toMatch(/^https:\/\//);

			// Local file, declared dimensions and a responsive srcSet of real renditions.
			expect(artwork.src, `${key}: src must be local`).toMatch(/^\/art\//);
			const srcFile = join(process.cwd(), 'public', artwork.src.replace(/^\//, ''));
			expect(existsSync(srcFile), `${key}: missing ${artwork.src}`).toBe(true);
			const dimensions = imageDimensions(srcFile);
			expect(dimensions, `${key}: unreadable ${artwork.src}`).not.toBeNull();
			expect(dimensions?.width, `${key}: declared width != file width`).toBe(artwork.width);
			expect(dimensions?.height, `${key}: declared height != file height`).toBe(artwork.height);

			const renditions = artwork.srcSet.split(',').map((item) => item.trim()).filter(Boolean);
			expect(renditions.length, `${key}: srcSet needs responsive renditions`).toBeGreaterThanOrEqual(2);
			for (const rendition of renditions) {
				const [path, descriptor] = rendition.trim().split(/\s+/);
				expect(descriptor, `${key}: ${rendition} needs a width descriptor`).toMatch(/^\d+w$/);
				expect(existsSync(join(process.cwd(), 'public', path.replace(/^\//, ''))), `${key}: missing rendition ${path}`).toBe(true);
			}
		}
	});
});

describe('classical redesign — generated art sources catalogue', () => {
	const sourcesPath = 'docs/design/art-sources.md';
	const sourcesExists = existsSync(join(process.cwd(), sourcesPath));
	const sourcesText = sourcesExists ? readProjectFile(sourcesPath) : '';

	it.skipIf(!artManifestExists || !sourcesExists)(
		'lists every manifest artwork with artist, title, source and licence',
		async () => {
			const {ART} = (await import('@/content/art')) as {
				ART: Record<string, {artist: string; title: string; source: string}>;
			};
			expect(sourcesText).toMatch(/Public domain/i);
			expect(sourcesText).toMatch(/commons\.wikimedia\.org/);
			for (const [key, artwork] of Object.entries(ART)) {
				expect(sourcesText, `${key}: no row in ${sourcesPath}`).toContain(`\`${key}\``);
				expect(sourcesText, `${key}: artist missing from ${sourcesPath}`).toContain(artwork.artist);
				expect(sourcesText, `${key}: title missing from ${sourcesPath}`).toContain(artwork.title);
				expect(sourcesText, `${key}: provenance URL missing from ${sourcesPath}`).toContain(artwork.source);
			}
		},
	);
});

describe('classical redesign — image credits document', () => {
	const creditsPath = 'docs/design/image-credits.md';
	const creditsExists = existsSync(join(process.cwd(), creditsPath));
	const creditsText = creditsExists ? readProjectFile(creditsPath) : '';
	const creditsDocumented = creditsText.includes('public/art') || creditsText.includes('/art/');

	it.skipIf(!artManifestExists || !creditsDocumented)(
		'credits every shipped artwork in docs/design/image-credits.md',
		async () => {
			const {ART} = (await import('@/content/art')) as {
				ART: Record<string, {title: string; artist: string; src: string; source: string}>;
			};
			expect(creditsText.length).toBeGreaterThan(500);
			expect(creditsText).toMatch(/public domain|CC0|CC BY/i);
			for (const [key, artwork] of Object.entries(ART)) {
				const file = artwork.src.split('/').pop() ?? artwork.src;
				const documented =
					creditsText.includes(artwork.title) ||
					creditsText.includes(file) ||
					creditsText.includes(artwork.src);
				expect(documented, `${key} (${artwork.title}): no credit row in ${creditsPath}`).toBe(true);
				expect(creditsText, `${key}: artist missing from credits`).toContain(artwork.artist);
			}
		},
	);
});

describe('classical redesign — local artwork asset expectations', () => {
	it('ships public/art assets only with allowed image extensions', () => {
		if (!existsSync(join(process.cwd(), PUBLIC_ART_DIR))) return;
		for (const file of listRelativeFiles(PUBLIC_ART_DIR)) {
			expect(ALLOWED_ART_EXTENSIONS.test(file), `unexpected file in public/art: ${file}`).toBe(true);
			expect(statSync(join(process.cwd(), file)).size, `${file}: empty file`).toBeGreaterThan(10_000);
		}
	});
});
