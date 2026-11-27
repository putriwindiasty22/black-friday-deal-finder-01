// FridayFinds hand-in program (Node 22, standard library only).
//
// It gathers the entry for the grader: copies app/ and screenshots/
// from beside this file into the output directory (or
// $MAKEFUN_OUTPUT_DIR outside the grader) and writes
// /output/dossier.json with buildDossier from the vendored make.fun
// library. The copy is byte for byte, so running it twice writes the
// same bytes twice. Leave vendor/makefun-frontend.ts untouched: the
// scorer rebuilds the dossier with its own copy and compares.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Grader constraint: the program runs as an unprivileged user with
// the output directory itself writable but its parent read-only.
// Removing the output directory (or renaming it) is therefore
// impossible, so this program only ever clears what is inside it
// and recreates the directory if it is missing.

import { cpSync, existsSync, mkdirSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const repoRoot = fileURLToPath(new URL(".", import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Fail fast with a clear message if the site is not where it should be,
// instead of handing in a half-empty output directory.
if (!existsSync(join(repoRoot, "app", "index.html"))) {
  throw new Error("app/index.html is missing — nothing to hand in");
}
if (!existsSync(join(repoRoot, "vendor", "makefun-frontend.ts"))) {
  throw new Error("vendor/makefun-frontend.ts is missing — the dossier cannot be built");
}

// Start from an empty output directory so a stale file from an older
// run can never leak into the hand-in. Clear only the directory's
// contents, never the directory itself: the grader runs this program
// as an unprivileged user with the output directory's parent
// read-only, so removing the directory itself fails with EPERM.
if (existsSync(outDir)) {
  for (const entry of readdirSync(outDir)) {
    rmSync(join(outDir, entry), { recursive: true, force: true });
  }
}
// Recreate the directory if it was missing; a no-op when it survived
// the contents-only clear above.
mkdirSync(outDir, { recursive: true });

cpSync(join(repoRoot, "app"), join(outDir, "app"), { recursive: true });

const shotsDir = join(repoRoot, "screenshots");
mkdirSync(join(outDir, "screenshots"), { recursive: true });
if (existsSync(shotsDir)) {
  cpSync(shotsDir, join(outDir, "screenshots"), { recursive: true });
}

// The scorer's own caps (see the kit's RULES.txt): text_max_bytes shapes
// the dossier text; the others refuse an entry the scorer would refuse
// (more than 4 screenshots or one over 256 KiB; more than 993 files and
// directories in app/ or 16 MiB of app files).
writeFileSync(
  join(outDir, "dossier.json"),
  buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    app_max_files: 993,
    app_max_bytes: 16777216,
  }),
);
