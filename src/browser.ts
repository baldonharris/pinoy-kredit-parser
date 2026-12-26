import { baseParseCardLastFour, baseParseKredit, baseParseMeta } from './core'
import { BankType } from './types'

export * from './types'

type BrowserInput = File | Blob | ArrayBuffer | Uint8Array

export const parseKredit = async (input: BrowserInput, options: { bank: BankType }) => {
  const data = input instanceof File || input instanceof Blob ? await input.arrayBuffer() : input

  return baseParseKredit(new Uint8Array(data), options)
}

export const parseKreditMeta = async (input: BrowserInput, options: { bank: BankType }) => {
  const data = input instanceof File || input instanceof Blob ? await input.arrayBuffer() : input

  return baseParseMeta(new Uint8Array(data), options)
}

export const parseKreditCardLastFour = async (input: BrowserInput, options: { bank: BankType }) => {
  const data = input instanceof File || input instanceof Blob ? await input.arrayBuffer() : input

  return baseParseCardLastFour(new Uint8Array(data), options)
}
