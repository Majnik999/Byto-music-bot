import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const emojisPath = path.join(__dirname, '../config/emojis.json');
const emojis = JSON.parse(fs.readFileSync(emojisPath, 'utf-8'));

export function getEmoji(name) {
  const entry = emojis?.[name];
  if (!Array.isArray(entry)) return '';

  const custom = typeof entry[1] === 'string' ? entry[1].trim() : '';
  if (custom) return custom;

  const def = typeof entry[0] === 'string' ? entry[0] : '';
  return def;
}
