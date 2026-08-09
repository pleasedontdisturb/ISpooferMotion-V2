#!/usr/bin/env node
import * as fs from 'fs/promises';
import * as path from 'path';
import { extractLuauAssetIds } from '../src/utils/extractLuauAssetIds';

async function* walk(dir: string): AsyncGenerator<string> {
  for (const dirent of await fs.readdir(dir, { withFileTypes: true })) {
    const res = path.resolve(dir, dirent.name);
    if (dirent.isDirectory()) {
      yield* walk(res);
    } else if (res.endsWith('.lua') || res.endsWith('.luau')) {
      yield res;
    }
  }
}

async function scan(root = process.cwd()) {
  const results: Record<string, { animations: number[]; sounds: number[]; all: number[] }> = {};
  try {
    for await (const filePath of walk(root)) {
      let text: string;
      try {
        text = await fs.readFile(filePath, 'utf8');
      } catch (e) {
        continue;
      }
      const ids = extractLuauAssetIds(text);
      if (ids.all.length > 0) results[filePath] = ids;
    }
  } catch (err) {
    console.error('Scan failed:', err);
    process.exit(1);
  }

  // Print a compact report
  for (const [file, ids] of Object.entries(results)) {
    console.log(file);
    if (ids.animations.length) console.log('  animations:', ids.animations.join(', '));
    if (ids.sounds.length) console.log('  sounds:    ', ids.sounds.join(', '));
    if (ids.all.length && ids.animations.length === 0 && ids.sounds.length === 0)
      console.log('  ids:       ', ids.all.join(', '));
  }
  console.log('Done. Files with matches:', Object.keys(results).length);
}

const arg = process.argv[2];
scan(arg || process.cwd());
