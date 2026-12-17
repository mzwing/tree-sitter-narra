//! Build script for compiling the tree-sitter-narra C parser and scanner

use std::env;
use std::path::Path;

fn main() {
    let src_dir = Path::new("src");

    let mut c_config = cc::Build::new();
    c_config.std("c11").include(src_dir);

    if env::var("CARGO_CFG_TARGET_ENV").as_deref() == Ok("msvc") {
        c_config.flag("-utf-8");
    }

    if env::var("TARGET").as_deref() == Ok("wasm32-unknown-unknown") {
        let wasm_headers = env::var("DEP_TREE_SITTER_LANGUAGE_WASM_HEADERS").expect(
            "Environment variable DEP_TREE_SITTER_LANGUAGE_WASM_HEADERS must be set by the language crate",
        );
        c_config.include(&wasm_headers);
    }

    let parser_path = src_dir.join("parser.c");
    c_config.file(&parser_path);
    println!("cargo::rerun-if-changed={}", parser_path.display());
    println!("cargo::rerun-if-changed=src/tree_sitter");

    let scanner_path = src_dir.join("scanner.c");
    c_config.file(&scanner_path);
    println!("cargo::rerun-if-changed={}", scanner_path.display());

    c_config.compile("tree-sitter-narra");
}
