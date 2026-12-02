// Comet Courier — entry program (Node 22, standard library only).
// Pipeline: copy game/ + screenshots/ beside this file into the output
// directory, then build the dossier (buildDossier validates the caps and
// hashes every file) and write /output/dossier.json. The game itself runs
// in the browser from game/: a top-down courier loop — steer the ship,
// collect supply crates, deliver them to the moving beacon ring, survive
// rising waves (combo to x5, near-miss +25, 3 hull lives, fuel timer).
// This file only stages the game for the grader; it never runs gameplay.
import { cpSync, existsSync, mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  buildDossier,
  DossierError,
  type DossierCaps,
} from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
// Guard: an empty/whitespace-only MAKEFUN_OUTPUT_DIR would make mkdirSync
// throw; treat it as unset so the default /output is used instead.
const outDir = process.env.MAKEFUN_OUTPUT_DIR?.trim()
  ? process.env.MAKEFUN_OUTPUT_DIR.trim()
  : '/output';

// The scorer's own caps, from the kit's RULES.txt: game/ at most 993 entries
// and 48 MiB, screenshots at most 4 files of 256 KiB, dossier text 160 KiB.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

function copyTree(name: string): void {
  const src = join(repoRoot, name);
  const dst = join(outDir, name);
  if (!existsSync(src)) {
    throw new Error(`main.ts: ${name}/ is missing from the repository`);
  }
  rmSync(dst, { recursive: true, force: true });
  cpSync(src, dst, { recursive: true });
}

mkdirSync(outDir, { recursive: true });
copyTree('game');
copyTree('screenshots');

try {
  const dossier = buildDossier(outDir, caps);
  writeFileSync(join(outDir, 'dossier.json'), dossier);
  console.log(`Comet Courier: wrote ${outDir}/dossier.json (${dossier.length} bytes)`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
