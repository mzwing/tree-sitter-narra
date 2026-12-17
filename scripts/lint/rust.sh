#!/usr/bin/env bash
#
# Checks Rust formatting, lints, and docs

set -euo pipefail

main() {
  cd "${DEVENV_ROOT}"
  cargo fmt --check
  cargo clippy --all-targets --locked -- \
    -D warnings \
    -Z "crate-attr=feature(strict_provenance_lints, non_exhaustive_omitted_patterns_lint, unqualified_local_imports, must_not_suspend)" \
    -W implicit-provenance-casts \
    -W non-exhaustive-omitted-patterns \
    -W unqualified-local-imports \
    -W must-not-suspend
  RUSTDOCFLAGS="-D warnings" cargo doc --no-deps --document-private-items --locked
}

main "$@"
