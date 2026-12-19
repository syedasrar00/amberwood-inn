import { readdir, mkdir } from 'node:fs/promises';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import sharp from 'sharp';

const original = join('data', 'images');
const approved = JSON.parse(await readFile('data/media.json', 'utf8'));
const available = new Set(await readdir(original));
for (const photo of approved) {
  if (!available.has(photo.source)) throw new Error('Missing approved photo: ' + photo.source);
  const destination = join('public', 'images', photo.category);
  await mkdir(destination, { recursive: true });
  const source = sharp(join(original, photo.source)).rotate();
  await source.clone().resize({ width: 720, withoutEnlargement: true }).webp({ quality: 86 }).toFile(join(destination, photo.name + '.webp'));
  await source.resize({ width: 320, withoutEnlargement: true }).webp({ quality: 79 }).toFile(join(destination, photo.name + '-thumb.webp'));
}
