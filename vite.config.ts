import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';

// ページの版の印：Vercel がビルドに渡すコミットの値（なければ local）を VITE_APP_VERSION として
// index.html の <meta name="app-version"> に埋め込む（公開後の確認で使う。秘密の値ではない）。
process.env.VITE_APP_VERSION = process.env.VERCEL_GIT_COMMIT_SHA || process.env.VITE_APP_VERSION || 'local';
// 本番のアドレス（VITE_PUBLIC_SITE_URL）は Vercel の環境の値から読む。なければ空（印刷の下の行に出さない）。
process.env.VITE_PUBLIC_SITE_URL ??= '';

export const LICENSE_FILE_NAME = 'third-party-licenses.txt';

/** モジュールの場所から npm の部品の名前を取り出す（node_modules の外なら null）。 */
function packageNameOf(moduleId: string): string | null {
  const match = /[\\/]node_modules[\\/]((?:@[^\\/]+[\\/])?[^\\/]+)/.exec(moduleId);
  return match?.[1]?.replace(/\\/g, '/') ?? null;
}

/**
 * 部品の使用許諾の表示（docs/third-party-assets.md）。MIT は複製に著作権表示と許諾の文を含めることを求めるため、
 * ページに実際に入った部品の LICENSE の全文を dist/third-party-licenses.txt に書き出し、
 * 各プログラムの先頭に、部品ごとの著作権表示とそのファイルの場所を注記として付ける。
 */
interface Notice {
  name: string;
  version: string;
  license: string;
  copyright: string;
  text: string;
}

function noticesFor(moduleIds: Iterable<string>): Notice[] {
  const packages = new Set<string>();
  for (const id of moduleIds) {
    const name = packageNameOf(id);
    if (name !== null) packages.add(name);
  }
  return [...packages].sort().map((name) => {
    const dir = join(process.cwd(), 'node_modules', name);
    const manifest = JSON.parse(readFileSync(join(dir, 'package.json'), 'utf8')) as {
      version: string;
      license?: string;
    };
    let text: string;
    try {
      text = readFileSync(join(dir, 'LICENSE'), 'utf8').trim();
    } catch {
      throw new Error(`${name} の LICENSE が見つかりません。使用許諾を確かめてから取り込んでください。`);
    }
    const copyright = text.split('\n').find((line) => line.startsWith('Copyright')) ?? '';
    return { name, version: manifest.version, license: manifest.license ?? 'UNKNOWN', copyright, text };
  });
}

/** 各プログラムの先頭に付ける注記（縮める処理のあとに付けるので消えない）。 */
function licenseBanner(chunk: { moduleIds: readonly string[] }): string {
  const notices = noticesFor(chunk.moduleIds);
  if (notices.length === 0) return '';
  return (
    '/*! Third-party licenses: /' +
    LICENSE_FILE_NAME +
    ' | ' +
    notices.map((n) => `${n.name} ${n.license} ${n.copyright}`.replace(/\*\//g, '* /')).join(' | ') +
    ' */'
  );
}

function thirdPartyLicenses(): Plugin {
  return {
    name: 'gominohi-third-party-licenses',
    apply: 'build',
    generateBundle(_options, bundle) {
      const notices = noticesFor(
        Object.values(bundle).flatMap((item) => (item.type === 'chunk' ? item.moduleIds : [])),
      );
      if (notices.length === 0) return;

      this.emitFile({
        type: 'asset',
        fileName: LICENSE_FILE_NAME,
        source:
          'ゴミの日カレンダーのページに含まれる部品の使用許諾 / Third-party licenses\n\n' +
          notices.map((n) => `==== ${n.name}@${n.version} (${n.license}) ====\n\n${n.text}\n`).join('\n'),
      });
    },
  };
}

export default defineConfig({
  plugins: [react(), thirdPartyLicenses()],
  build: {
    outDir: 'dist',
    assetsDir: 'assets',
    // スタイルやプログラムをページの中に直接書き込まない（CSP の script-src・style-src 'self' のため）。
    assetsInlineLimit: 0,
    rollupOptions: {
      output: {
        entryFileNames: 'assets/[name]-[hash].js',
        chunkFileNames: 'assets/[name]-[hash].js',
        assetFileNames: 'assets/[name]-[hash][extname]',
        postBanner: licenseBanner,
      },
    },
  },
});
