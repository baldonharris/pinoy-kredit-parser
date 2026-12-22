export type KreditTransaction = {
  saleDate: string
  postDate: string
  description: string
  amount: number
}

export type KreditMeta = {
  statementDate: string // MM/DD/YYYY
  dueDate: string // MM/DD/YYYY
  statementBalance: number | null
  previousBalance: number | null
  minimumAmountDue: number | null
  cardLastFour: string | null
}

export enum BankType {
  RCBC = 'rcbc',
  METROBANK = 'metrobank',
  UNIONBANK = 'unionbank',
}
