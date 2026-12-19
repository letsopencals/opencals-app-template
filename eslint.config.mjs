import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTypeScript from 'eslint-config-next/typescript';

// Next's rules (core web vitals, React, react-hooks, accessibility) and its TypeScript rules.
export default defineConfig([
	...nextVitals,
	...nextTypeScript,
	globalIgnores(['.next/**', 'out/**', 'next-env.d.ts', '.local-packages/**']),
]);
