import { KreditTransaction } from '../types'
import { BankType } from '../types'
import { cardLastFourForBank } from './card'

const regex = /^"?(\d{2}\/\d{2})\s+(\d{2}\/\d{2})\s+(.+?)\s+([\d,]+\.\d{2}C?)"?$/
export const parseMetrobank = (text: string): KreditTransaction[] =>
  text
    .split('\n')
    .map((line) => regex.exec(line))
    .filter((m): m is RegExpExecArray => m !== null)
    .map(([, saleDate, postDate, description, amountStr]) => {
      const isCredit = amountStr.endsWith('C')

      const clean = parseFloat(amountStr.replace(/,/g, '').replace('C', ''))

      return {
        saleDate,
        postDate,
        description: description.trim(),
        amount: isCredit ? -clean : clean,
      }
    })

const pairedDates =
  /Statement Date\s+Payment Due Date\s+(\d{1,2}\s+\w+\s+\d{4})\s+(\d{1,2}\s+\w+\s+\d{4})/i
const statementLabel = /Statement Date\s+(\d{1,2}\s+\w+\s+\d{4})\b/i
const dueLabel = /Payment Due Date\s+(\d{1,2}\s+\w+\s+\d{4})\b/i

export const parseMetrobankMeta = (
  text: string,
): { statementDate: string; dueDate: string; cardLastFour: string | null } => {
  const pair = pairedDates.exec(text)
  const statementDate = pair?.[1] ?? statementLabel.exec(text)?.[1]
  const dueDate = pair?.[2] ?? dueLabel.exec(text)?.[1]
  if (!statementDate || !dueDate)
    throw new Error('Metrobank: could not extract statement/due dates')
  return {
    statementDate,
    dueDate,
    cardLastFour: cardLastFourForBank(text, BankType.METROBANK),
  }
}
