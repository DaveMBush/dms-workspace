# Universe

The **Universe** is the master list of every symbol DMS knows about — your watchlist plus everything you've added or imported. It's the source of truth for symbols: when you add a position, deposit, or screen, the symbol has to exist here first. Each row carries live market data (yield, price, ex-date) and metadata like its risk group and distribution pattern.

Open it from the **GLOBAL** section in the left navigation → **Universe**.

![Universe table with toolbar actions](/images/universe.png)

## Columns

| Column            | Meaning                                                                                          |
| ----------------- | ------------------------------------------------------------------------------------------------ |
| Vol               | Volatility of the symbol (tooltip: "Volatility"). See [Vol and SVol](#vol-and-svol).              |
| SVol              | Short-term volatility of the symbol (tooltip: "Short-Term Volatility").                           |
| Symbol            | Ticker (1–5 uppercase letters). Click a column header to sort.                                    |
| Risk Group        | Category the symbol belongs to — e.g. Equities, Income, Tax Free Income.                          |
| Distribution      | How often it pays out (e.g. monthly, quarterly, annual).                                          |
| Dist/Year         | Number of distributions per year.                                                                 |
| Yield %           | Current yield as a percentage.                                                                    |
| Avg Purch Yield % | Your average purchase yield for the symbol across your positions.                                 |
| Last Price        | Most recent market price.                                                                         |
| Ex-Date           | Next/most recent ex-dividend date.                                                                |
| Mst Rcnt Sll Dt   | Date of the most recent sale (from imported transactions).                                        |
| Mst Rcnt Sell $   | Price of the most recent sale (from imported transactions).                                       |
| Position          | Your current position size for this symbol.                                                       |
| Expired           | Asterisk (\*) marks a symbol that has expired — Update Universe sets this on stale symbols.       |
| Actions           | Per-row actions for the symbol (tooltip: "Delete unused symbol").                                 |

## Vol and SVol

The **Vol** column shows the volatility of the symbol — how much its price has been moving over the longer history window. The **SVol** column shows the **short-term** volatility — the same idea, measured over the recent window, so you can spot price moves that have only just started. Both columns render a per-row icon rather than a number; hover any icon for its tooltip label.

### Vol/SVol icon states

Each Vol or SVol cell displays an icon for one of eight states; the icon is shown directly in the cell, and hovering it reveals the state name as a tooltip. The **Vol** column uses these tooltip labels, and the **SVol** column uses the same words suffixed "(Short-Term)":

| State                | Icon            | Vol tooltip          | SVol tooltip                      | What it signals                                                 |
| -------------------- | --------------- | -------------------- | --------------------------------- | --------------------------------------------------------------- |
| steady               | `trending_flat` | Steady               | Steady (Short-Term)               | Price movement is steady — neither calming down nor heating up. |
| increasing           | `trending_up`   | Increasing           | Increasing (Short-Term)           | Volatility is trending upward.                                  |
| decreasing           | `trending_down` | Decreasing           | Decreasing (Short-Term)           | Volatility is trending downward.                                |
| flat                 | `drag_handle`   | Flat                 | Flat (Short-Term)                 | Price is flat — very little movement.                           |
| volatile             | `show_chart`    | Volatile             | Volatile (Short-Term)             | Price is volatile — large, erratic swings.                      |
| up-then-down         | `change_history`| Up then Down         | Up then Down (Short-Term)         | Price rose, then fell — a reversal from the highs.              |
| down-then-up         | `swap_vert`     | Down then Up         | Down then Up (Short-Term)         | Price fell, then recovered — a reversal from the lows.          |
| insufficient-history | `remove`        | Insufficient history | Insufficient history (Short-Term) | Not enough price history yet to compute volatility.             |

## Toolbar actions

The toolbar above the table has four icon buttons:

- **Add Symbol** — add a single new symbol to your universe (see below).
- **Import Fidelity CSV** — bulk-import transactions from a Fidelity export (see below).
- **Update Universe** — re-sync your universe from the [Screener](./screener.md): inserts new symbols, updates existing ones, and marks expired ones. A notification reports how many were inserted, updated, and expired.
- **Update Fields** — refresh the data fields (yields, prices, dates) for the symbols already in your universe without changing which symbols are present.

## How to: Add a symbol

1. Click the **Add Symbol** toolbar button.
2. In the dialog, type in the symbol search box and pick the ticker from the suggestions. Symbols must be 1–5 uppercase letters; you'll get an error if it's already in your universe.
3. Choose its **Risk Group** from the dropdown (required).
4. Click **Add Symbol**. The new row appears in the table.

## How to: Import Fidelity transactions

**Where the CSV comes from:** export the transactions CSV from Fidelity's **Trader+ desktop application** — not the web version, because the export formats are not the same.

**Three caveats before you import:**

- **This is a bootstrap, a way to get started.** Use it to load your existing history once; do not rely on it for day-to-day updates.
- **Account names must match.** The account names in DMS must match the account names in the CSV, or the imported data won't show up in the account panels.
- **Missing names get added.** If an account name from the CSV does not exist in DMS yet, the import will add it for you during the import — so you don't need to pre-create accounts before importing.

1. Export a transactions CSV from the Fidelity Trader+ Desktop application (not the web application). The export formats differ between the desktop and web applications and DMS is only compatible with the desktop export format.
2. In DMS, click the **Import Fidelity CSV** toolbar button.
3. In the dialog, click **Select CSV File** and choose your exported file — its name appears once selected.
4. Confirm to upload. A progress spinner shows while it processes, then a result panel reports how many transactions were imported plus any errors or warnings (e.g. rows that didn't parse).

## How to: Filter the list

Use the filter row above the column headers to narrow the table — by symbol text, risk group, expired status, account, and minimum yield. Your filters are remembered between visits.

## How to: Sort the list

Click any column header to sort the universe list by that column — click once for ascending order, again for descending. To sort by multiple columns at once, hold Shift while clicking additional column headers for multi-column sorting. Sorting works alongside filtering: filter to the rows you care about, then sort to order them.

## Tips & Best Practices

- **Add symbols before positions.** A position or deposit can only reference a symbol that's already in your universe, so build your watchlist first.
- **Assign the right Risk Group** when adding — it drives how the symbol is grouped across summaries and the screener.
- **Use Update Fields to keep yields fresh** without disturbing your list; use Update Universe when you want new symbols pulled in from the screener or stale ones expired.
- **Import, don't retype.** For an existing Fidelity account, importing transactions populates positions and sale history far faster than manual entry — then spot-check a few rows against your statement.
