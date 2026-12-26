import { expect, it, vi } from 'vitest'
import { BankType, parseKreditCardLastFour } from '../src/node'

vi.mock('pdf-parse', () => ({
  PDFParse: class {
    async getText() {
      return { text: 'CREDIT CARD ACCOUNT\n0000 0000 0000 0007' }
    }
    async destroy() {}
  },
}))

it('reads the labeled card without requiring dates', async () => {
  await expect(
    parseKreditCardLastFour(Buffer.alloc(0), { bank: BankType.METROBANK }),
  ).resolves.toBe('0007')
})
