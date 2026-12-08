{
  description = "Narra grammar for tree-sitter";

  nixConfig = {
    extra-substituters = ["https://nix-cache.service.mzwing.eu.org"];
    extra-trusted-public-keys = ["nix-cache.service.mzwing.eu.org-1:ZI+74ziFu8O5j5jSAz45VTPo09uLYH7O8F2dBYBQYsk="];
  };

  inputs.nixpkgs.url = "github:NixOS/nixpkgs/nixpkgs-unstable";

  outputs = {
    self,
    nixpkgs,
  }: let
    forAllSystems = nixpkgs.lib.genAttrs [
      "x86_64-linux"
      "aarch64-linux"
      # x86_64-darwin: dropped by nixpkgs 26.11
      "aarch64-darwin"
    ];
  in {
    packages = forAllSystems (system: let
      pkgs = nixpkgs.legacyPackages.${system};
      tree-sitter-narra = pkgs.callPackage ./package.nix {};
    in {
      inherit tree-sitter-narra;
      default = tree-sitter-narra;
    });

    overlays.default = final: prev: let
      tree-sitter-narra = final.callPackage ./package.nix {};
      grammarsScope = prev.tree-sitter.grammarsScope.overrideScope (_: _: {
        inherit tree-sitter-narra;
      });
    in {
      inherit tree-sitter-narra;
      tree-sitter = prev.tree-sitter.overrideAttrs (old: {
        passthru =
          old.passthru
          // {
            inherit grammarsScope;
            inherit (grammarsScope) allGrammars withPlugins;
          };
      });
    };

    checks = forAllSystems (system: let
      pkgs = nixpkgs.legacyPackages.${system};
      inherit (pkgs) lib;
      testSrc = lib.fileset.toSource {
        root = ./.;
        fileset = lib.fileset.unions [
          ./grammar
          ./grammar.js
          ./package.json
          ./queries
          ./src
          ./test
          ./tree-sitter.json
        ];
      };
    in {
      inherit (self.packages.${system}) tree-sitter-narra;

      corpus =
        pkgs.runCommand "tree-sitter-narra-corpus" {
          nativeBuildInputs = [
            pkgs.stdenv.cc
            pkgs.tree-sitter
          ];
        } ''
          cp -r ${testSrc} source
          chmod -R u+w source
          cd source
          export HOME="$TMPDIR/home"
          mkdir -p "$HOME"
          tree-sitter test
          touch "$out"
        '';
    });
  };
}
