/**
 * Delivery-hygiene invariants: no external runtime requests, no cookies or
 * client storage, no third-party scripts, and a package/config surface that
 * stays inside the documented static, dependency-light contract.
 */
import {describe, expect, it} from 'vitest';
import {site} from '@/lib/site';
import {LOCALES, catalogues, flattenStrings, listRelativeFiles, readProjectFile} from './helpers';

const ALLOWED_EXTERNAL_HOSTS = new Set([
	'localhost',
	'127.0.0.1',
	'www.w3.org', // SVG/XML namespaces, not network requests
	'schema.org', // JSON-LD vocabulary identifiers, not network requests
	'www.instagram.com',
	'vk.ru',
	'yandex.ru',
	'digital-belarus.vercel.app',
	'kuzminklk.vercel.app',
	new URL(site.url).hostname,
]);

const SOURCE_EXTENSIONS = /\.(?:tsx?|jsx?|mjs|cjs|css|svg|json)$/;

/** Reads every text source file under src/ (and public/ once assets exist). */
function readSourceTree(): Array<{file: string; content: string}> {
	const files = [...listRelativeFiles('src'), ...listRelativeFiles('public')].filter((file) =>
		SOURCE_EXTENSIONS.test(file),
	);
	return files.map((file) => ({file, content: readProjectFile(file)}));
}

const sources = readSourceTree();

const FORBIDDEN_RUNTIME_PATTERNS: Array<{name: string; pattern: RegExp}> = [
	{name: 'cookies', pattern: /document\.cookie/},
	{name: 'localStorage', pattern: /localStorage/},
	{name: 'sessionStorage', pattern: /sessionStorage/},
	{name: 'IndexedDB', pattern: /indexedDB/},
	{name: 'network fetch', pattern: /\bfetch\s*\(/},
	{name: 'XMLHttpRequest', pattern: /XMLHttpRequest/},
	{name: 'WebSocket', pattern: /new\s+WebSocket/},
	{name: 'sendBeacon', pattern: /navigator\.sendBeacon/},
	{name: 'map iframe', pattern: /<iframe/i},
	{name: 'analytics', pattern: /google-analytics|googletagmanager|gtag\s*\(|ya\.metrika|metrika|hotjar|plausible|posthog|matomo|sentry/i},
	{name: 'social CDN image', pattern: /cdninstagram|fbcdn|images\.unsplash\.com|pexels-photo|cloudinary/i},
	{name: 'font CDN', pattern: /fonts\.googleapis\.com|fonts\.gstatic\.com/},
];

describe('source tree — external requests', () => {
	it('references only approved external hosts', () => {
		for (const {file, content} of sources) {
			// The artwork manifest records public-domain provenance links (museum /
			// Wikimedia source pages). Those are credit metadata, never runtime image
			// requests — the redesign test asserts every plate itself is a local /art/ file.
			if (file === 'src/content/art.ts') continue;
			for (const match of content.matchAll(/https?:\/\/([^\s"'`)>\\]+)/g)) {
				if (match[1].includes('${')) continue; // interpolated, e.g. https://${vercelHost}
				const host = match[1].split('/')[0].split(':')[0];
				expect(ALLOWED_EXTERNAL_HOSTS.has(host), `${file}: unapproved host ${host}`).toBe(true);
			}
		}
	});

	it('never links insecure http:// resources', () => {
		for (const {file, content} of sources) {
			for (const match of content.matchAll(/http:\/\/([^\s"'`)>\\]+)/g)) {
				const host = match[1].split('/')[0];
				// The only tolerated http:// occurrence is an XML namespace declaration.
				expect(host, `${file}: insecure http:// URL`).toBe('www.w3.org');
			}
		}
	});

	it('has no runtime network, storage or analytics code', () => {
		for (const {file, content} of sources) {
			for (const {name, pattern} of FORBIDDEN_RUNTIME_PATTERNS) {
				expect(content, `${file}: ${name}`).not.toMatch(pattern);
			}
		}
	});

	it('embeds raw HTML only for JSON-LD structured data', () => {
		for (const {file, content} of sources) {
			if (content.includes('dangerouslySetInnerHTML')) {
				expect(content, `${file}: raw HTML without JSON-LD`).toContain('application/ld+json');
			}
		}
	});

	it('keeps the map as a link, never an iframe', () => {
		const mapConsumers = sources.filter(({content}) => content.includes('mapUrl'));
		for (const {file, content} of mapConsumers) {
			expect(content, `${file}`).not.toMatch(/<iframe/i);
		}
	});
});

describe('source tree — self-hosted assets', () => {
	it('loads fonts through next/font (build-time download, no runtime CDN)', () => {
		const layout = readProjectFile('src/app/[locale]/layout.tsx');
		expect(layout).toContain('next/font/google');
		expect(layout).not.toMatch(/fonts\.googleapis\.com|fonts\.gstatic\.com|<link[^>]+fonts/i);
	});

	it('configures no remote image patterns', () => {
		const config = readProjectFile('next.config.ts');
		expect(config).not.toMatch(/remotePatterns/);
	});

	it('sends baseline security headers from the static config', () => {
		const config = readProjectFile('next.config.ts');
		for (const header of [
			'X-Content-Type-Options',
			'nosniff',
			'Referrer-Policy',
			'X-Frame-Options',
			'Permissions-Policy',
		]) {
			expect(config, `next.config.ts: missing ${header}`).toContain(header);
		}
	});
});

describe('message catalogue — external requests', () => {
	it('contains no runtime URLs apart from approved profiles', () => {
		for (const locale of LOCALES) {
			for (const {path, value} of flattenStrings(catalogues[locale])) {
				for (const match of value.matchAll(/https?:\/\/([^\s"'`)>\\]+)/g)) {
					const host = match[1].split('/')[0].split(':')[0];
					expect(ALLOWED_EXTERNAL_HOSTS.has(host), `${locale}:${path}: ${host}`).toBe(true);
				}
			}
		}
	});
});

describe('package manifest', () => {
	const pkg = JSON.parse(readProjectFile('package.json')) as {
		name: string;
		version: string;
		private: boolean;
		description: string;
		scripts: Record<string, string>;
		dependencies: Record<string, string>;
		devDependencies: Record<string, string>;
	};

	it('identifies the project as the private Rubens site', () => {
		expect(pkg.name).toBe('rubens');
		expect(pkg.private).toBe(true);
		expect(pkg.version).toMatch(/^\d+\.\d+\.\d+$/);
		expect(pkg.description).toMatch(/Rubens/i);
	});

	it('keeps the documented command surface', () => {
		for (const script of [
			'dev',
			'build',
			'start',
			'typecheck',
			'lint',
			'format',
			'check:i18n',
			'test',
			'check',
		]) {
			expect(pkg.scripts[script], `missing script: ${script}`).toBeTruthy();
		}
		expect(pkg.scripts.check).toBe('pnpm typecheck && pnpm lint && pnpm check:i18n && pnpm test');
	});

	it('has no runtime dependency beyond the documented stack', () => {
		expect(Object.keys(pkg.dependencies).sort()).toEqual([
			'next',
			'next-intl',
			'react',
			'react-dom',
		]);
		expect(Object.keys(pkg.devDependencies)).toEqual(
			expect.arrayContaining([
				'@types/node',
				'@types/react',
				'@types/react-dom',
				'eslint',
				'eslint-config-next',
				'prettier',
				'typescript',
				'vitest',
			]),
		);
		expect(JSON.stringify(pkg)).not.toMatch(
			/@vercel\/analytics|sentry|posthog|plausible|gtag|hotjar/i,
		);
	});
});
