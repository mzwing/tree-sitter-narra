#include <stdbool.h>
#include <stddef.h>
#include <stdint.h>

#include "tree_sitter/parser.h"

enum TokenType { kLineBreak, kErrorSentinel };

void* tree_sitter_narra_external_scanner_create(void) { return NULL; }
void tree_sitter_narra_external_scanner_destroy(void* payload) {
  (void)payload;
}
unsigned tree_sitter_narra_external_scanner_serialize(void* payload,
                                                      char* buffer) {
  (void)payload;
  (void)buffer;
  return 0;
}
void tree_sitter_narra_external_scanner_deserialize(void* payload,
                                                    const char* buffer,
                                                    unsigned length) {
  (void)payload;
  (void)buffer;
  (void)length;
}

static bool IsIdentifierChar(int32_t character) {
  return (character >= 'a' && character <= 'z') ||
         (character >= 'A' && character <= 'Z') ||
         (character >= '0' && character <= '9') || character == '_';
}

static bool IsAtEof(const TSLexer* lexer) {
  return lexer->lookahead == 0 && lexer->eof(lexer);
}

static void SkipHorizontalSpace(TSLexer* lexer, bool skip) {
  while (lexer->lookahead == ' ' || lexer->lookahead == '\t' ||
         lexer->lookahead == '\r') {
    lexer->advance(lexer, skip);
  }
}

static void SkipBlockComment(TSLexer* lexer) {
  lexer->advance(lexer, false);
  while (!IsAtEof(lexer)) {
    if (lexer->lookahead == '*') {
      lexer->advance(lexer, false);
      if (lexer->lookahead == '/') {
        lexer->advance(lexer, false);
        break;
      }
    } else {
      lexer->advance(lexer, false);
    }
  }
}

static bool SkipNextLineTrivia(TSLexer* lexer) {
  for (;;) {
    while (lexer->lookahead == ' ' || lexer->lookahead == '\t' ||
           lexer->lookahead == '\r' || lexer->lookahead == '\n') {
      lexer->advance(lexer, false);
    }
    if (lexer->lookahead != '/') {
      return true;
    }
    lexer->advance(lexer, false);
    if (lexer->lookahead == '/') {
      while (lexer->lookahead != '\n' && !IsAtEof(lexer)) {
        lexer->advance(lexer, false);
      }
    } else if (lexer->lookahead == '*') {
      SkipBlockComment(lexer);
    } else {
      return false;
    }
  }
}

static bool NextLineContinues(TSLexer* lexer) {
  if (!SkipNextLineTrivia(lexer)) {
    return false;
  }
  const char* suffix;
  if (lexer->lookahead == 'e') {
    lexer->advance(lexer, false);
    if (lexer->lookahead == 'l') {
      suffix = "lse";
    } else if (lexer->lookahead == 'n') {
      suffix = "nsures";
    } else {
      return false;
    }
  } else if (lexer->lookahead == 'r') {
    lexer->advance(lexer, false);
    suffix = "equires";
  } else {
    return false;
  }
  for (unsigned i = 0; suffix[i]; i++) {
    if (lexer->lookahead != suffix[i]) {
      return false;
    }
    lexer->advance(lexer, false);
  }
  if (IsIdentifierChar(lexer->lookahead)) {
    return false;
  }
  SkipHorizontalSpace(lexer, false);
  return lexer->lookahead != ':';
}

bool tree_sitter_narra_external_scanner_scan(void* payload, TSLexer* lexer,
                                             const bool* valid_symbols) {
  (void)payload;
  if (valid_symbols[kErrorSentinel] || !valid_symbols[kLineBreak]) {
    return false;
  }
  SkipHorizontalSpace(lexer, true);
  if (lexer->lookahead == '\n') {
    lexer->advance(lexer, false);
    lexer->mark_end(lexer);
    if (NextLineContinues(lexer)) {
      return false;
    }
  } else if (lexer->lookahead == '}' || IsAtEof(lexer)) {
    lexer->mark_end(lexer);
  } else {
    return false;
  }
  lexer->result_symbol = kLineBreak;
  return true;
}
