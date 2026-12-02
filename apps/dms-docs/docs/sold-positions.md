# Sold Positions

**Sold Positions** lists every trade you've closed — a buy that was later sold. Each row shows the full round trip (buy price/date, sell price/date) and DMS computes your realized **capital gain or loss** for you. This is where you see what each sale actually earned.

Open this tab from an account's panel: select the account in the left list, then click **Sold Positions**. A trade appears here automatically once it has both a sell price and a sell date (see [Open Positions](./positions.md)).

![Sold Positions table with realized gains](/images/sold-positions.png)

## Columns

| Column     | Meaning                                                                                       | Editable?        |
| ---------- | --------------------------------------------------------------------------------------------- | ---------------- |
| Symbol     | Ticker of the sold holding.                                                                   | No (search only) |
| Buy        | Original purchase price per share.                                                            | Yes              |
| Buy Date   | Date you bought the shares.                                                                   | Yes              |
| Quantity   | Number of shares traded.                                                                      | Yes              |
| Sell       | Sale price per share.                                                                         | Yes              |
| Sell Date  | Date you sold the shares.                                                                     | Yes              |
| Days Held  | How long you held the position before selling.                                                | No               |
| Cap Gains$ | Realized gain/loss in dollars: `(Sell − Buy) × Quantity`. Positive = profit, negative = loss. | No (computed)    |
| Cap Gains% | The same result as a percentage of your cost basis.                                           | No (computed)    |

## How to: Read a realized gain or loss

1. Look at the **Cap Gains$** column for any row — it's already calculated from that trade's buy price, sell price, and quantity.
2. A positive value means you sold above what you paid; a negative value means you sold below cost.
3. **Cap Gains%** expresses the same outcome relative to your original investment, which is easier to compare across positions of different sizes.

## How to: Correct a sold trade

1. Click an editable cell (Buy, Buy Date, Quantity, Sell, or Sell Date) in the row.
2. Type the corrected value and press **Enter** to save; press **Esc** to cancel.
3. The gain/loss columns recalculate immediately from your updated figures — no manual math needed.

## How to: Remove a sold record

1. Hover over the row and use its **actions** button (trash icon) at the far right to delete that closed trade.
2. Use this only for records you entered in error — deleting removes the realized gain/loss from your totals.

## Tips & Best Practices

- **This is your tax-relevant view.** Realized gains and losses here are what matter for reporting; keep buy/sell prices matching your brokerage statements exactly.
- **Days Held tells you short vs. long term** — useful when distinguishing short-term from long-term treatment of a gain.
- **Don't hand-edit the gain columns.** They're computed; fix the underlying Buy/Sell/Quantity cells instead and let DMS recompute.
- **Reconcile against your statement's realized-gain line** periodically to catch any price or quantity typos early.
