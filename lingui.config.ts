import { defineConfig } from '@lingui/cli'

// Messages are written in English in the code and translated in
// `src/locales/ja/messages.po`. No Babel macro: strings go through
// `i18n._('…')` and lazily through `/*i18n*/ { id: '…' }` descriptors, both of
// which `lingui extract` picks up. `lingui compile` writes the TypeScript
// bundles the app imports; it runs before `dev` and `build`.
export default defineConfig({
  sourceLocale: 'en',
  locales: ['en', 'ja'],
  catalogs: [
    {
      path: '<rootDir>/src/locales/{locale}/messages',
      // The strings live in @vivify/viewer-core, not here: this app's `src` is
      // only `config.ts`, `main.tsx` and the catalogues. Extracting from
      // `<rootDir>/src` alone found nothing, and with `--clean` that emptied
      // both catalogues - the English one included. The core is listed by its
      // real path rather than through `node_modules`, so the reference
      // comments stay readable and the symlink is not in the way.
      include: ['<rootDir>/src', '<rootDir>/../vivify.viewer.core/src'],
      exclude: ['**/components/ui/**', '**/locales/**'],
    },
  ],
  compileNamespace: 'ts',
})
