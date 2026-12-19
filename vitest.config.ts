import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vitest/config';

export default defineConfig({
	resolve: {
		// `server-only` throws outside React's server build; tests run server code directly.
		alias: { 'server-only': fileURLToPath(new URL('./test/server-only.ts', import.meta.url)) },
	},
	test: {
		environment: 'node',
		include: ['**/*.test.ts'],
		// Run app-bridge-next through Vite, which resolves its extensionless `next/*` imports as Next does.
		server: { deps: { inline: [/@opencals\/app-bridge-next/] } },
		exclude: ['node_modules/**', '.next/**', '.local-packages/**'],
	},
});
