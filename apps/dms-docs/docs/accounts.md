# Accounts

An **account** is a brokerage account (a joint brokerage, an IRA, etc.) that holds positions and receives deposits. DMS keeps the accounts you create, lists them in the left panel, and lets every position and deposit be attributed to one of them. Removing an account *soft-deletes* it — it disappears from normal views but is recoverable, not hard-removed.

The **account panel** (right pane) is the hub for everything about one account: its summary, open positions, sold positions, and dividend deposits live behind four tabs.

## How to: Create an account

1. In the left panel, find the *Accounts* section header.
2. Click the **+** icon at the right of that header (the "Add account" button).
3. A new editable row appears in the list — type the account name (e.g. `Joint Brokerage`, `Roth IRA`).
4. Press **Enter** or click away to save; the account now appears as a clickable item.

## How to: Open an account's panel

1. Click any account name in the *Accounts* list.
2. The right pane switches to that account with four tabs across the top:
   - **Summary** — cost basis, dividends, capital gain, and charts for this account (see [Dashboard & Summary](./summary.md)).
   - **Open Positions** — positions you still hold (see [Open Positions](./positions.md)).
   - **Sold Positions** — closed buy→sell pairs with gain/loss (see [Sold Positions](./sold-positions.md)).
   - **Dividend Deposits** — income recorded for this account (see [Dividend Deposits](./deposits.md)).

![Account panel with tabs](/dms-workspace/images/account-panel.png)

## How to: Edit or delete an account

1. Hover over an account in the list; two small buttons appear on its row.
2. **Edit** (pencil icon): turns the name into an inline editor — change it and press Enter to save, or cancel to keep the old name.
3. **Delete** (trash icon): removes the account from the list. This is a soft delete — the record is marked inactive rather than destroyed, so it stays recoverable; its positions and deposits are no longer shown in normal views.

## Tips & Best Practices

- **Name accounts like your statements do.** Matching Fidelity's account names makes imports and reconciliation easier to verify by eye.
- **One account per real brokerage account** — don't merge an IRA and a taxable account; the per-account summary is only meaningful when it maps 1:1 to a statement.
- **Deleting is safe but deliberate.** Soft-deleted accounts are hidden from normal queries; if you delete one by accident, ask for recovery rather than recreating (recreating would split its history).
- **Switching accounts** just means clicking another account in the list — no reload needed.
