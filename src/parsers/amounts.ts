import { BankType } from '../types'

// Keep each capture tied to its column, including zero and credit balances.
const money = String.raw`(?:(?:PHP|₱|P)[ \t]*)?(-?(?:\d{1,3}(?:,\d{3})+|\d+)\.\d{2}-?)`
const space = String.raw`[ \t]+`
const row = (count: number) => Array(count).fill(money).join(space)

function values(text: string, pattern: string) {
  return Array.from(text.matchAll(new RegExp(pattern, 'gim')), match =>
    match.slice(1).map(raw => Number(raw.replace(/,/g, '').replace(/^(.+)-$/, '-$1'))),
  )
}

function unique(numbers: number[]) {
  return new Set(numbers).size === 1 && Number.isFinite(numbers[0]) ? numbers[0] : null
}

export function extractAmounts(input: string, bank: BankType) {
  const text = input.replace(/\r/g, '').replace(/^[ \t]+|[ \t]+$/gm, '')
  if (bank === BankType.RCBC) {
    const previous = values(text, `^${money}\\nPREVIOUS BALANCE$`)
    const due = values(text, `^${money}\\n${money}\\nMINIMUM\\s+PAYMENT DUE\\s+TOTAL BALANCE DUE$`)
    return {
      previousBalance: unique(previous.map(r => r[0])),
      minimumAmountDue: unique(due.map(r => r[0])),
      statementBalance: unique(due.map(r => r[1])),
    }
  }

  const union = bank === BankType.UNIONBANK
  const header = union
    ? String.raw`PREVIOUS\s+BALANCE\s+PURCHASES/\s*DEBITS\s+PAYMENT/\s*CREDITS`
    : String.raw`Previous Balance\s+Plus Purchase/Debits\s+Less Payments/Credits`
  const total = String.raw`TOTAL\s+AMOUNT DUE`
  const summary = values(text, `^${header}\\s+${total}\\n${row(4)}$`)
  const date = union ? String.raw`[A-Za-z]{3} \d{1,2}, \d{4}\s+` : ''
  const due = values(text, `^${total}\\s+MINIMUM\\s+AMOUNT DUE\\n${date}${row(2)}$`)
  const separate = (label: string) =>
    union ? [] : values(text, `^${label}\n${money}$`).map(r => r[0])
  return {
    previousBalance: unique(summary.map(r => r[0])),
    statementBalance: unique([...summary.map(r => r[3]), ...due.map(r => r[0]), ...separate(total)]),
    minimumAmountDue: unique([...due.map(r => r[1]), ...separate('Minimum Amount Due')]),
  }
}
