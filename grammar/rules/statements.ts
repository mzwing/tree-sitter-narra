import { assignment, compound, increment } from '../shared/assignment.ts'

export const statements = {
  block: $ => seq('{', repeat($._statement), '}'),
  _statement: $ =>
    choice(
      $.variable_declaration,
      $.expression_statement,
      $.assignment_statement,
      $.compound_assignment_statement,
      $.increment_statement,
      $.return_statement,
      $.break_statement,
      $.continue_statement,
      $.yield_statement,
      $.while_statement,
      $.for_statement,
      $.for_of_statement,
      $.labeled_statement,
      $.unsafe_block,
    ),
  expression_statement: $ => choice(seq($._expression, $._line_break), prec(1, $._expression_ending_with_block)),
  _expression_ending_with_block: $ => prec(1, choice($.if_expression, $.match_expression, $.block, $.async_block)),
  assignment_statement: $ => assignment($, [$._line_break]),
  compound_assignment_statement: $ => compound($, [$._line_break]),
  increment_statement: $ => increment($, [$._line_break]),
  return_statement: $ => seq('return', optional($._expression), $._line_break),
  break_statement: $ => seq('break', optional(field('label', alias($.identifier, $.label))), $._line_break),
  continue_statement: $ => seq('continue', optional(field('label', alias($.identifier, $.label))), $._line_break),
  yield_statement: $ => seq('yield', optional('*'), $._expression, $._line_break),
  while_statement: $ => seq('while', '(', field('condition', $._expression), ')', field('body', $.block)),
  for_of_statement: $ =>
    seq(
      'for',
      optional('await'),
      '(',
      field('kind', choice('const', 'let', 'mutable')),
      field('left', $._binding_pattern),
      'of',
      field('right', $._expression),
      ')',
      field('body', $.block),
    ),
  for_statement: $ =>
    seq(
      'for',
      '(',
      optional(field('initializer', $.for_initializer)),
      ';',
      optional(field('condition', $._expression)),
      ';',
      optional(field('update', $._for_update)),
      ')',
      field('body', $.block),
    ),
  for_initializer: $ => seq('let', $.identifier, optional(seq(':', $._type)), '=', $._expression),
  _for_update: $ =>
    choice(
      alias($._for_assignment, $.assignment_statement),
      alias($._for_compound_assignment, $.compound_assignment_statement),
      alias($._for_increment, $.increment_statement),
      $._expression,
    ),
  _for_assignment: $ => assignment($, []),
  _for_compound_assignment: $ => compound($, []),
  _for_increment: $ => increment($, []),
  labeled_statement: $ =>
    seq(
      field('label', alias(choice($.identifier, 'unsafe'), $.label)),
      ':',
      choice($.while_statement, $.for_statement, $.for_of_statement),
    ),
  unsafe_block: $ => seq('unsafe', $.block),
} satisfies RuleBuilders<string, never>
