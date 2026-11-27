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

function countTreeFiles(dirPath: string): number {
  let totalFiles = 0;
  const entries = readdirSync(dirPath, { withFileTypes: true });
  for (const entry of entries) {
    const entryPath = join(dirPath, entry.name);
    if (entry.isDirectory()) {
      totalFiles += countTreeFiles(entryPath);
    }
    if (entry.isFile()) {
      totalFiles += 1;
    }
  }
  const counted = totalFiles;
  return counted;
}

// Preflight: fail loudly here, with the reason named, rather than letting the
// dossier builder discover a missing tree or an over-cap game downstream.
function preflight(): void {
  const gameSource = join(repoDir, 'game');
  const shotsSource = join(repoDir, 'screenshots');
  if (!existsSync(gameSource)) {
    throw new Error('gobble-dash hand-in: game/ is missing beside main.ts');
  }
  if (!existsSync(shotsSource)) {
    throw new Error('gobble-dash hand-in: screenshots/ is missing beside main.ts');
  }
  const gameFiles = countTreeFiles(gameSource);
  if (gameFiles > GAME_MAX_FILES) {
    throw new Error(`gobble-dash hand-in: game/ holds ${gameFiles} files, over the ${GAME_MAX_FILES} cap`);
  }
  const gameBytes = countTreeBytes(gameSource);
  if (gameBytes > GAME_MAX_BYTES) {
    throw new Error(`gobble-dash hand-in: game/ is ${gameBytes} bytes, over the ${GAME_MAX_BYTES} cap`);
  }
}

preflight();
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
const gameFiles = countTreeFiles(join(outputDir, 'game'));
const shotFiles = countTreeFiles(join(outputDir, 'screenshots'));
console.log(`gobble-dash hand-in: game ${gameFiles} files / ${gameBytes} bytes, ${shotFiles} screenshots, dossier ${Buffer.byteLength(dossierText)} bytes -> ${outputDir}`);
