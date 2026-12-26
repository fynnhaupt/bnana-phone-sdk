import { defineConfig, globalIgnores } from 'eslint/config';
import js from '@eslint/js';
import globals from 'globals';
import tseslint from 'typescript-eslint';

export default defineConfig([
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    languageOptions: {
      globals: globals.node,
      parserOptions: { tsconfigRootDir: import.meta.dirname }
    },
    rules: { '@typescript-eslint/no-unused-vars': 'warn', eqeqeq: 'error' }
  },
  {
    // Exports are declared as `interface X extends AmericasmDefine…<{ … }> {}`.
    files: ['tests/tstl*/*.d.ts'],
    rules: {
      '@typescript-eslint/no-empty-object-type': [
        'error',
        { allowInterfaces: 'with-single-extends' }
      ]
    }
  },
  globalIgnores(['node_modules/**'])
]);
