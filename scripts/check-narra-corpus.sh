#!/usr/bin/env bash
#
# Parses every .nra file of a Narra checkout that nox accepts

set -euo pipefail

accepted_files() {
  local -a files
  mapfile -d '' -t files < <(find "$1" -type f -name '*.nra' -print0)
  local jobs worker index
  jobs="$(getconf _NPROCESSORS_ONLN)"
  for ((worker = 0; worker < jobs; worker++)); do
    (
      for ((index = worker; index < ${#files[@]}; index += jobs)); do
        if nox fmt -c /dev/null --stdin <"${files[index]}" >/dev/null 2>&1; then
          printf '%s\n' "${files[index]}"
        fi
      done
    ) &
  done
  wait
}

main() {
  if [[ $# -ne 1 ]]; then
    echo "usage: check-narra-corpus <narra checkout>" >&2
    exit 2
  fi
  # tree-sitter fails to read a process substitution as --paths, so use a file
  local paths status=0
  paths="$(mktemp)"
  accepted_files "$1" >"${paths}"
  tree-sitter parse -p "${DEVENV_ROOT}" --quiet --stat --paths "${paths}" \
    || status=$?
  rm -f "${paths}"
  return "${status}"
}

main "$@"
