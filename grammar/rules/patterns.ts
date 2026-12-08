import { commaSep, fieldName } from '../shared/combinators.ts'
import { precedence } from '../shared/precedence.ts'

export const patterns = {
  _pattern: $ =>
    choice(
      $.identifier,
      $.wildcard_pattern,
      $.integer,
      $.float,
      $.string,
      $.char,
      $.true,
      $.false,
      $.negative_literal,
      $.constructor_pattern,
      $.struct_pattern,
      $.tuple_pattern,
      $.array_pattern,
      $.or_pattern,
      $.comparison_pattern,
    ),
  wildcard_pattern: _ => '_',
  negative_literal: $ => seq('-', choice($.integer, $.float)),
  constructor_pattern: $ =>
    prec.right(
      1,
      choice(
        seq(field('constructor', $.scoped_identifier), optional($._pattern_arguments)),
        seq(field('constructor', $.identifier), $._pattern_arguments),
      ),
    ),
  _pattern_arguments: $ => seq('(', commaSep($._pattern), ')'),
  scoped_identifier: $ =>
    prec(1, seq(field('path', choice($.identifier, $.scoped_identifier)), '.', field('name', $.identifier))),
  struct_pattern: $ => seq('{', commaSep($.field_pattern), '}'),
  field_pattern: $ => seq(field('name', fieldName($)), optional(seq(':', field('pattern', $._pattern)))),
  tuple_pattern: $ => seq('#[', commaSep(choice($._pattern, $.mutable_pattern)), ']'),
  mutable_pattern: $ => seq('mutable', $.identifier),
  array_pattern: $ => seq('[', commaSep(choice($._pattern, $.rest_pattern)), ']'),
  rest_pattern: $ => seq('...', choice($.identifier, '_')),
  or_pattern: $ => prec.left(precedence.orPattern, seq($._pattern, '|', $._pattern)),
  comparison_pattern: $ =>
    seq(field('operator', choice('<', '<=', '>', '>=', '!=')), field('value', prec(precedence.unary, $._expression))),
} satisfies RuleBuilders<string, never>
