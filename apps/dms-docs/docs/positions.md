# Open Positions

**Open Positions** is the table of shares you currently hold in an account. Each row is one position (a symbol bought at a price and quantity). Most cells are **editable inline** — click a cell, type, press Enter to save. A position becomes _closed_ (and moves to [Sold Positions](./sold-positions.md)) the moment it has both a sell price and a sell date.

Open this tab from an account's panel: select the account in the left list, then click **Open Positions**.

![Open Positions table](/images/open-positions.png)

## Columns

| Column                     | Meaning                                                                               | Editable?        |
| -------------------------- | ------------------------------------------------------------------------------------- | ---------------- |
| Symbol                     | Ticker of the holding. Use the search box under this header to filter rows by symbol. | No (search only) |
| Ex-Date                    | Most recent ex-dividend date for the symbol.                                          | No               |
| Buy                        | Purchase price per share.                                                             | Yes              |
| Buy Date                   | Date you bought the shares.                                                           | Yes              |
| Quantity                   | Number of shares held.                                                                | Yes              |
| Expected $                 | Dividend income expected from this position (based on its yield).                     | No               |
| Last $                     | Most recent market price per share.                                                   | No               |
| Unrlz Gain % / Unrlz Gain$ | Unrealized gain/loss vs. your buy price, as a percentage and in dollars.              | No               |
| Sell                       | Sale price per share — enter this to start closing the position.                      | Yes              |
| Sell Date                  | Date you sold — combined with a sell price, this closes the trade.                    | Yes              |
| Days Held                  | How long the position has been open.                                                  | No               |
| Target Gain / Target Sell  | Your personal target gain and the price at which you'd hit it (planning aids).        | No               |

## How to: Add a new position

1. On the **Open Positions** tab, click the **+** button at the right of the tab bar ("Add New Position").
2. In the dialog that opens, fill in:
   - **Symbol** — type to search; pick the symbol from your [Universe](./universe.md). (If it isn't there yet, add it first.)
   - **Quantity** — number of shares (e.g. `100`).
   - **Price** — purchase price per share (e.g. `150.50`).
   - **Purchase Date** — in `MM/DD/YYYY` format.
3. Click **Save**. The new row appears in the table and its expected dividend income is calculated automatically.

## How to: Edit a position inline

1. In the table, click any editable cell (Buy, Buy Date, Quantity, Sell, or Sell Date).
2. Type the new value and press **Enter** (or click away) to save; press **Esc** to cancel.
3. Changes are validated — e.g. a sell price must be a positive number, quantity at least 1.

## How to: Close a position (realize a gain or loss)

A trade is considered _closed_ once it has **both** a sell price and a sell date:

1. In the row for the position, enter a value in the **Sell** cell (price per share).
2. Enter a value in the **Sell Date** cell.
3. As soon as both are set, DMS removes the row from Open Positions and records it under [Sold Positions](./sold-positions.md) with its realized capital gain/loss computed automatically.

## How to: Delete a position

1. Hover over a row; an **actions** button (trash icon) appears at the far right.
2. Click it to delete that open position. Use this for correcting mistakes — closing a trade you actually sold is done via Sell/Sell Date, not deletion.

## Tips & Best Practices

- **Keep Buy and Quantity accurate.** Expected income and all gain calculations derive from these two cells; a typo here skews your whole summary.
- **Use Target Gain / Target Sell to plan exits** before the market does it for you — set them when you buy, not after.
- **Closing ≠ deleting.** To record a real sale, fill in Sell + Sell Date so the gain/loss is captured. Reserve delete for fixing data-entry errors.
- **Filter with the Symbol search** when an account holds many positions — type a few letters to narrow the list.
