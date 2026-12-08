import { oxlint } from '@mzwing/oxc-config'

const config = oxlint({
  typescript: true,
  ignores: ['src/**', 'target/**', 'build/**', '.venv/**', 'test/corpus/**'],
})

export default {
  ...config,
  globals: {
    grammar: 'readonly',
    alias: 'readonly',
    choice: 'readonly',
    field: 'readonly',
    optional: 'readonly',
    prec: 'readonly',
    repeat: 'readonly',
    seq: 'readonly',
    token: 'readonly',
  },
  overrides: [
    ...(config.overrides ?? []),
    // Tree-sitter uses these patterns as grammar input, including their flags
    {
      files: ['grammar/rules/lexical.ts'],
      rules: { 'regexp/prefer-w': 'off', 'regexp/prefer-d': 'off', 'regexp/use-ignore-case': 'off' },
    },
    // The binding exports the loaded addon synchronously after dynamic imports
    { files: ['bindings/node/index.js'], rules: { 'antfu/no-top-level-await': 'off' } },
  ],
}
