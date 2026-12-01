# Universe

The **Universe** is the master list of every symbol DMS knows about — your watchlist plus everything you've added or imported. It's the source of truth for symbols: when you add a position, deposit, or screen, the symbol has to exist here first. Each row carries live market data (yield, price, ex-date) and metadata like its risk group and distribution pattern.

Open it from the **GLOBAL** section in the left navigation → **Universe**.

![Universe table with toolbar actions](/images/universe.png)

## Columns

| Column                            | Meaning                                                                  |
| --------------------------------- | ------------------------------------------------------------------------ |
| Symbol                            | Ticker (1–5 uppercase letters). Click a column header to sort.           |
| Risk Group                        | Category the symbol belongs to — e.g. Equities, Income, Tax Free Income. |
| Distribution                      | How often it pays out (e.g. monthly, quarterly, annual).                 |
| Dist/Year                         | Number of distributions per year.                                        |
| Yield %                           | Current yield as a percentage.                                           |
| Avg Purch Yield %                 | Your average purchase yield for the symbol across your positions.        |
| Last Price                        | Most recent market price.                                                |
| Ex-Date                           | Next/most recent ex-dividend date.                                       |
| Mst Rcnt Sll Dt / Mst Rcnt Sell $ | Date and price of the most recent sale (from imported transactions).     |
| Position                          | Your current position size for this symbol.                              |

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

1. Export a transactions CSV from Fidelity (your brokerage's standard export format).
2. In DMS, click the **Import Fidelity CSV** toolbar button.
3. In the dialog, click **Select CSV File** and choose your exported file — its name appears once selected.
4. Confirm to upload. A progress spinner shows while it processes, then a result panel reports how many transactions were imported plus any errors or warnings (e.g. rows that didn't parse).

## How to: Filter the list

Use the filter row under the column headers to narrow the table — by symbol text, risk group, expired status, account, and minimum yield. Your filters are remembered between visits.

## Tips & Best Practices

- **Add symbols before positions.** A position or deposit can only reference a symbol that's already in your universe, so build your watchlist first.
- **Assign the right Risk Group** when adding — it drives how the symbol is grouped across summaries and the screener.
- **Use Update Fields to keep yields fresh** without disturbing your list; use Update Universe when you want new symbols pulled in from the screener or stale ones expired.
- **Import, don't retype.** For an existing Fidelity account, importing transactions populates positions and sale history far faster than manual entry — then spot-check a few rows against your statement.
