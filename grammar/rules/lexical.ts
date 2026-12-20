export const lexical = {
  identifier: _ => /[A-Za-z_][A-Za-z0-9_]*/,
  _name: $ => choice($.identifier, alias('of', $.identifier), alias('from', $.identifier)),
  comment: _ => token(choice(seq('//', /[^\n]*/), seq('/*', /[^*]*\*+([^/*][^*]*\*+)*/, '/'))),
  integer: _ => /0[xbo][0-9A-Fa-f_]*|[0-9][0-9_]*/,
  float: _ => token(prec(1, /[0-9][0-9_]*(\.[0-9][0-9_]*([eE][+-]?[0-9]*)?|[eE][+-]?[0-9]*)/)),
  string: $ =>
    seq(
      '"',
      repeat(choice(alias(token.immediate(prec(1, /[^"\\\n]+/)), $.string_content), $.escape_sequence)),
      token.immediate('"'),
    ),
  char: _ => /'([^'\\\n]|\\([ntr0\\"'`$]|u\{[0-9A-Fa-f]*\}))*'/,
  escape_sequence: _ => token.immediate(/\\(u\{[0-9A-Fa-f]*\}|.)/),
  template_string: $ =>
    seq(
      '`',
      repeat(
        choice(
          alias(token.immediate(prec(1, /[^`\\$]+|\$/)), $.string_content),
          $.escape_sequence,
          $.template_substitution,
        ),
      ),
      token.immediate('`'),
    ),
  template_substitution: $ => seq(token.immediate(prec(2, '${')), $._expression, '}'),
  true: _ => 'true',
  false: _ => 'false',
} satisfies RuleBuilders<string, never>
