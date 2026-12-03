module.exports = [
  {
    files: ['scripts/**/*.cjs', 'tests/**/*.cjs'],
    languageOptions: {
      ecmaVersion: 'latest',
      sourceType: 'commonjs',
      globals: {
        console: 'readonly',
        process: 'readonly',
        Buffer: 'readonly',
        require: 'readonly',
        module: 'readonly',
        __dirname: 'readonly',
        setTimeout: 'readonly',
        clearTimeout: 'readonly',
      },
    },
    rules: {
      'no-unused-vars': ['warn', { argsIgnorePattern: '^_' }],
      'no-undef': 'error',
    },
  },
  {
    files: [
      'scripts/capture-audio-review.cjs',
      'scripts/capture-locomotion-review.cjs',
      'scripts/capture-locomotion-gameplay.cjs',
      'scripts/capture-combat-audit.cjs',
      'scripts/measure-performance.cjs',
      'tests/e2e/**/*.cjs',
    ],
    languageOptions: {
      globals: {
        document: 'readonly',
        Image: 'readonly',
        localStorage: 'readonly',
        navigator: 'readonly',
        performance: 'readonly',
        requestAnimationFrame: 'readonly',
        window: 'readonly',
      },
    },
  },
];
