import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const entryDirectory = fileURLToPath(new URL('.', import.meta.url));
const outputDirectory = resolve(process.env.MAKEFUN_OUTPUT_DIR || '/output');

function packageSunriseParcelParade(): void {
  if (outputDirectory === resolve(entryDirectory)) throw new Error('Choose an output directory separate from the entry root.');
  mkdirSync(outputDirectory, { recursive: true });
  cpSync(join(entryDirectory, 'game'), join(outputDirectory, 'game'), { recursive: true });
  mkdirSync(join(outputDirectory, 'screenshots'), { recursive: true });
  if (existsSync(join(entryDirectory, 'screenshots'))) {
    cpSync(join(entryDirectory, 'screenshots'), join(outputDirectory, 'screenshots'), { recursive: true });
  }
  try {
    const dossier = buildDossier(outputDirectory, {
      text_max_bytes: 163840,
      screenshots: { max: 4, max_bytes: 262144 },
      game_max_files: 993,
      game_max_bytes: 50331648,
      game_path_max_bytes: 1000,
    });
    writeFileSync(join(outputDirectory, 'dossier.json'), dossier);
    console.log('Sunrise Parcel Parade packaged with its canonical dossier.');
  } catch (error) {
    if (!(error instanceof DossierError)) throw error;
    console.error('Dossier could not be written: ' + error.message);
    console.error('The orchestrator must supply real Chromium images in screenshots/ before packaging.');
    process.exitCode = 1;
  }
}

packageSunriseParcelParade();
