import {defineConfig, globalIgnores} from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

const eslintConfig = defineConfig([
	...nextVitals,
	...nextTs,
	globalIgnores([
		'.next/**',
		'node_modules/**',
		'next-env.d.ts',
		'public/**',
		'coverage/**',
		'.cache/**',
		'.dsh/**',
	]),
	{
		rules: {
			'@typescript-eslint/no-explicit-any': 'error',
		},
	},
]);

export default eslintConfig;
