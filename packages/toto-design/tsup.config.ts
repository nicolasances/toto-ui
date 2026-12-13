import type { Plugin } from 'esbuild'
import { defineConfig } from 'tsup'

/**
 * Keeps the import of ./client in the main entry as an import of the built client file, instead of bundling it.
 *
 * Bundling drops module-level 'use client' directives. Client components (those with hooks or event handlers) live behind
 * src/client.ts, built as its own entry so its directive stays at the top of dist/client.*; the main entry re-exports them from there.
 */
const clientEntryAsExternal: Plugin = {
    name: 'client-entry-as-external',
    setup(build) {

        const extension = build.initialOptions.format === 'esm' ? 'mjs' : 'js'

        build.onResolve({ filter: /^\.\/client$/ }, () => ({ path: `./client.${extension}`, external: true }))
    },
}

// The two builds run in parallel, so neither cleans dist/: the build script does, before tsup.
export default defineConfig([
    { entry: ['src/client.ts'], format: ['cjs', 'esm'], dts: true, external: ['react', 'react-dom'] },
    { entry: ['src/index.ts'], format: ['cjs', 'esm'], dts: true, external: ['react', 'react-dom'], esbuildPlugins: [clientEntryAsExternal] },
])
