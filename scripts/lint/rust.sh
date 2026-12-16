#!/usr/bin/env bash
#
# Checks Rust formatting and lints

set -euo pipefail

main() {
  cd "${DEVENV_ROOT}"
  cargo fmt --check
  cargo clippy --all-targets --locked -- -D warnings -W clippy::pedantic
}

main "$@"
