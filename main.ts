// Gobble Dash — hand-in program for turkey-run-game-01 (Node 22, standard library only).
//
// The entry itself is the static game in game/ (plain files, no build step, no network).
// This program delivers it: it copies game/ and screenshots/ from beside this file into
// the output directory and writes dossier.json there with the kit's vendored library,
// byte for byte the dossier the gate rebuilds and compares. Outside the grader the
// MAKEFUN_OUTPUT_DIR environment variable stands in for /output:
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate's own caps, named once so the hand-in and the scorer agree on the numbers.
const DOSSIER_TEXT_MAX_BYTES = 163840;
const SCREENSHOT_MAX_COUNT = 4;
const SCREENSHOT_MAX_BYTES = 262144;
const GAME_MAX_FILES = 993;
const GAME_MAX_BYTES = 50331648;
const GAME_PATH_MAX_BYTES = 1000;

function copyTree(sourceName: string, targetName: string): void {
  const sourcePath = join(repoDir, sourceName);
  const targetPath = join(outputDir, targetName);
  mkdirSync(targetPath, { recursive: true });
  const present = existsSync(sourcePath);
  if (present) {
    cpSync(sourcePath, targetPath, { recursive: true });
  }
}

function countTreeBytes(dirPath: string): number {
  let totalBytes = 0;
  const entries = readdirSync(dirPath, { withFileTypes: true });
  for (const entry of entries) {
    const entryPath = join(dirPath, entry.name);
    if (entry.isDirectory()) {
      totalBytes += countTreeBytes(entryPath);
    }
    if (entry.isFile()) {
      totalBytes += statSync(entryPath).size;
    }
  }
  const counted = totalBytes;
  return counted;
}

mkdirSync(outputDir, { recursive: true });
copyTree('game', 'game');
copyTree('screenshots', 'screenshots');

const dossierText = buildDossier(outputDir, {
  text_max_bytes: DOSSIER_TEXT_MAX_BYTES,
  screenshots: { max: SCREENSHOT_MAX_COUNT, max_bytes: SCREENSHOT_MAX_BYTES },
  game_max_files: GAME_MAX_FILES,
  game_max_bytes: GAME_MAX_BYTES,
  game_path_max_bytes: GAME_PATH_MAX_BYTES,
});
writeFileSync(join(outputDir, 'dossier.json'), dossierText);

const gameBytes = countTreeBytes(join(outputDir, 'game'));
console.log(`gobble-dash hand-in: game ${gameBytes} bytes, dossier ${Buffer.byteLength(dossierText)} bytes -> ${outputDir}`);
