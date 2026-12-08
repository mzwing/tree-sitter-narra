export function assignment($: GrammarSymbols<string>, end: RuleOrLiteral[]) {
  return seq(field('left', $._expression), '=', field('right', $._expression), ...end)
}
export function compound($: GrammarSymbols<string>, end: RuleOrLiteral[]) {
  return seq(
    field('left', $._expression),
    field('operator', choice('+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '<<=', '>>=')),
    field('right', $._expression),
    ...end,
  )
}
export function increment($: GrammarSymbols<string>, end: RuleOrLiteral[]) {
  return seq(field('argument', $._expression), field('operator', choice('++', '--')), ...end)
}
