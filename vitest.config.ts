import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: ['./src/test-setup.ts'],
    include: ['src/**/*.test.{ts,tsx}'],
    restoreMocks: true,
    // 色の丸のスタイルが色の表（colors.ts）と同じ値かをテストで突き合わせるため、app.css の中身を読む。
    css: { include: [/app\.css/] },
    coverage: {
      provider: 'v8',
      include: ['src/domain/**', 'src/storage/**', 'src/i18n/**'],
      exclude: ['**/*.test.*', '**/__fixtures__/**'],
      reporter: ['text', 'json-summary', 'html'],
      reportsDirectory: 'coverage',
      thresholds: {
        lines: 80,
      },
    },
  },
});
