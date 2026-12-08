#!/usr/bin/env bash
#
# Checks the JavaScript and TypeScript sources

set -euo pipefail

main() {
  cd "${DEVENV_ROOT}"
  oxfmt --check .
  oxlint --deny-warnings
  tsc --noEmit
}

main "$@"
