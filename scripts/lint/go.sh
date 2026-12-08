#!/usr/bin/env bash
#
# Checks Go formatting and lints

set -euo pipefail

main() {
  cd "${DEVENV_ROOT}"
  local unformatted
  unformatted=$(gofmt -l bindings/go)
  if [[ -n "${unformatted}" ]]; then
    printf '%s\n' "${unformatted}"
    return 1
  fi
  go vet ./...
}

main "$@"
