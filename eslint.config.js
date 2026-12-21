// 静的チェックの設定（team.md の Code Style、security-design.md 1・2）。
// src/ では、外へ通信する書き方と HTML として差し込む書き方を禁止する（NFR5.1・NFR6.1）。
// scripts/・e2e/ は手元と CI だけで動く道具なので、通信の禁止の対象外にする。
import js from '@eslint/js';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import globals from 'globals';
import tseslint from 'typescript-eslint';

const NETWORK_MESSAGE = '外部への通信は禁止です（project.md の決まり、NFR5.1）。';
const ICON_IMPORT_MESSAGE =
  '@tabler/icons-react は使う絵を名前で取り込んでください（import * as・import()・export * は禁止。NFR3.5）。';

export default tseslint.config(
  {
    ignores: [
      'dist/**',
      'coverage/**',
      'playwright-report/**',
      'test-results/**',
      'node_modules/**',
      'aidlc/**',
      '.claude/**',
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.strict,
  {
    files: ['src/**/*.{ts,tsx}'],
    ...react.configs.flat.recommended,
    languageOptions: {
      ...react.configs.flat.recommended.languageOptions,
      globals: globals.browser,
    },
    settings: { react: { version: 'detect' } },
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ...react.configs.flat['jsx-runtime'],
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    ...reactHooks.configs.flat['recommended-latest'],
  },
  {
    files: ['src/**/*.{ts,tsx}'],
    rules: {
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_', varsIgnorePattern: '^_' }],
      'react/no-danger': 'error',
      'react/no-danger-with-children': 'error',
      'no-restricted-globals': [
        'error',
        { name: 'fetch', message: NETWORK_MESSAGE },
        { name: 'XMLHttpRequest', message: NETWORK_MESSAGE },
        { name: 'WebSocket', message: NETWORK_MESSAGE },
        { name: 'EventSource', message: NETWORK_MESSAGE },
        { name: 'Image', message: NETWORK_MESSAGE },
        { name: 'open', message: NETWORK_MESSAGE },
      ],
      'no-restricted-properties': [
        'error',
        { object: 'navigator', property: 'sendBeacon', message: NETWORK_MESSAGE },
        { object: 'window', property: 'open', message: NETWORK_MESSAGE },
        { object: 'window', property: 'fetch', message: NETWORK_MESSAGE },
        { object: 'window', property: 'XMLHttpRequest', message: NETWORK_MESSAGE },
        { object: 'window', property: 'WebSocket', message: NETWORK_MESSAGE },
        { object: 'window', property: 'EventSource', message: NETWORK_MESSAGE },
        { object: 'window', property: 'Image', message: NETWORK_MESSAGE },
        { object: 'globalThis', property: 'fetch', message: NETWORK_MESSAGE },
        { object: 'self', property: 'fetch', message: NETWORK_MESSAGE },
      ],
      'no-restricted-syntax': [
        'error',
        { selector: "NewExpression[callee.name='Image']", message: NETWORK_MESSAGE },
        {
          selector: "ImportExpression[source.type!='Literal']",
          message: '読み込む先を決め打ちにしない import() は禁止です（外部のアドレスを読まないため）。',
        },
        {
          selector: 'ImportExpression > Literal[value=/^(https?:)?\\/\\//]',
          message: NETWORK_MESSAGE,
        },
        {
          selector: "JSXAttribute[name.name='dangerouslySetInnerHTML']",
          message: 'HTML として差し込む書き方は禁止です（NFR6.1）。',
        },
        // U2（NFR3.5）：アイコンの部品は名前で取り込み、使った絵だけをビルドに入れる。
        // 同じ配列に足す（別の設定ブロックに書くと、この配列が丸ごと置き換わり上の禁止が消えるため）。
        {
          selector: "ImportDeclaration[source.value='@tabler/icons-react'] > ImportNamespaceSpecifier",
          message: ICON_IMPORT_MESSAGE,
        },
        {
          selector: "ImportExpression > Literal[value='@tabler/icons-react']",
          message: ICON_IMPORT_MESSAGE,
        },
        {
          selector: "ExportAllDeclaration[source.value='@tabler/icons-react']",
          message: ICON_IMPORT_MESSAGE,
        },
      ],
    },
  },
  {
    files: ['scripts/**/*.mjs', 'e2e/**/*.ts', '*.config.{js,ts}'],
    languageOptions: { globals: globals.node },
  },
);
