// ページの大きさの確かめ（NFR3.3）：dist のプログラム（.js）とスタイル（.css）を gzip で圧縮した合計が
// 200KB（200,000 バイト）を超えたら失敗にする。上限の値は変えない（下げて通すことはしない）。
//
// 使い方：npm run build のあとに node scripts/check-bundle-size.mjs
import { readdir, readFile } from 'node:fs/promises';
import { extname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { constants, gzipSync } from 'node:zlib';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const DIST = join(ROOT, 'dist');
export const LIMIT_BYTES = 200 * 1000;
const MEASURED_EXTENSIONS = new Set(['.js', '.css']);

async function listFiles(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map((entry) => {
      const path = join(directory, entry.name);
      return entry.isDirectory() ? listFiles(path) : [path];
    }),
  );
  return nested.flat();
}

export function gzipSize(buffer) {
  return gzipSync(buffer, { level: constants.Z_BEST_COMPRESSION }).length;
}

async function main() {
  let files;
  try {
    files = (await listFiles(DIST)).filter((file) => MEASURED_EXTENSIONS.has(extname(file)));
  } catch {
    throw new Error('dist がありません。先に npm run build を動かしてください。');
  }
  if (files.length === 0) throw new Error('dist にプログラムもスタイルもありません。');

  let total = 0;
  for (const file of files.sort()) {
    const size = gzipSize(await readFile(file));
    total += size;
    console.log(`${relative(ROOT, file)}\t${(size / 1000).toFixed(2)} KB (gzip)`);
  }
  console.log(`合計\t${(total / 1000).toFixed(2)} KB (gzip) / 上限 ${LIMIT_BYTES / 1000} KB`);
  if (total > LIMIT_BYTES) {
    console.error('ページの大きさが上限を超えました（NFR3.3）。');
    process.exitCode = 1;
  }
}

main().catch((error) => {
  console.error('[check-bundle-size]', error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
