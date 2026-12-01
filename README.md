# PaySlip Desk

Free Indian business tools. A salary slip maker and a GST calculator. Both run in the browser: nothing you type is uploaded.

The name and the canonical URL live in `src/lib/site.ts`. Set `NEXT_PUBLIC_SITE_URL` when you have a domain. If it is unset, the site uses `https://indian-business-tools.vercel.app`.

## Scripts

```bash
npm install
npm run dev
npm test
npm run build
npm run generate-templates
```

`npm run build` is the Vercel build (`next build`). Downloadable Excel, Word and PDF files are produced by `npm run generate-templates` and committed under `public/downloads/`. The Excel files contain live `SUM`, net-pay and amount-in-words formulas. `npm test` checks those formulas in LibreOffice Calc when `soffice` is on the machine.

Playwright smoke tests (after a production build):

```bash
npx playwright install chromium
npm run build
npm run test:e2e
```

## What is in the box

- `/` salary slip maker (PDF, Word, Excel)
- `/salary-slip-format`
- `/salary-slip-format-in-excel`
- `/salary-slip-format-word`
- `/salary-slip-format-pdf`
- `/basic-payslip-format`
- `/salary-slip-format-in-india`
- `/how-to-make-a-salary-slip`
- `/gst-calculator`

PF, ESI and professional-tax figures are drafts. They were reviewed in December 2026. Check the current EPFO, ESIC and state notifications before you deduct anything.
