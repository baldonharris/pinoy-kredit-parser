# pinoy-kredit-parser

A lightweight, isomorphic library for parsing Philippine credit card statement PDFs into structured transaction data. Works in Node.js, Browsers, and Next.js.

Currently supports:

- RCBC
- Metrobank
- UnionBank

Built for automation, personal finance tools, and data analysis.

---

## Features

- Parse credit card statement PDFs
- Bank-specific parsers
- Structured transaction output
- Isomorphic: shared logic for server-side and client-side parsing
- Fast and dependency-light
- Tailored for Philippine formats
- Privacy-first: all parsing happens locally on your machine

---

## Installation

```bash
npm install pinoy-kredit-parser
```

---

## How It Works

1. Extracts text from the PDF
2. Applies bank-specific parsing rules
3. Converts results into structured transactions

---

## Usage

The library automatically detects your environment (Node vs. Browser) to provide the correct parsing engine.

### Using a file path (Node.js)

```javascript
import { parseKredit, BankType } from 'pinoy-kredit-parser';

const transactions = await parseKredit('./statement.pdf', {
    bank: BankType.RCBC,
});
```

### Browser / Next.js Client Components (File or ArrayBuffer)

```javascript
import { parseKredit, BankType } from 'pinoy-kredit-parser';

const handleUpload = async (event) => {
    const file = event.target.files[0];
    const transactions = await parseKredit(file, {
        bank: BankType.UNIONBANK,
    });
};
```

### Parsing Statement Metadata

Use `parseKreditMeta` to extract dates, card ending and printed PHP amounts. Missing or conflicting amounts return `null`. The statement balance is the total due, including any carried balance.

```javascript
import { parseKreditMeta, BankType } from 'pinoy-kredit-parser';

const meta = await parseKreditMeta('./statement.pdf', {
    bank: BankType.RCBC,
});
// { statementDate: '07/05/2026', dueDate: '07/28/2026', cardLastFour: '0007', statementBalance: 1200, previousBalance: 0, minimumAmountDue: 500 }
```

### Next.js (App Router / API Routes)

When using this library in Next.js, you must add it to `serverExternalPackages` in your `next.config.ts` to correctly handle the native PDF rendering binaries.

```javascript
// next.config.ts
const nextConfig = {
  experimental: {
    serverExternalPackages: ['pinoy-kredit-parser', 'pdf-parse', '@napi-rs/canvas'],
  },
};
```

---

## Output Format

### Transactions (`parseKredit`)

```typescript
type KreditTransaction = {
  saleDate: string;    // MM/DD/YY (RCBC, UnionBank) or MM/DD (Metrobank)
  postDate: string;    // MM/DD/YY (RCBC, UnionBank) or MM/DD (Metrobank)
  description: string;
  amount: number;      // Positive for purchases, negative for payments/credits
}
```

Example:

```json
[
  {
    "saleDate": "01/15/25",
    "postDate": "01/16/25",
    "description": "MERCHANT NAME",
    "amount": 1250.5
  }
]
```

### Metadata (`parseKreditMeta`)

```typescript
type KreditMeta = {
  statementDate: string;  // MM/DD/YYYY — normalized across all banks
  dueDate: string;        // MM/DD/YYYY — normalized across all banks
  statementBalance: number | null;
  previousBalance: number | null;
  minimumAmountDue: number | null;
  cardLastFour: string | null; // Last four digits; null if missing or ambiguous
}
```

Example:

```json
{
  "statementDate": "07/05/2026",
  "dueDate": "07/28/2026",
  "statementBalance": 1200,
  "previousBalance": 0,
  "minimumAmountDue": 500,
  "cardLastFour": "0007"
}
```

---

## Supported Banks

Specify the bank using `BankType`:

```javascript
BankType.RCBC
BankType.METROBANK
BankType.UNIONBANK
```

---

## Limitations

- Designed for credit card statements only
- Requires text-based PDFs (not scanned images)
- Changes in bank statement layouts may break parsing
- Metrobank dates do not include the year
- Currently supports selected Philippine banks only

---

## Contributing

Contributions are welcome! Especially for adding support for more Philippine banks.
If a parser breaks due to layout fixes, feel free to submit fixes.

---

## Privacy & Security

**Your data never leaves your machine.**
This library is a local parser. It does not send your PDF data or transaction details to any external servers. All processing happens within your Node.js environment.

- **No Data Collection:** This library does not include any telemetry or tracking.
- **Local Only:** Ensure you run this in a secure environment and never share your raw statement PDFs.

---

## Legal Disclaimer

This project is **not affiliated, associated, authorized, endorsed by, or in any way officially connected** with RCBC, Metrobank, UnionBank, or any of their subsidiaries or affiliates.

- This tool is for **personal and educational use only**.
- Users are responsible for complying with the **Data Privacy Act of 2012 (RA 10173)** when handling financial data.
- The author is not responsible for any financial loss, data breaches, or inaccuracies caused by the use of this software.

### Card lookup without dates

Use `parseKreditCardLastFour(input, { bank: BankType.METROBANK })` with the same inputs as `parseKreditMeta`. It resolves to a four-digit string or `null` for missing or conflicting endings. This lookup does not validate dates or detect the issuing bank.
