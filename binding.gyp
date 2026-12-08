{
  "targets": [
    {
      "target_name": "tree_sitter_narra_binding",
      "dependencies": [
        "<!(node -p \"require('node-addon-api').targets\"):node_addon_api_except",
      ],
      "include_dirs": [
        "src",
      ],
      # node-addon-api pins macOS 10.7, below the 11.0 floor of current libc++; a later flag wins
      "xcode_settings": {
        "OTHER_CPLUSPLUSFLAGS": ["-mmacosx-version-min=11.0"],
      },
      "sources": [
        "bindings/node/binding.cc",
        "src/parser.c",
        "src/scanner.c",
      ],
      "conditions": [
        ["OS!='win'", {
          "cflags_c": [
            "-std=c11",
          ],
        }, { # OS == "win"
          "cflags_c": [
            "/std:c11",
            "/utf-8",
          ],
        }],
      ],
    }
  ]
}
