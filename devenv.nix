{
  config,
  inputs,
  lib,
  pkgs,
  ...
}: {
  overlays = [inputs.js-toolchain-overlay.overlays.default];

  # The cc crate passes --target=arm64-apple-macosx, the same platform the wrapper spells arm64-apple-darwin
  env.NIX_CC_WRAPPER_SUPPRESS_TARGET_WARNING = "1";
  # Queries are copied into the package only by a real build, so the venv gets a built install
  env.UV_NO_EDITABLE = "1";

  languages = {
    javascript = {
      enable = true;
      package = pkgs.node-bin.lts;
      pnpm = {
        enable = true;
        package = lib.defaultTo pkgs.pnpm-bin.latest (pkgs.pnpm-bin.fromProject ./.);
      };
      lsp.enable = false;
    };
    typescript = {
      enable = true;
      lsp.enable = false;
    };
    python = {
      enable = true;
      venv.enable = true;
      uv = {
        enable = true;
        sync.enable = true;
      };
      lsp.package = pkgs.ty;
    };
    rust = {
      enable = true;
      channel = "nightly";
      components = [
        "rustc"
        "cargo"
        "clippy"
        "rustfmt"
        "rust-analyzer"
        "rust-src"
      ];
      cranelift.enable = pkgs.stdenv.hostPlatform.isLinux;
      mold.enable = pkgs.stdenv.hostPlatform.isLinux;
    };
    go = {
      enable = true;
      enableHardeningWorkaround = true;
    };
  };

  packages = [
    pkgs.actionlint
    pkgs.alejandra
    pkgs.cargo-nextest
    pkgs.clang-tools
    pkgs.cmake
    pkgs.deadnix
    pkgs.oxfmt
    pkgs.oxlint
    pkgs.ruff
    pkgs.sccache
    pkgs.shellcheck
    pkgs.shfmt
    pkgs.statix
    pkgs.stdenv.cc
    pkgs.tree-sitter
    inputs.nox.packages.${pkgs.stdenv.hostPlatform.system}.nox
  ];

  # pnpm links an unbuilt bin stub for tree-sitter-cli, which is installed for dsl.d.ts only
  enterShell = lib.mkAfter ''
    export PATH="${lib.makeBinPath [pkgs.tree-sitter]}:$PATH"
  '';

  scripts = {
    check-narra-corpus.exec = ''
      if [[ $# -eq 0 ]]; then
        set -- ${lib.escapeShellArg "${inputs.narra-src}"}
      fi
      bash "$DEVENV_ROOT/scripts/check-narra-corpus.sh" "$@"
    '';
    lint.exec = ''
      set -euo pipefail
      pids=()
      status=0
      for script in "$DEVENV_ROOT"/scripts/lint/*.sh; do
        bash "$script" &
        pids+=("$!")
      done
      for pid in "''${pids[@]}"; do
        wait "$pid" || status=$?
      done
      exit "$status"
    '';
    pnpm-up.exec = let
      major = lib.versions.major config.languages.javascript.pnpm.package.version;
      latestInMajor = pkgs.pnpm-bin.majors.${major};
    in ''
      pnpm pkg set packageManager=pnpm@${latestInMajor.version}
      # The wrapper's pm-on-fail=ignore skips recording the pin in pnpm-lock.yaml; running the pinned version avoids pnpm downloading itself
      ${lib.getExe latestInMajor} install --lockfile-only --pm-on-fail=download
    '';
  };

  enterTest = ''
    tree-sitter --version
    nox --help >/dev/null
    rustc --version
    cargo nextest --version
    sccache --version
    rust-analyzer --version
    tree-sitter test
    cargo test --locked
    go test ./...
    python -m unittest discover -s bindings/python/tests
    pnpm test
    lint
    check-narra-corpus
  '';
}
