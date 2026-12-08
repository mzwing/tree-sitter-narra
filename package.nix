{
  generate ? false,
  lib,
  tree-sitter,
}: let
  manifest = lib.importJSON ./tree-sitter.json;
  grammar = lib.head manifest.grammars;
in
  tree-sitter.buildGrammar {
    language = grammar.name;
    inherit (manifest.metadata) version;
    inherit generate;

    src = lib.fileset.toSource {
      root = ./.;
      fileset = lib.fileset.unions [
        ./grammar
        ./grammar.js
        ./package.json
        ./queries
        ./src
        ./tree-sitter.json
      ];
    };

    meta = {
      inherit (manifest.metadata) description;
      homepage = manifest.metadata.links.repository;
      license = lib.licenses.mit;
    };
  }
