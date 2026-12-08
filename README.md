# tree-sitter-narra

Tree-sitter grammar for [Narra](https://github.com/lxsmnsyc/narra) (`.nra`), with highlight and tags queries in `queries/` and bindings for C, Go, Node, Python, and Rust. Used by [zed-narra](https://github.com/mzwing/zed-narra).

The grammar is written in TypeScript under `grammar/` (`grammar/grammar.ts`, `grammar/rules/`, and `grammar/shared/`); `grammar.js` only re-exports it because the tree-sitter CLI requires a `.js` entry point.

Written against Narra v0.3.2: it parses every `.nra` file in that release's source tree that `narrac fmt` accepts.

## Usage

Enter the development environment with `devenv shell` (provides `tree-sitter`, Node, a C compiler, and `narrac` via `devenv.nix`):

- `tree-sitter generate` — regenerate the parser from `grammar.js`
- `tree-sitter test` — run the corpus and highlight tests
- `lint` — run every `scripts/lint/*.sh` checker (`oxlint`/`oxfmt`/`tsc` for JS/TS, `clang-format`/`clang-tidy` for C/C++, `ruff`/`ty` for Python, `gofmt`/`go vet` for Go, `rustfmt`/`clippy` for Rust, `shellcheck`/`shfmt` for shell); run `pnpm install` once first so `@mzwing/oxc-config` is installed for `oxlint` and `oxfmt`
- `check-narra-corpus <path>` — parse every `.nra` file in a Narra checkout accepted by `narrac fmt --stdin` and print parse statistics

## Credits

Narra is created by [lxsmnsyc](https://github.com/lxsmnsyc/narra).

## License

MIT (see [LICENSE](LICENSE)).
