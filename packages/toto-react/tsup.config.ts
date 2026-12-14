import type { Plugin } from 'esbuild';
import { defineConfig } from 'tsup';

/**
 * Keeps the import of ./client in the main entry as an import of the built client file, instead of bundling it.
 *
 * Bundling drops module-level 'use client' directives. The client components live behind src/client.ts, built as its own entry so its
 * directive stays at the top of dist/client.*; the main entry re-exports them from there.
 */
const clientEntryAsExternal: Plugin = {
  name: 'client-entry-as-external',
  setup(build) {

    const extension = build.initialOptions.format === 'esm' ? 'mjs' : 'js';

    build.onResolve({ filter: /^\.\/client$/ }, () => ({ path: `./client.${extension}`, external: true }));
  },
};

const external = ['react', 'react-dom', 'next', 'toto-design'];

// The two builds run in parallel, so neither cleans dist/: the build script does, before tsup.
export default defineConfig([
  { entry: { client: 'src/client.ts' }, format: ['cjs', 'esm'], dts: true, external },
  {
    entry: {
      index: 'src/index.ts',
      server: 'src/server.ts',
      'server/stt/route': 'src/server/stt/route.ts',
      'server/tts/synthesize/route': 'src/server/tts/synthesize/route.ts',
    },
    format: ['cjs', 'esm'],
    dts: true,
    splitting: false,
    external,
    esbuildPlugins: [clientEntryAsExternal],
  },
]);
