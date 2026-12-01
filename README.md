# Vivify Viewer — Body Shop Data Assistant (VB6)

Source and call-graph viewer for the Bodyshop Data Assistant (`BDA.exe`), a
body-shop management application written in VB6 against ADO.

This repository is the app, and it is deliberately almost empty:

```
src/config.ts     the ViewerConfig — title, password, languages, hidden screens
src/main.tsx      mountViewer(viewerConfig)
src/locales/      the language catalogues
public/           the parser's output
legacy/           the source being read (not part of the app, not committed)
```

The viewer itself is [`@vivify/viewer-core`](../vivify.viewer.core), shared with
the other viewer apps. A change to a screen reaches all of them; none holds a
copy of another.

## The codebase it reads

| | |
|---|---|
| VB6 | 84 files, 65,703 lines — 56 `.frm` (54,433 lines), 27 `.bas` (10,937), 1 `.cls` (333) |
| resources | 55 `.frx` files, read by the Form screens but not catalogued as source |
| projects | 1 `.vbp` (`Bodyshop_Assistant`, `Type=Exe`) with 78 members |
| SQL | none as files — it is string literals inside the VB6 code |

English source, Latin-1, CRLF. Everything under `legacy/Source/` is source;
`legacy/Install/` and `legacy/Programs/` hold compiled binaries and are not
charted. The catalogue root is `legacy/Source`, so those never enter the tree.

Six `.frm`/`.bas` files are not members of the project (`AuGlobal.bas`,
`NoSecurity.bas`, `Register.frm`, `SOAP.frm`, `Upload.frm`, `Upsize.frm`), plus
`Generic/Customer.bas`. They are parsed and charted like the rest.

What the parser makes of it:

| | |
|---|---|
| declarations | 1,018 (2,023 symbols including externals) |
| flow charts | 1,102 — one per function, from 84 files |
| call sites | 21,322 → 21,324 edges |
| exact / inferred | 5,039 / 14 |
| external / unresolved | 6,682 / 9,589 |
| entry points | 541 — 473 event handlers, 67 lifecycle, 1 `main` |
| unreachable | 118 (11.6%) |
| call cycles | 0 (4 directly recursive), maximum depth 5 |
| forms | 56, with 3,092 controls and 15 menu items |
| syntax errors | 2 files — `JobForm.frm` (4), `Estimate.frm` (2) |

Call sites that match more than one public procedure: 2. With one project there
is nothing to be ambiguous between except a procedure of the same name in two
modules, and the project's membership settles two of those four; the other two
are in `Register.frm`, which is in no project.

## Generating the data

From `vivify.parser.next`:

```bash
B=../vivify-bodyshop-viewer
S=$B/legacy/Source

node src/index.js build-list $S --out $B/public/source \
     -e bas,cls,frm,ctl,vbp,vbg --clean

node src/index.js chart $S -r $S -o $B/public/viewer -l vb -j 4

node src/index.js build-graph $S --out $B/public \
     --vb . --sql __none --ts __none --java __none

node src/index.js build-projects $S --out $B/public/source

node src/index.js build-forms $S --out $B/public
```

There is no SQL corpus, so `--sql`, `--ts` and `--java` point at a directory
that does not exist, as the Cairo app does. This is about 15 times smaller than
Cairo and every step is minutes: chart 90 s on four workers, `build-graph`
about five minutes (it is still single-threaded), `build-forms` about three.

## Running it

```bash
npm install
npm run dev
```

The site opens on a sign-in page. The password is not in this repository — ask,
or set your own:

```bash
node node_modules/@vivify/viewer-core/scripts/hash-password.mjs '<new password>'
# paste the record into src/config.ts
```

That is a client-side gate on a static site. It keeps the screens behind a
password; it does not protect the files under `public/`, which the web server
hands to anyone who knows a URL. Put the site behind a reverse proxy or an
identity-aware proxy if that matters.

`npm run typecheck` and `npm run lint` are both clean.

## What is not here yet

`src/config.ts` hides three screens, for reasons rather than taste:

| screen | why |
|---|---|
| Screens | the screen and widget hierarchy comes from the TypeScript front end. VB6 forms are read — every `.frm` has a Form screen — but they are not folded into `widgets.json`, so the cross-screen navigation map is absent |
| Schema, Table map | `schema.json` is built from DDL, and this codebase has none: its SQL is in string literals. Tables and queries cannot be listed until those literals are read |

Other gaps worth knowing:

- **45% of call sites are unresolved.** They are almost all member accesses on
  ADO recordsets and controls — `.Value` (1,364), `.Data` (755), `.Fields`
  (725), `.Visible`, `.Enabled`, `.Execute` — which the resolver cannot type
  without the ADO type library. The call graph between the application's own
  procedures is sound; the long tail of library calls is not drawn.
- **541 entry points, 473 of them event handlers.** That is correct for a
  forms application, and it makes the entry-point list long rather than useful.
- Of the 189 images, 7 strings and 139 lists in the `.frx` files, 14 images were
  extracted; 15 are empty wrappers and 34 are not understood. 9 controls are
  not stock VB and are drawn as placeholders.
- Two files have syntax errors (`JobForm.frm`, `Estimate.frm`). What the parser
  recovered from them has not been checked function by function.
- The Analysis unreachable list still offers Java and TypeScript filters and no
  VB6 one.
# site-demo-bodyshop
