# DMS — Dividend Management System

DMS is a personal, self-hosted portfolio manager for **High-Yield Closed-End Funds (CEFs)**. It answers the two questions the market's "total return" number does not:

1. **How much money have I actually put in?** — cost basis of every position.
2. **What income is that money actually paying me?** — dividends as they land, plus gains/losses from positions you close.

DMS is a record of intent and a ledger of cash flow — not a broker terminal and not a buy/sell recommendation engine although it does provide information to help you make buy/sell decisions on your own. It keeps your CEF watchlist (the _universe_) and the positions you actually hold across your brokerage accounts, records every dividend deposit as it lands, closes positions to capture gains/losses, and shows at a glance how much you have invested and what it pays monthly and yearly.

## Quick links

| Section                                   | What you'll do there                                                             |
| ----------------------------------------- | -------------------------------------------------------------------------------- |
| [Getting Started](./getting-started.md)   | Open DMS locally, understand session expiry, and get oriented to the main views. |
| [Screener](./screener.md)                 | Browse cached cefconnect.com fundamentals and refresh the cache.                 |
| [Universe](./universe.md)                 | Manage your CEF watchlist, risk groups, symbol autocomplete, and screener sync.  |
| [Accounts](./accounts.md)                 | Create and manage the brokerage accounts that hold your positions.               |
| [Open Positions](./positions.md)          | Record buys (quantity, price, date) and edit them inline.                        |
| [Sold Positions](./sold-positions.md)     | Close a position by recording its sell and see the gain/loss.                    |
| [Dividend Deposits](./deposits.md)        | Record income deposits and edit them in place.                                   |
| [Dashboard & Summary](./summary.md)       | Per-account and portfolio-wide summaries with income charts.                     |
| [Profile Settings](./profile-settings.md) | Your account info and session management.                                        |
| [Import (Fidelity CSV)](./import.md)      | Bulk-import a Fidelity export into deposits and positions.                       |

## How the pieces fit together

- **Universe** is your watchlist of CEFs you are considering or holding — each tagged with a risk group.
- **Accounts** hold the positions and receive the deposits. The account panel is the hub for everything per-account: summary, open positions, sold positions, and dividend deposits.
- **Screener** surfaces candidate CEFs from cefconnect.com; you sync the qualifying set into your universe in one step.
- **Summary** aggregates across accounts so you can see cost basis, dividends, capital gains, and monthly income at a glance.

Start with [Getting Started](./getting-started.md) to open DMS locally and orient yourself.
