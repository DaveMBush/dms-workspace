# Dividend Deposits

**Dividend Deposits** records the income you've actually received in an account — dividends. Or cash you deposit. It does not track expected or pending deposits. It also does not differentiate between types of dividends. Each row is one deposit: a symbol, a date, a dollar amount, and a type. These deposits feed your [account summary](./summary.md) dividend totals, so keeping them current keeps your income picture accurate.

Open this tab from an account's panel: select the account in the left list, then click **Dividend Deposits**.

![Dividend Deposits table](/images/deposits.png)

## Columns

| Column | Meaning                                                                                                      |
| ------ | ------------------------------------------------------------------------------------------------------------ |
| Symbol | The security that paid the deposit.                                                                          |
| Date   | When the deposit was credited to your account (use a date picker).                                           |
| Amount | Dollar amount received, shown with a `$` prefix.                                                             |
| Type   | Category of income — chosen from your configured deposit types (e.g. Dividend, Interest, Return of Capital). |

## How to: Add a dividend deposit

1. On the **Dividend Deposits** tab, click the **+** button at the right of the tab bar ("Add New Deposit").
2. In the dialog that opens, fill in:
   - **Symbol** — type to search and pick from your [Universe](./universe.md). The symbol must already exist in your universe; you'll get a "does not exist in universe" error otherwise.
   - **Date** — click the calendar icon to pick the deposit date (or type it).
   - **Amount** — the dollar amount received (e.g. `12.50`).
   - **Type** — choose the income category from the dropdown.
3. Click **Save**. You'll see a "Dividend added successfully" confirmation and the new row appears in the table.

## How to: Edit or delete a deposit

1. Hover over a row; two small buttons appear in its **actions** area at the far right.
2. **Edit** (pencil): reopens the dialog with the values pre-filled — change what you need and save. The symbol is locked when editing so you can't retag income to a different security.
3. **Delete** (trash): removes that deposit from your totals.

## Tips & Best Practices

- **Record deposits as they post**, not when declared — use the date your brokerage actually credited the cash, which matches your statement.
- **Pick the right Type.** Dividends and interest may be treated differently for tax purposes; miscategorizing skews both your summary and any reporting you do later.
- **Reconcile against your statement's income section** each quarter — the sum of these rows should match what Fidelity reports as distributions received.
- **A deposit is not a position.** Adding dividend income here doesn't change your holdings; it only records cash you received from them.
