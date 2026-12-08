import { commaSep, commaSep1, typeName } from '../shared/combinators.ts'

export const types = {
  _type: $ =>
    choice(
      typeName($),
      $.scoped_type_identifier,
      $.generic_type,
      $.function_type,
      $.tuple_type,
      $.typeof_type,
      $.integer,
      $.const_argument,
    ),
  scoped_type_identifier: $ => seq(field('module', $.identifier), '.', field('name', typeName($))),
  generic_type: $ =>
    prec.right(
      seq(
        field('type', choice(typeName($), $.scoped_type_identifier)),
        field('type_arguments', $.type_arguments),
        optional($.uses_clause),
      ),
    ),
  type_arguments: $ => prec.dynamic(1, seq('<', commaSep1($._type), '>')),
  const_argument: $ => seq('-', $.integer),
  function_type: $ =>
    prec.right(
      seq(
        '(',
        commaSep($.function_type_parameter),
        ')',
        '=>',
        field('return_type', $._result_type),
        optional($.uses_clause),
      ),
    ),
  function_type_parameter: $ => seq(optional(seq(field('name', $.identifier), ':')), field('type', $._type)),
  tuple_type: $ => seq('#[', commaSep($._type), ']'),
  typeof_type: $ => seq('typeof', $.identifier),
} satisfies RuleBuilders<string, never>
