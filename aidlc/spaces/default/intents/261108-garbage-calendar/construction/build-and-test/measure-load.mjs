// 初めて開く速さ・2回目以降の速さ（NFR3.1・NFR3.2）を手元で測るための小さな道具。
// Lighthouse のモバイル設定に近い条件（往復 150ms、下り 1.6Mbps、上り 0.75Mbps、CPU 4倍遅く）を
// Chromium の開発者向けの仕組み（CDP）で作り、本番用に作った dist を開いて、
// 「曜日カレンダーが出て、印刷ボタンが押せる」までの時間を測る。
// 手元の配信（scripts/serve-dist.mjs）は圧縮しないので、実際の Vercel（圧縮あり）より遅めに出る。
//
// 使い方（プロジェクトの直下で）：npm run build のあと
//   node aidlc/spaces/default/intents/261108-garbage-calendar/construction/build-and-test/measure-load.mjs
import { spawn } from 'node:child_process';
import { chromium } from '@playwright/test';

const PORT = 4179;
const URL = `http://127.0.0.1:${PORT}/`;
const RUNS = 5;

function startServer() {
  const server = spawn('node', ['scripts/serve-dist.mjs'], {
    env: { ...process.env, PORT: String(PORT) },
    stdio: 'ignore',
  });
  return server;
}

async function waitForServer() {
  for (let i = 0; i < 50; i += 1) {
    try {
      const res = await fetch(URL);
      if (res.ok) return;
    } catch {
      // まだ立ち上がっていない
    }
    await new Promise((r) => setTimeout(r, 100));
  }
  throw new Error('配信が立ち上がりませんでした');
}

async function throttle(page) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Network.enable');
  await cdp.send('Network.emulateNetworkConditions', {
    offline: false,
    latency: 150,
    downloadThroughput: (1.6 * 1024 * 1024) / 8,
    uploadThroughput: (750 * 1024) / 8,
  });
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
}

async function timeToInteractive(page) {
  const start = Date.now();
  await page.goto(URL, { waitUntil: 'commit' });
  await page.getByRole('button', { name: /印刷|Print/ }).first().waitFor({ state: 'visible' });
  await page.getByRole('button', { name: /印刷|Print/ }).first().click({ trial: true });
  return Date.now() - start;
}

const server = startServer();
try {
  await waitForServer();
  const browser = await chromium.launch();
  const first = [];
  const repeat = [];
  for (let i = 0; i < RUNS; i += 1) {
    const context = await browser.newContext({
      viewport: { width: 412, height: 823 },
      isMobile: true,
      locale: 'ja-JP',
    });
    const page = await context.newPage();
    await throttle(page);
    first.push(await timeToInteractive(page));
    repeat.push(await timeToInteractive(page));
    await context.close();
  }
  await browser.close();
  const median = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];
  console.log(`初めて開く（ms）：${first.join(', ')}  中央値 ${median(first)}  上限 3000`);
  console.log(`2回目以降（ms）：${repeat.join(', ')}  中央値 ${median(repeat)}  上限 1000`);
  const ok = Math.max(...first) <= 3000 && Math.max(...repeat) <= 1000;
  console.log(ok ? '結果：上限の内' : '結果：上限を超えた回がある');
  process.exitCode = ok ? 0 : 1;
} finally {
  server.kill();
}
