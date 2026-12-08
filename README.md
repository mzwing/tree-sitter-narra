# tree-sitter-narra

[Tree-sitter](https://tree-sitter.github.io/tree-sitter/) grammar for [Narra](https://github.com/lxsmnsyc/narra) (`.nra`), providing syntax highlighting, symbol tags, and bindings for C, Go, Node.js, Python, and Rust.

## Usage

For [Zed](https://zed.dev), install [zed-narra](https://github.com/mzwing/zed-narra). Other editors can use this repository directly with the queries in `queries/`.

To use the parser as a library:

- **Rust**: `cargo add --git https://github.com/mzwing/tree-sitter-narra`
- **Go**: `go get github.com/mzwing/tree-sitter-narra/bindings/go`
- **Node.js**: `pnpm add github:mzwing/tree-sitter-narra`
- **Python**: `uv add git+https://github.com/mzwing/tree-sitter-narra`
- **C**: `make && sudo make install` (or CMake)
- **Nix**: `github:mzwing/tree-sitter-narra`

## Development

Grammar rules live in TypeScript under `grammar/`, re-exported by `grammar.js` for the Tree-sitter CLI.

```sh
devenv shell                 # enter the dev shell
pnpm install                 # install JS dependencies once
tree-sitter generate         # regenerate parser C sources
tree-sitter test             # run corpus and query tests
lint                         # format, lint, and typecheck all languages
check-narra-corpus [path]    # parse all valid .nra files in Narra or a checkout
```

## Credits

[Narra](https://github.com/lxsmnsyc/narra)

## License

[MIT](LICENSE)
