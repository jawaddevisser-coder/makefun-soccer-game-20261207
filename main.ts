// Sunset Strikers — main.ts
// The entrypoint: hand the game in. It copies game/ and screenshots/ from
// this repository to the output directory and writes the dossier there with
// buildDossier from vendor/makefun-game.ts. Node 22 standard library only.

import { chmodSync, cpSync, lstatSync, mkdirSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoRoot = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// Start from an empty output directory so the two grader runs agree.
// NEVER delete, rename, recreate or chmod outDir itself: in the grader it
// is a mount point the program does not own, and removing it fails. Only
// its contents are cleared.
mkdirSync(outDir, { recursive: true });
for (const name of readdirSync(outDir)) {
  rmSync(join(outDir, name), { recursive: true, force: true });
}

// The game and its screenshots, exactly as they are in the repository.
cpSync(join(repoRoot, 'game'), join(outDir, 'game'), { recursive: true });
cpSync(join(repoRoot, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });

// The grader requires what is left in the output to be mode 0644 for files
// and 0755 for folders, whatever mode the repository files were handed in
// with, so fix the copied trees' modes (the dossier below is written 0644).
for (const top of ['game', 'screenshots']) {
  const stack = [join(outDir, top)];
  while (stack.length > 0) {
    const p = stack.pop()!;
    const st = lstatSync(p);
    if (st.isDirectory()) {
      chmodSync(p, 0o755);
      for (const name of readdirSync(p)) stack.push(join(p, name));
    } else {
      chmodSync(p, 0o644);
    }
  }
}

// The dossier: the one buildDossier writes from the handed-in files.
writeFileSync(
  join(outDir, 'dossier.json'),
  buildDossier(outDir, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
  }),
  { mode: 0o644 },
);
// writeFileSync's mode is masked by the process umask, so set it outright.
chmodSync(join(outDir, 'dossier.json'), 0o644);
