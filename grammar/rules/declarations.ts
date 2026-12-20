import { commaSep, commaSep1, fieldName, sep1, typeName } from '../shared/combinators.ts'

export const declarations = {
  attribute: $ =>
    seq('@', field('name', choice($.identifier, alias('const', $.identifier))), optional($.attribute_arguments)),
  attribute_arguments: $ => seq('(', commaSep(choice($.string, $.target_argument)), ')'),
  target_argument: $ => seq(field('name', $.identifier), '=', field('value', $.scoped_identifier)),
  import_declaration: $ =>
    seq('import', choice($.namespace_import, $.named_imports), 'from', field('source', $.string), $._line_break),
  namespace_import: $ => seq('*', 'as', $.identifier),
  named_imports: $ => seq('{', commaSep($.import_specifier), '}'),
  import_specifier: $ => seq(field('name', $._name), optional(seq('as', field('alias', $.identifier)))),
  _function_prefix: $ => seq(repeat($.attribute), optional('export'), optional('async'), 'function', optional('*')),
  _return_type_annotation: $ => seq(':', field('return_type', $._result_type)),
  _function_signature: $ =>
    seq(
      $._function_prefix,
      field('name', $._name),
      optional(field('type_parameters', $.type_parameters)),
      field('parameters', $.parameters),
      optional($._return_type_annotation),
      optional($.uses_clause),
    ),
  _function_contracts: $ =>
    choice(
      seq($.requires_clause, repeat($.requires_clause), repeat($.ensures_clause)),
      seq($.ensures_clause, repeat($.ensures_clause)),
    ),
  function_declaration: $ => seq($._function_signature, optional($._function_contracts), field('body', $.block)),
  function_signature: $ => seq($._function_signature, $._line_break),
  _result_type: $ => prec.right(seq($._type, optional(seq('from', field('source', $.identifier))))),
  uses_clause: $ => seq('uses', choice(sep1($.identifier, ','), seq('(', commaSep1($.identifier), ')'))),
  requires_clause: $ => seq('requires', field('condition', $._expression), optional($._line_break)),
  ensures_clause: $ => seq('ensures', field('pattern', $._pattern), optional($._line_break)),
  type_parameters: $ => seq('<', commaSep1(choice($.type_parameter, $.const_parameter, $.effect_parameter)), '>'),
  type_parameter: $ =>
    seq(field('name', choice($.identifier, alias('effect', $.identifier))), optional(seq(':', sep1(typeName($), '&')))),
  const_parameter: $ => seq('const', field('name', $.identifier), ':', field('type', $._type)),
  effect_parameter: $ => seq('effect', field('name', $.identifier)),
  parameters: $ => seq('(', commaSep($.parameter), ')'),
  parameter: $ =>
    seq(
      optional(choice('mutable', 'escaping')),
      field('name', choice($.identifier, alias('escaping', $.identifier))),
      ':',
      field('type', $._type),
      optional(seq('=', field('default', $._expression))),
    ),
  variable_declaration: $ =>
    seq(
      optional('export'),
      field('kind', choice('const', 'let')),
      field('pattern', $._binding_pattern),
      optional(seq(':', field('type', $._type))),
      '=',
      field('value', choice($._expression, $.yield_expression)),
      $._line_break,
    ),
  _binding_pattern: $ =>
    choice($.identifier, $.struct_pattern, $.tuple_pattern, $.array_pattern, $.constructor_pattern),
  type_alias_declaration: $ =>
    seq(
      optional('export'),
      'type',
      field('name', typeName($)),
      optional(field('type_parameters', $.type_parameters)),
      '=',
      field('value', $._type),
      $._line_break,
    ),
  _struct_prefix: _ => seq(optional('export'), optional('opaque'), 'struct'),
  _enum_prefix: _ => seq(optional('export'), 'enum'),
  _distinct_type_prefix: _ => seq(optional('export'), optional('opaque'), 'distinct', 'type'),
  _type_clauses: $ => choice(seq($.implements_clause, optional($.derives_clause)), $.derives_clause),
  struct_declaration: $ =>
    seq(
      $._struct_prefix,
      field('name', typeName($)),
      optional(field('type_parameters', $.type_parameters)),
      optional($._type_clauses),
      field('body', $.field_declaration_list),
    ),
  implements_clause: $ => seq('implements', sep1(typeName($), ',')),
  derives_clause: $ => seq('derives', sep1(typeName($), ',')),
  field_declaration_list: $ => seq('{', repeat(seq($.field_declaration, choice(',', $._line_break))), '}'),
  field_declaration: $ =>
    seq(field('name', fieldName($)), ':', field('type', $._type), optional(seq('=', field('default', $._expression)))),
  enum_declaration: $ =>
    seq(
      $._enum_prefix,
      field('name', typeName($)),
      optional(field('type_parameters', $.type_parameters)),
      optional($._type_clauses),
      field('body', $.enum_variant_list),
    ),
  enum_variant_list: $ => seq('{', repeat(seq($.enum_variant, choice(',', $._line_break))), '}'),
  enum_variant: $ => seq(field('name', $.identifier), optional(seq('(', commaSep($.field_declaration), ')'))),
  trait_declaration: $ =>
    seq(optional('export'), 'trait', field('name', typeName($)), field('body', $.declaration_list)),
  implement_declaration: $ =>
    seq('implement', field('trait', typeName($)), 'for', field('type', $._type), field('body', $.declaration_list)),
  declaration_list: $ => seq('{', repeat(choice($.function_declaration, $.function_signature)), '}'),
  distinct_type_declaration: $ =>
    seq(
      $._distinct_type_prefix,
      field('name', typeName($)),
      '=',
      field('value', $._type),
      optional($._type_clauses),
      optional($.refinement),
      $._line_break,
    ),
  refinement: $ => seq('requires', sep1($._pattern, '&&')),
  extern_block: $ =>
    seq(repeat($.attribute), 'extern', field('body', $.declaration_list), 'from', field('library', $.string)),
  test_declaration: $ => seq('test', field('name', $.string), field('body', $.block)),
} satisfies RuleBuilders<string, never>
