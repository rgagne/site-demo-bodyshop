import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

/**
 * The viewer itself is @vivify/viewer-core, consumed from source rather than
 * as a build artefact: there is one consumer per codebase, they are built
 * together, and a prebuilt bundle would only add a step between editing the
 * viewer and seeing it.
 *
 * Two aliases, deliberately distinct: `@core` is the shared package, `@` is
 * this app. Sharing one prefix would make an import's meaning depend on which
 * side of the boundary the file happened to be on.
 */
const core = new URL('./node_modules/@vivify/viewer-core/src', import.meta.url).pathname

export default defineConfig({
  plugins: [react(), tailwindcss()],
  resolve: {
    // resolve through the symlink, not its target, so bare imports in the
    // shared package find this app's node_modules
    preserveSymlinks: true,
    alias: {
      '@vivify/viewer-core/styles.css': `${core}/styles/base.css`,
      '@vivify/viewer-core': `${core}/index.ts`,
      '@core': core,
      '@': new URL('./src', import.meta.url).pathname,
    },
  },
})
