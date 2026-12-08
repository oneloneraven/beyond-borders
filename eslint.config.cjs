// Flat config for ESLint v10
const tsParser = require('@typescript-eslint/parser');
const tsPlugin = require('@typescript-eslint/eslint-plugin');
const reactHooksPlugin = require('eslint-plugin-react-hooks');
const eslintConfigPrettier = require('eslint-config-prettier/flat');

module.exports = [
  {
    files: ['src/**/*.{ts,tsx,js,jsx}'],
    ignores: ['node_modules/**', 'dist/**', '.vscode/**'],
    languageOptions: {
      parser: tsParser,
      parserOptions: {
        ecmaVersion: 'latest',
        sourceType: 'module',
        ecmaFeatures: { jsx: true },
        project: ['./tsconfig.json'],
      },
    },
    plugins: {
      '@typescript-eslint': tsPlugin,
      'react-hooks': reactHooksPlugin,
    },
    // keep a concise, safe rule set (we avoid spreading plugin configs to prevent
    // incompatibilities with the flat config format)
    rules: {
      // TypeScript
      '@typescript-eslint/no-unused-vars': ['error', { argsIgnorePattern: '^_' }],
      '@typescript-eslint/explicit-function-return-type': 'off',
      // Hooks
      'react-hooks/rules-of-hooks': 'error',
      'react-hooks/exhaustive-deps': 'warn',
      // stylistic
      'no-console': 'warn',
    },
  },
  // The shared logger is the one place that writes to the console.
  { files: ['src/lib/log.js'], rules: { 'no-console': 'off' } },
  // Prettier: turn off ESLint rules that conflict with Prettier (must be last)
  eslintConfigPrettier,
];
