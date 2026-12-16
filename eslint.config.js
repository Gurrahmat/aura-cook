import globals from 'globals';

export default [
  {
    ignores: ['dist/**', 'node_modules/**', 'babel.config.cjs', 'jest.config.cjs', 'src/__mocks__/**']
  },
  {
    files: ['src/**/*.{js,jsx}'],
    languageOptions: {
      ecmaVersion: 2024,
      sourceType: 'module',
      parserOptions: {
        ecmaFeatures: { jsx: true }
      },
      globals: {
        ...globals.browser
      }
    },
    rules: {
      'no-undef': 'error',
      'no-unused-vars': ['warn', { varsIgnorePattern: '^React$', argsIgnorePattern: '^_' }],
      'no-debugger': 'error',
      'eqeqeq': ['error', 'always']
    }
  },
  {
    files: ['src/**/__tests__/**/*.{js,jsx}', 'src/setupTests.js'],
    languageOptions: {
      globals: {
        ...globals.browser,
        ...globals.jest,
        ...globals.node
      }
    }
  }
];
