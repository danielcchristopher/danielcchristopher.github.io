import { defineConfig, globalIgnores } from 'eslint/config';
import nextVitals from 'eslint-config-next/core-web-vitals';
import nextTs from 'eslint-config-next/typescript';

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    rules: {
      // Static exports use native anchors so GitHub Pages can handle full-page navigation.
      '@next/next/no-html-link-for-pages': 'off',
    },
  },
  globalIgnores(['.next/**', '.next-dev/**', 'out/**', 'node_modules/**', 'next-env.d.ts', 'public/bakery/**', 'public/murmuration/**']),
]);

export default eslintConfig;
