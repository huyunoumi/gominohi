// 通しのテスト用の小さな配信（外部の部品は使わない）。
// ビルドした dist を配り、vercel.json の headers を読んで同じ指示（CSP など）を付ける。
// CSP の値は vercel.json の1か所だけに書く（security-design.md）。
//
// 使い方：node scripts/serve-dist.mjs   （PORT・HOST の環境の値で変えられる。既定は 127.0.0.1:4173）
import { createServer } from 'node:http';
import { readFile, stat } from 'node:fs/promises';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = resolve(fileURLToPath(new URL('..', import.meta.url)));
const DIST = join(ROOT, 'dist');
const HOST = process.env.HOST ?? '127.0.0.1';
const PORT = Number(process.env.PORT ?? 4173);

const CONTENT_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.ico': 'image/x-icon',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
};

/**
 * vercel.json の source を正規表現にする。このリポジトリの source は、そのまま正規表現として読める形
 * （"/(.*)"・"/assets/(.*)"・"/((?!assets/).*)"）だけを使う。名前つきの部分（:name）は扱わない。
 */
export function sourceToRegExp(source) {
  if (source.includes(':')) {
    throw new Error(`unsupported source pattern in vercel.json: ${source}`);
  }
  return new RegExp(`^${source}$`);
}

export async function loadHeaderRules(root = ROOT) {
  const config = JSON.parse(await readFile(join(root, 'vercel.json'), 'utf8'));
  return (config.headers ?? []).map((rule) => ({ pattern: sourceToRegExp(rule.source), headers: rule.headers }));
}

export function headersFor(rules, pathname) {
  const result = {};
  for (const rule of rules) {
    if (!rule.pattern.test(pathname)) continue;
    for (const { key, value } of rule.headers) result[key] = value;
  }
  return result;
}

async function resolveFile(pathname) {
  const relative = pathname === '/' ? 'index.html' : decodeURIComponent(pathname).replace(/^\/+/, '');
  const filePath = normalize(join(DIST, relative));
  if (!filePath.startsWith(DIST + sep)) return null;
  try {
    const info = await stat(filePath);
    return info.isFile() ? filePath : null;
  } catch {
    return null;
  }
}

async function main() {
  const rules = await loadHeaderRules();
  await stat(join(DIST, 'index.html')).catch(() => {
    throw new Error('dist/index.html がありません。先に npm run build を動かしてください。');
  });

  const server = createServer(async (request, response) => {
    try {
      const { pathname } = new URL(request.url ?? '/', `http://${HOST}:${PORT}`);
      const filePath = await resolveFile(pathname);
      const headers = headersFor(rules, pathname);
      if (filePath === null) {
        response.writeHead(404, { ...headers, 'Content-Type': 'text/plain; charset=utf-8' });
        response.end('Not Found');
        return;
      }
      const body = await readFile(filePath);
      const contentType = CONTENT_TYPES[extname(filePath)] ?? 'application/octet-stream';
      response.writeHead(200, { ...headers, 'Content-Type': contentType });
      response.end(request.method === 'HEAD' ? undefined : body);
    } catch (error) {
      console.error('[serve-dist]', error instanceof Error ? error.name : 'Error');
      response.writeHead(500, { 'Content-Type': 'text/plain; charset=utf-8' });
      response.end('Internal Server Error');
    }
  });

  server.listen(PORT, HOST, () => {
    console.log(`[serve-dist] http://${HOST}:${PORT}/ (dist + vercel.json headers)`);
  });
}

if (process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error('[serve-dist]', error instanceof Error ? error.message : error);
    process.exit(1);
  });
}
