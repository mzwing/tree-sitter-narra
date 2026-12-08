"""Narra grammar for tree-sitter."""

from importlib.resources import files

from ._binding import language


def _get_query(name: str, file: str) -> str:
    query = files(__name__) / file
    result = query.read_text(encoding="utf-8")
    globals()[name] = result
    return result


def __getattr__(name: str) -> str:
    if name == "HIGHLIGHTS_QUERY":
        return _get_query("HIGHLIGHTS_QUERY", "queries/highlights.scm")
    if name == "TAGS_QUERY":
        return _get_query("TAGS_QUERY", "queries/tags.scm")

    message = f"module {__name__!r} has no attribute {name!r}"
    raise AttributeError(message)


__all__ = [
    "HIGHLIGHTS_QUERY",
    "TAGS_QUERY",
    "language",
]


def __dir__() -> list[str]:
    return sorted(
        [
            *__all__,
            "__all__",
            "__builtins__",
            "__cached__",
            "__doc__",
            "__file__",
            "__loader__",
            "__name__",
            "__package__",
            "__path__",
            "__spec__",
        ]
    )
