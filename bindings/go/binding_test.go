package tree_sitter_narra_test

import (
	"testing"

	narra "github.com/mzwing/tree-sitter-narra/bindings/go"
	treesitter "github.com/tree-sitter/go-tree-sitter"
)

func TestCanLoadGrammar(t *testing.T) {
	language := treesitter.NewLanguage(narra.Language())
	parser := treesitter.NewParser()
	defer parser.Close()
	if err := parser.SetLanguage(language); err != nil {
		t.Fatalf("loading Narra grammar: %v", err)
	}
}
