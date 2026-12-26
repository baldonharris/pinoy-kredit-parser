import { expect, it } from 'vitest'
import { extractAmounts } from '../src/parsers/amounts'
import { BankType } from '../src/types'

it('reads RCBC amounts before labels and preserves trailing credits and zero', () => {
  const text = '1,100.25-\nPREVIOUS BALANCE\n0.00\n100.25-\nMINIMUM\nPAYMENT DUE\nTOTAL BALANCE DUE'
  expect(extractAmounts(text, BankType.RCBC)).toEqual({
    previousBalance: -1100.25, minimumAmountDue: 0, statementBalance: -100.25,
  })
})

const summary = 'Previous Balance Plus Purchase/Debits Less Payments/Credits Total Amount Due\n100.00 500.25 50.00 550.25'
const due = 'Total Amount Due Minimum Amount Due\nPHP 550.25 PHP 50.00'

it('checks both Metrobank totals and preserves independent fields on conflict', () => {
  expect(extractAmounts(summary + '\n' + due, BankType.METROBANK)).toEqual({
    previousBalance: 100, statementBalance: 550.25, minimumAmountDue: 50,
  })
  expect(extractAmounts(summary + '\n' + due.replace('550.25', '550.26'), BankType.METROBANK)).toEqual({
    previousBalance: 100, statementBalance: null, minimumAmountDue: 50,
  })
})

it('reads UnionBank summary columns without relying on the payment slip', () => {
  const text = 'PREVIOUS\nBALANCE\nPURCHASES/\nDEBITS\nPAYMENT/\nCREDITS\nTOTAL\nAMOUNT DUE\n₱ -100.00 ₱ 550.50 ₱ 50.00 ₱ 400.50'
  expect(extractAmounts(text, BankType.UNIONBANK)).toEqual({
    previousBalance: -100, statementBalance: 400.5, minimumAmountDue: null,
  })
})

it('ignores incomplete tables and unrelated amounts', () => {
  expect(extractAmounts(summary.replace('500.25 ', '') + '\n12.00', BankType.METROBANK)).toEqual({
    previousBalance: null, statementBalance: null, minimumAmountDue: null,
  })
})

it('reads separate Metrobank amounts and rejects conflicting totals', () => {
  const sections = 'Total Amount Due\nPHP 250.00\nPayment Due Date\n22 December 2026\nMinimum Amount Due\nPHP 50.00'
  expect(extractAmounts(sections, BankType.METROBANK)).toEqual({
    previousBalance: null, statementBalance: 250, minimumAmountDue: 50,
  })
  expect(extractAmounts(summary + '\n' + sections, BankType.METROBANK).statementBalance).toBeNull()
})
