/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** 本番のアドレス（例：https://<名前>.vercel.app）。秘密の値ではない。空なら印刷の下の行に出さない。 */
  readonly VITE_PUBLIC_SITE_URL?: string;
  /** ページの版の印（Vercel のコミットの値。なければ local）。 */
  readonly VITE_APP_VERSION?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
