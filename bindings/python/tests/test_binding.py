"""Tests for the Narra grammar binding."""

from unittest import TestCase

import tree_sitter_narra

from tree_sitter import Language, Parser


class TestLanguage(TestCase):
    """Exercise the public language capsule."""

    def test_can_load_grammar(self) -> None:
        """Load the grammar into a parser."""
        Parser(Language(tree_sitter_narra.language()))
        assert tree_sitter_narra.HIGHLIGHTS_QUERY  # noqa: S101
