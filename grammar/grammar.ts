import { declarations } from './rules/declarations.ts'
import { expressions } from './rules/expressions.ts'
import { lexical } from './rules/lexical.ts'
import { patterns } from './rules/patterns.ts'
import { statements } from './rules/statements.ts'
import { types } from './rules/types.ts'

export default grammar({
  name: 'narra',
  word: $ => $.identifier,
  extras: $ => [/\s/, $.comment],
  externals: $ => [$._line_break, $._error_sentinel],
  supertypes: $ => [$._expression, $._statement, $._type, $._pattern, $._declaration],
  conflicts: $ => [
    [$._expression, $.scoped_type_identifier],
    [$._expression, $.arrow_parameter],
    [$.block, $._anonymous_struct_body],
    [$.await_expression, $.binary_expression, $.call_expression],
    [$.unary_expression, $.binary_expression, $.call_expression],
    [$.binary_expression, $.call_expression],
    [$._expression, $._type],
    [$.arrow_parameter, $._type],
    [$._expression, $.arrow_parameter, $._type],
    [$.tuple_expression, $.tuple_type],
    [$._expression, $.const_argument],
    [$.binary_expression, $.call_expression, $.comparison_pattern],
    [$.arrow_parameter, $.function_type_parameter],
    [$._expression, $.struct_expression, $.map_expression],
    [$._expression, $.struct_expression, $.map_expression, $.generic_type],
    [$.uses_clause],
  ],
  rules: {
    source_file: $ => repeat($._declaration),
    _declaration: $ =>
      choice(
        $.import_declaration,
        $.function_declaration,
        $.variable_declaration,
        $.type_alias_declaration,
        $.struct_declaration,
        $.enum_declaration,
        $.trait_declaration,
        $.implement_declaration,
        $.distinct_type_declaration,
        $.test_declaration,
        $.extern_block,
      ),
    ...lexical,
    ...declarations,
    ...statements,
    ...expressions,
    ...types,
    ...patterns,
  },
})
