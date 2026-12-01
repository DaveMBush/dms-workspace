# Import (Fidelity CSV)

**Import Fidelity Transactions** bulk-loads a Fidelity account export into DMS. Instead of retyping every dividend and trade by hand, you upload the CSV your brokerage produces and DMS turns it into [dividend deposits](./deposits.md), open/sold [positions](./positions.md), and new universe symbols — all in one pass.

Open it from the **Universe** page: click the **Import Fidelity CSV** toolbar button (the upload icon). A dialog titled _Import Fidelity Transactions_ opens.

![Import Fidelity Transactions dialog](/images/import.png)

## How to: Import a Fidelity export

1. In Fidelity, export your account's transactions as a **CSV** file (Fidelity's standard transaction export format).
2. In DMS, go to [Universe](./universe.md) and click the **Import Fidelity CSV** toolbar button.
3. In the dialog, click **Select CSV File** and choose your exported file — its name appears next to the button once selected.
4. Click **Upload**. A spinner shows while DMS processes the file.
5. When it finishes, a result panel reports how many transactions were imported, plus any **errors** (rows that couldn't be parsed) and **warnings** (e.g. rows set aside as unrecognized). Review those before closing — they're your reconciliation checklist.

## How Fidelity rows map to DMS records

DMS reads the transaction _action_ column and routes each row accordingly:

| Fidelity action             | Becomes in DMS                           | Notes                                                                                                                                                                                                                                                                |
| --------------------------- | ---------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `DIVIDEND RECEIVED`         | A **dividend deposit** (type _Dividend_) | Attributed to the paying CEF — but only if that symbol already exists in your universe (money-market funds are auto-created). A dividend for an unknown non-MMF symbol is not recorded.                                                                              |
| `ELECTRONIC FUNDS TRANSFER` | A **deposit** (type _Deposit_)           | No CEF attached — treated as a cash transfer in.                                                                                                                                                                                                                     |
| `MONEY LINE RECEIVED`       | A **deposit** (type _Deposit_)           | No CEF attached — treated as a cash receipt.                                                                                                                                                                                                                         |
| `BUY`                       | An open **trade/position**               | Buy price, quantity, and buy date recorded; sell left empty so it stays open. The symbol is auto-created in your universe if missing.                                                                                                                                |
| `SELL`                      | A closed **trade**                       | Only if the symbol already exists in your universe. Sell price, quantity, and sell date recorded — paired with the matching buy to realize gain/loss (see [Sold Positions](./sold-positions.md)). A sell for an unknown symbol is treated as a cash deposit instead. |
| Split rows                  | Handled separately                       | Splits are processed on their own path rather than as a plain buy/sell.                                                                                                                                                                                              |
| Money-market trade actions  | **Skipped**                              | Treated as an implied cash sweep — not recorded as positions.                                                                                                                                                                                                        |
| Unrecognized actions        | Collected, not dropped                   | Set aside and reported in the result panel so nothing is silently lost.                                                                                                                                                                                              |

Both Fidelity export layouts are accepted — the web format (a `Run Date` column in `MM/DD/YYYY`) and the desktop format (a `Date` column like `Dec-31-2025`, normalized to `MM/DD/YYYY`). Either way, dates are stored as ISO (`YYYY-MM-DD`) so they line up with the rest of DMS's date handling.

## How accounts and symbols are resolved

- **Accounts** are matched by name; a referenced account that doesn't exist yet is created automatically.
- **Universe symbols** are resolved by symbol — a `BUY` for an unknown ticker auto-creates it in your universe, so you don't have to pre-add every holding before importing.

## Tips & Best Practices

- **Import first, then spot-check.** For an existing account, import beats manual entry by far — but after each import, compare the result panel's counts against your statement and open a few rows to confirm prices and dates landed correctly.
- **Read the warnings before you close.** Unrecognized actions are collected on purpose; if you see unexpected ones, it usually means Fidelity added a new action type worth handling rather than data that was lost.
- **Keep account names in sync with Fidelity** so rows resolve to the right account automatically (see [Accounts](./accounts.md)).
- **Imports are row-by-row, not all-or-nothing.** Valid rows commit even when other rows fail or go unrecognized — so a file with one bad line still imports the rest. That means you can't just re-upload to "fix" a partial import: duplicates are detected and skipped (idempotent), but the failed rows need their source data corrected first.
