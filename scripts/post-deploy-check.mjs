// 公開後の確認（NFR10.1、cicd-pipeline.md「公開後の確認」）。
// 本番のアドレスを開き、ページの版の印（<meta name="app-version">）が比べる版のコミットと同じになるまで
// 30秒ごとに最大10回開き直す。同じになったら、応答・見出し・CSP（比べる版の vercel.json の値）を確かめる。
//
// 使い方（環境の値で渡す。秘密の値は使わない）：
//   PRODUCTION_URL=https://<名前>.vercel.app EXPECTED_SHA=<コミット> node scripts/post-deploy-check.mjs
//   （ATTEMPTS・INTERVAL_MS で回数と間隔を変えられる。既定は 10 回・30000 ミリ秒）
// vercel.json は、いまの作業フォルダ（比べる版を取り出したもの）から読む。
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

const SERVICE_NAME = 'ゴミの日カレンダー';
const SHA_PATTERN = /^(?:[0-9a-f]{7,40}|local)$/;

function readSettings(env) {
  const url = env.PRODUCTION_URL ?? '';
  const expectedSha = (env.EXPECTED_SHA ?? '').trim().toLowerCase();
  const attempts = Number(env.ATTEMPTS ?? 10);
  const intervalMs = Number(env.INTERVAL_MS ?? 30_000);
  if (!/^https?:\/\//.test(url)) throw new Error('PRODUCTION_URL（本番のアドレス）が設定されていません。');
  if (!SHA_PATTERN.test(expectedSha)) {
    throw new Error(
      'EXPECTED_SHA（比べる版のコミット）の形が正しくありません。16進数で7〜40文字のコミットの値（短い値も可）を入れてください。',
    );
  }
  if (!Number.isInteger(attempts) || attempts < 1) throw new Error('ATTEMPTS は1以上の整数にしてください。');
  if (!Number.isFinite(intervalMs) || intervalMs < 0) throw new Error('INTERVAL_MS は0以上にしてください。');
  return { url, expectedSha, attempts, intervalMs };
}

async function expectedCsp(cwd) {
  const config = JSON.parse(await readFile(join(cwd, 'vercel.json'), 'utf8'));
  const header = (config.headers ?? [])
    .flatMap((rule) => rule.headers ?? [])
    .find((item) => item.key.toLowerCase() === 'content-security-policy');
  if (header === undefined) throw new Error('vercel.json に CSP がありません。');
  return header.value;
}

/**
 * ページの版の印（Vercel のコミットの40文字の値）が、比べる版と同じか。
 * 手で動かすときに短いコミットの値（7文字以上）を入れても合うように、先頭が一致すればよいとする。
 */
export function versionMatches(version, expectedSha) {
  if (version === null) return false;
  const actual = version.toLowerCase();
  if (expectedSha === 'local') return actual === 'local';
  return actual.startsWith(expectedSha);
}

export function appVersionOf(html) {
  const match = /<meta\s+name="app-version"\s+content="([^"]*)"/i.exec(html);
  return match?.[1] ?? null;
}

/** 開いたページの中身を確かめ、合わない点の一覧を返す（空なら合格）。 */
export function inspectPage({ status, csp, html }, expected) {
  const problems = [];
  if (status < 200 || status >= 300) problems.push(`応答が成功ではありません（${status}）`);
  // 見出し（h1）はプログラムが描くため、配られた HTML ではページのタイトルにサービス名があることを確かめる。
  if (!html.includes(`<title>${SERVICE_NAME}</title>`)) problems.push('見出し（タイトル）にサービス名がありません');
  if (csp !== expected.csp) problems.push('CSP の指示が比べる版の vercel.json と違います');
  return problems;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function openPage(url) {
  const response = await fetch(url, { cache: 'no-store', redirect: 'follow' });
  return {
    status: response.status,
    csp: response.headers.get('content-security-policy'),
    html: await response.text(),
  };
}

async function main() {
  const settings = readSettings(process.env);
  const csp = await expectedCsp(process.cwd());
  let page = null;
  for (let attempt = 1; attempt <= settings.attempts; attempt += 1) {
    try {
      page = await openPage(settings.url);
      const version = appVersionOf(page.html);
      console.log(`試み ${attempt}/${settings.attempts}：版の印 ${version ?? '(なし)'}`);
      if (versionMatches(version, settings.expectedSha)) break;
    } catch (error) {
      console.log(
        `試み ${attempt}/${settings.attempts}：開けませんでした（${error instanceof Error ? error.name : 'Error'}）`,
      );
    }
    page = null;
    if (attempt < settings.attempts) await sleep(settings.intervalMs);
  }
  if (page === null) {
    throw new Error(`本番のページの版が ${settings.expectedSha} になりませんでした。`);
  }
  const problems = inspectPage(page, { csp });
  if (problems.length > 0) throw new Error(problems.join(' / '));
  console.log('公開後の確認：成功（版・応答・見出し・CSP）');
}

main().catch((error) => {
  console.error('公開後の確認：失敗', error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
