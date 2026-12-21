// テストの共通の準備：画面の部品のテスト用の確かめ（@testing-library/jest-dom）を Vitest に足し、
// テストごとに描いた画面を片付ける。
// U3：ブラウザの言語を日本語に固定する（jsdom の既定は en-US。既存のテストは日本語の文言を確かめるため）。
// 英語が要るテストは、起動の流れの引数（ブラウザの言語）で en-US を渡す（cicd-pipeline.md）。
import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// node 環境で動くテスト（src/lint など）には window がないので、そのときは何もしない。
if (typeof window !== 'undefined') {
  Object.defineProperty(window.navigator, 'languages', { value: ['ja-JP'], configurable: true });
  Object.defineProperty(window.navigator, 'language', { value: 'ja-JP', configurable: true });
}

afterEach(() => {
  cleanup();
});
