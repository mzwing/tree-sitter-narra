import { commaSep, commaSep1, fieldName, typeName } from '../shared/combinators.ts'
import { precedence } from '../shared/precedence.ts'

export const expressions = {
  _expression: $ =>
    choice(
      $.identifier,
      $._unsafe_identifier,
      $.integer,
      $.float,
      $.string,
      $.char,
      $.template_string,
      $.true,
      $.false,
      $.parenthesized_expression,
      $.arrow_function,
      $.array_expression,
      $.tuple_expression,
      $.struct_expression,
      $.map_expression,
      $.block,
      $.if_expression,
      $.match_expression,
      $.async_block,
      $.unary_expression,
      $.await_expression,
      $.binary_expression,
      $.is_expression,
      $.ternary_expression,
      $.call_expression,
      $.member_expression,
      $.index_expression,
      $.tagged_template,
    ),
  _unsafe_identifier: $ => alias('unsafe', $.identifier),
  parenthesized_expression: $ => seq('(', $._expression, ')'),
  arrow_function: $ =>
    prec.right(
      precedence.arrow,
      seq(
        optional('async'),
        field('parameters', seq('(', commaSep($.arrow_parameter), ')')),
        optional($._return_type_annotation),
        '=>',
        field('body', choice(prec(1, $.block), $._expression)),
      ),
    ),
  arrow_parameter: $ => seq(field('name', $.identifier), optional(seq(':', field('type', $._type)))),
  array_expression: $ => seq('[', commaSep($._expression), ']'),
  tuple_expression: $ => seq('#[', commaSep($._expression), ']'),
  unary_expression: $ =>
    prec(precedence.unary, seq(field('operator', choice('-', '!', '~')), field('argument', $._expression))),
  await_expression: $ => prec(precedence.unary, seq('await', $._expression)),
  yield_expression: $ => seq('yield', $._expression),
  binary_expression: $ =>
    choice(
      ...(
        [
          [precedence.or, ['||']],
          [precedence.and, ['&&']],
          [precedence.equality, ['==', '!=']],
          [precedence.relational, ['<', '<=', '>', '>=']],
          [precedence.bitOr, ['|']],
          [precedence.bitXor, ['^']],
          [precedence.bitAnd, ['&']],
          [precedence.shift, ['<<', '>>']],
          [precedence.additive, ['+', '-']],
          [precedence.multiplicative, ['*', '/', '%']],
        ] as [number, string[]][]
      ).map(([p, ops]) =>
        prec.left(
          p,
          seq(
            field('left', $._expression),
            field('operator', ops.length === 1 ? ops[0] : choice(...ops)),
            field('right', $._expression),
          ),
        ),
      ),
    ),
  is_expression: $ => prec.left(precedence.is, seq(field('left', $._expression), 'is', field('pattern', $._pattern))),
  ternary_expression: $ =>
    prec.right(
      precedence.ternary,
      seq(
        field('condition', $._expression),
        '?',
        field('consequence', $._expression),
        ':',
        field('alternative', $._expression),
      ),
    ),
  call_expression: $ =>
    prec(
      precedence.postfix,
      seq(
        field('function', $._expression),
        optional(field('type_arguments', $.type_arguments)),
        field('arguments', $.arguments),
      ),
    ),
  arguments: $ => seq('(', commaSep(choice($._expression, $.mutable_argument, $.named_argument)), ')'),
  mutable_argument: $ => seq('mutable', $._expression),
  named_argument: $ => seq(field('name', $.identifier), ':', optional('mutable'), field('value', $._expression)),
  member_expression: $ =>
    prec(
      precedence.postfix,
      seq(
        field('object', $._expression),
        '.',
        field(
          'property',
          choice(
            alias($.identifier, $.property_identifier),
            alias('of', $.property_identifier),
            alias('from', $.property_identifier),
          ),
        ),
      ),
    ),
  index_expression: $ =>
    prec(precedence.postfix, seq(field('object', $._expression), '[', field('index', $._expression), ']')),
  tagged_template: $ =>
    prec(
      precedence.postfix,
      seq(field('tag', choice($.identifier, $.member_expression)), field('template', $.template_string)),
    ),
  struct_expression: $ =>
    choice(
      seq(
        field('name', choice(typeName($), $.scoped_type_identifier)),
        optional(field('type_arguments', $.type_arguments)),
        field('body', $.field_initializer_list),
      ),
      field('body', alias($._anonymous_struct_body, $.field_initializer_list)),
    ),
  field_initializer_list: $ =>
    seq('{', commaSep(choice($.spread_element, $.field_initializer, $.shorthand_field_initializer)), '}'),
  _anonymous_struct_body: $ =>
    choice(
      prec.dynamic(1, seq('{', '}')),
      seq(
        '{',
        choice($.spread_element, $.field_initializer),
        repeat(seq(',', choice($.spread_element, $.field_initializer, $.shorthand_field_initializer))),
        optional(','),
        '}',
      ),
    ),
  field_initializer: $ => seq(field('name', fieldName($)), ':', field('value', $._expression)),
  shorthand_field_initializer: $ => $.identifier,
  spread_element: $ => seq('...', $._expression),
  map_expression: $ =>
    seq(
      field('name', choice(typeName($), $.scoped_type_identifier)),
      optional(field('type_arguments', $.type_arguments)),
      '{',
      commaSep1($.map_entry),
      '}',
    ),
  map_entry: $ =>
    seq(
      field('key', choice($.integer, $.float, $.string, $.char, $.true, $.false, $.unary_expression, $.computed_key)),
      ':',
      field('value', $._expression),
    ),
  computed_key: $ => seq('[', $._expression, ']'),
  if_expression: $ =>
    seq(
      'if',
      '(',
      field('condition', $._expression),
      ')',
      field('consequence', $.block),
      optional(field('alternative', $.else_clause)),
    ),
  else_clause: $ => seq('else', choice($.block, $.if_expression)),
  match_expression: $ => seq('match', '(', field('value', $._expression), ')', field('body', $.match_block)),
  match_block: $ => seq('{', repeat(seq($.match_arm, choice(',', $._line_break))), '}'),
  match_arm: $ =>
    seq(
      field('pattern', $._pattern),
      optional(field('guard', $.match_guard)),
      '=>',
      field('value', choice(prec(1, $.block), $._expression)),
    ),
  match_guard: $ => seq('if', '(', $._expression, ')'),
  async_block: $ => seq('async', $.block),
} satisfies RuleBuilders<string, never>
