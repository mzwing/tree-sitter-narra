import { oxfmt } from '@mzwing/oxc-config'

export default oxfmt({
  ignores: ['src/**', 'target/**', 'build/**', '.venv/**', 'test/corpus/**', 'pnpm-lock.yaml'],
})
