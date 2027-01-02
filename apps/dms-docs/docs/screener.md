# Screener

The **Screener** is a curated list of symbols DMS tracks for you, grouped by risk category. It's the "what should I be looking at" view — a clean, sortable table of candidate holdings rather than your actual positions. You can filter it down to one risk group and refresh it to pull in the latest set.

Open it from the **GLOBAL** section in the left navigation → **Screener**.

![Screener list with risk-group filter](/images/screener.png)

## Columns

| Column     | Meaning                                                                                                      |
| ---------- | ------------------------------------------------------------------------------------------------------------ |
| Symbol     | Ticker of the screened symbol. Click to sort.                                                                |
| Risk Group | The category the symbol was screened into — **Equities**, **Income**, or **Tax Free Income**. Click to sort. |

## How to: Filter by risk group

1. In the filter row above the column headers, open the **Risk Group** dropdown (it starts at "Select One").
2. Choose a category — **Equities**, **Income**, or **Tax Free Income** — and only symbols in that group are shown.
3. Leave it on "Select One" to see everything across all groups.

## How to: Refresh the screener

1. Click the **Refresh** button (circular arrow) in the toolbar at the top right of the table.
2. A loading indicator appears while DMS fetches the latest screened set, then a confirmation shows when it's done.

> **Note:** Refreshing the screener can take a long time to complete — the exact duration depends on the size of the screened set.

## How the Screener relates to your Universe

The screener is an input to your [Universe](./universe.md). When you run **Update Universe** on the Universe page, DMS syncs from this screener — adding new symbols it finds here, updating existing ones, and expiring symbols that have dropped off. So a good workflow is:

1. Review and refresh the Screener to see what's currently being tracked.
2. Go to **Universe** → **Update Universe** to pull those symbols into your working universe.
3. Add positions for any you decide to hold (see [Open Positions](./positions.md)).

## Tips & Best Practices

- **Use the risk-group filter to focus.** If you're only shopping income right now, set it to Income and ignore the rest — less scrolling, fewer distractions.
- **Refresh before syncing** so your universe update reflects the current screened set, not a stale one.
- **The screener is not your portfolio.** Symbols here are candidates; nothing on this page changes your holdings or positions until you act on them in an account.
