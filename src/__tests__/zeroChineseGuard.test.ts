import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';

function collectSourceFiles(dir: string): string[] {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  const files: string[] = [];
  for (const entry of entries) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files.push(...collectSourceFiles(full));
    } else if (/\.(ts|tsx|css|html|webmanifest)$/.test(entry.name)) {
      files.push(full);
    }
  }
  return files;
}

describe('Zero-Chinese Guard', () => {
  it('contains zero Chinese characters across src/, index.html, and manifest', () => {
    const srcFiles = collectSourceFiles(path.resolve(process.cwd(), 'src'));
    const extraFiles = [
      path.resolve(process.cwd(), 'index.html'),
      path.resolve(process.cwd(), 'public/manifest.webmanifest'),
    ];
    const cjkRegex = /[\u4e00-\u9fff]/;

    for (const file of [...srcFiles, ...extraFiles]) {
      const content = fs.readFileSync(file, 'utf8');
      expect(cjkRegex.test(content), `Chinese character found in ${file}`).toBe(false);
    }
  });
});
