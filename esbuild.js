const esbuild = require("esbuild");

const production = process.argv.includes('--production');
const watch = process.argv.includes('--watch');

// Both bundles share one "started / finished" pair, because VS Code's watch task
// treats the first "build finished" line as the signal to launch the extension.
let activeBuilds = 0;

/**
 * @type {import('esbuild').Plugin}
 */
const esbuildProblemMatcherPlugin = {
	name: 'esbuild-problem-matcher',

	setup(build) {
		build.onStart(() => {
			if (activeBuilds++ === 0) {
				console.log('[watch] build started');
			}
		});
		build.onEnd((result) => {
			result.errors.forEach(({ text, location }) => {
				console.error(`✘ [ERROR] ${text}`);
				if (location) {
					console.error(`    ${location.file}:${location.line}:${location.column}:`);
				}
			});
			if (--activeBuilds === 0) {
				console.log('[watch] build finished');
			}
		});
	},
};

/** @type {import('esbuild').BuildOptions} */
const sharedOptions = {
	bundle: true,
	minify: production,
	sourcemap: !production,
	sourcesContent: false,
	logLevel: 'silent',
	plugins: [esbuildProblemMatcherPlugin],
};

/** @type {import('esbuild').BuildOptions} */
const extensionOptions = {
	...sharedOptions,
	entryPoints: ['src/extension.ts'],
	format: 'cjs',
	platform: 'node',
	outfile: 'dist/extension.js',
	external: ['vscode'],
};

/** @type {import('esbuild').BuildOptions} */
const webviewOptions = {
	...sharedOptions,
	entryPoints: ['webview-ui/index.tsx'],
	format: 'iife',
	platform: 'browser',
	target: 'es2022',
	jsx: 'automatic',
	define: { 'process.env.NODE_ENV': production ? '"production"' : '"development"' },
	// The CSS imported by index.tsx is written next to it as media/webview.css.
	outfile: 'media/webview.js',
};

async function main() {
	const contexts = await Promise.all([
		esbuild.context(extensionOptions),
		esbuild.context(webviewOptions),
	]);
	if (watch) {
		await Promise.all(contexts.map((ctx) => ctx.watch()));
	} else {
		try {
			await Promise.all(contexts.map((ctx) => ctx.rebuild()));
		} finally {
			await Promise.all(contexts.map((ctx) => ctx.dispose()));
		}
	}
}

main().catch(e => {
	console.error(e);
	process.exit(1);
});
