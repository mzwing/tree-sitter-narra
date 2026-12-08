#!/usr/bin/env bash
#
# Checks C and C++ code against Google style

set -euo pipefail

main() {
  cd "${DEVENV_ROOT}"
  local -a c_files=(src/scanner.c bindings/c/tree_sitter/tree-sitter-narra.h bindings/python/tree_sitter_narra/binding.c)
  local -a python_includes
  read -r -a python_includes <<<"$(python3-config --includes)"
  local node_include addon_include cxx_include
  node_include="$(dirname "$(dirname "$(command -v node)")")/include/node"
  addon_include="$(node -p 'require("node-addon-api").include_dir')"
  cxx_include="$(clang++ -E -x c++ - -v </dev/null 2>&1 | awk '/^ .*\/include\/c\+\+\/v1$/ && !found {print $1; found = 1}')"
  clang-format --dry-run --Werror "${c_files[@]}" bindings/node/binding.cc
  local -a pids=()
  local status=0
  clang-tidy --quiet --warnings-as-errors='*' src/scanner.c -- -std=c11 -Isrc &
  pids+=("$!")
  clang-tidy --quiet --warnings-as-errors='*' bindings/c/tree_sitter/tree-sitter-narra.h -- -x c -std=c11 &
  pids+=("$!")
  # Python.h is the required umbrella header and Python defines callback signatures
  clang-tidy --quiet --checks='-misc-include-cleaner,-bugprone-easily-swappable-parameters' --warnings-as-errors='*' bindings/python/tree_sitter_narra/binding.c -- -std=c11 "${python_includes[@]}" &
  pids+=("$!")
  # Node's umbrella header and registration macro own these declarations
  clang-tidy --quiet --checks='-misc-include-cleaner,-misc-use-anonymous-namespace' --warnings-as-errors='*' bindings/node/binding.cc -- -std=c++17 -isystem "${cxx_include}" -isystem "${node_include}" -isystem "${addon_include}" &
  pids+=("$!")
  local pid
  for pid in "${pids[@]}"; do
    wait "${pid}" || status=$?
  done
  return "${status}"
}

main "$@"
