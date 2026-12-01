# Walk-in repair — 17 September 2026

The previous implementation split the counter workflow across Walk-in, Operations and Checkout Settings. It also showed client-calculated totals that could differ from the amount saved by Django. This repair follows the user's original two-column Walk-in reference: customer/product/service inputs on the left; payment summary, payment controls, job/queue information and printing on the right.

## Changes

- Dashboard remains the first navigation item. Removed the Operations and Checkout/VAT sidebar entries. Their old URLs redirect to Walk-in history and Services & Pricing respectively.
- Walk-in supports customer search and explicit selection, new customer details including LINE/email, product category/brand/model/color/material/serial/accessories/notes/photos, expert notes, branch, return address and package selection.
- `GET/POST /api/walk-in` joins intake, queue allocation and optional confirmed payment in one database transaction. Existing bookings use their ID instead of creating a second booking. A retry uses the same request body and UUID; changed payloads are rejected.
- Pricing and VAT come from the backend snapshot. Removed hardcoded 1,000/3,000 fallback prices, front-end discount calculations, hardcoded shipping fees and fake QR images. Missing catalog prices may be entered explicitly by staff with an explanation; the server signs and verifies that quote. Public customers cannot override prices. No live price data was changed.
- The `paid` checkbox records receipt of payment only after the server succeeds. Cash, external EDC, transfer, real amount-specific PromptPay QR and customer credit are supported. Payment references are recorded. Online slip approvals remain restricted to admins.
- The same page can load recent transactions, collect an outstanding payment, check an online slip, check in a booking, record an inspection result, update return shipping, download a label, request/review cancellation and record a refund.
- Printing uses saved transaction data. An unpaid transaction prints an intake/payment notice, not a paid receipt. Cancelled/refunded transactions are marked accordingly. This is a receipt/intake document, not a tax invoice.
- Services & Pricing now edits the actual package/member price table and tax/shipping settings used by checkout. Top-up approval remains available under Membership; fixed that page's customer lookup response shape.
- Workflow requests use the shared API client, request JSON explicitly and surface errors instead of treating HTML/invalid JSON as successful data.

## Validation

- Backend regression suite: 32 tests passed, including atomic rollback, retry without duplicate charges/jobs, changed quotes, missing prices, payment permissions, EDC/transfer/QR and member credit.
- Production build with the Vercel environment and HTTPS API URL passed. TypeScript and lint for the new Walk-in, pricing, top-up approval and workflow client modules passed.
- Browser integration uses actual Django HTTP endpoints and a separate SQLite database under `/tmp`, with dummy customers and payments. No API mocks, production database access, bank transactions, email or messages.
- Desktop/mobile, quote and QR, paid intake and queue, saved inspection, pickup, history, print rendering and old-route redirects passed.
- Additional browser flow passed: existing customer, shipping quote, unpaid intake document, later EDC payment, inspection, parcel dispatch/label download, cancellation/refund and saving the package price table.

## Deployment boundary

No Git staging, commit, push or deployment was performed. Deploy the backend and frontend together: the updated frontend needs `/api/walk-in` and `/api/walk-in/qr`. No new migrations are introduced by this repair; previously pending migrations still need to be handled as part of the existing deployment process.

Existing legacy records without package/price snapshots are not automatically repriced or migrated. Their check-in still requires explicit review rather than silently inventing a price. PostgreSQL concurrency and the live server configuration are not covered by the isolated SQLite/browser checks.

The source that was present before this repair is preserved at `docs/reference/walk-in-before-repair-2026-09-17.tsx.txt`; it is not claimed to be the historical source of the user's fourth screenshot.
