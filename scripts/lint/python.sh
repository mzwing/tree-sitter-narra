#!/usr/bin/env bash
#
# Checks Python formatting, lint and types

set -euo pipefail

main() {
  cd "${DEVENV_ROOT}"
  ruff format --check .
  ruff check .
  ty check
}

main "$@"
