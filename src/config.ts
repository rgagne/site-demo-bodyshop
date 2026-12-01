import type { ViewerConfig } from '@vivify/viewer-core'
import { messages as en } from '@/locales/en/messages.ts'
import { messages as ja } from '@/locales/ja/messages.ts'

/**
 * Everything specific to the Body Shop (BDA) viewer. The viewer itself is
 * @vivify/viewer-core.
 *
 * Only this PBKDF2-SHA256 record is in the code - the plaintext is not, and
 * should not be added here. The browser derives the same hash from what is
 * typed and compares. To set or rotate it:
 *
 *   node node_modules/@vivify/viewer-core/scripts/hash-password.mjs '<new>'
 *
 * and paste the result below. Rotating signs everyone out, because the proof
 * kept in localStorage is the hash itself.
 *
 * This is a client-side gate on a static site. It keeps the screens behind a
 * password; it does not protect the files under public/, which the web server
 * serves to anyone who knows a URL. Put the site behind a reverse proxy or an
 * identity-aware proxy if that matters.
 */
export const viewerConfig: ViewerConfig = {
  title: 'Body shop source explorer',

  password: {
    salt: 'c22972868f57611580b8877eb3be5f2f',
    iterations: 100000,
    hash: '9d5e4240e1dce43c5f99d8a10fd08b50877b8620cec9c7c266888e14b195ec3b',
  },

  // The interface speaks English and Japanese. A language is one entry here
  // plus a translated `src/locales/<code>/messages.po`; the first is the
  // fallback when the browser asks for something else. The source itself is
  // English.
  locales: [
    { code: 'en', label: 'EN', messages: en },
    { code: 'ja', label: '日本語', messages: ja },
  ],

  // Screens with no data behind them for this codebase. `widgets.json` comes
  // from the TypeScript front end, and `schema.json` from SQL DDL, of which
  // this codebase has none: its SQL is string literals inside VB6 code, so
  // there are no tables or stored procedures to chart.
  hiddenScreens: ['screens', 'schema', 'schema-map'],
}
