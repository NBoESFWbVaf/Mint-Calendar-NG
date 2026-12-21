import fs from 'node:fs';
import path from 'node:path';
import { DEFAULT_SETTINGS } from '../src/types/calendar';
import { buildCustomAppletFilesFromRaw } from '../src/utils/appletFileGenerator';

const rootDir = path.resolve(process.cwd());
const upstreamDir = path.join(rootDir, 'src', 'cinnamon-applet');
const outDir = path.join(rootDir, DEFAULT_SETTINGS.customUuid);

const raw = {
  appletJsRaw: fs.readFileSync(path.join(upstreamDir, 'applet.js'), 'utf8'),
  calendarJsRaw: fs.readFileSync(path.join(upstreamDir, 'calendar.js'), 'utf8'),
  eventViewJsRaw: fs.readFileSync(path.join(upstreamDir, 'eventView.js'), 'utf8'),
  metadataJsonRaw: fs.readFileSync(path.join(upstreamDir, 'metadata.json'), 'utf8'),
  settingsSchemaRaw: fs.readFileSync(path.join(upstreamDir, 'settings-schema.json'), 'utf8'),
};

const files = buildCustomAppletFilesFromRaw(DEFAULT_SETTINGS, raw);

fs.rmSync(outDir, { recursive: true, force: true });
fs.mkdirSync(outDir, { recursive: true });

for (const file of files) {
  const targetPath = path.join(outDir, file.name);
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  fs.writeFileSync(targetPath, file.content, 'utf8');
}

console.log(`Synced ${files.length} applet files to ${DEFAULT_SETTINGS.customUuid}/ (v${DEFAULT_SETTINGS.customVersion})`);
