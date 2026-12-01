# Getting Started

DMS is a single-operator, self-hosted tool. You sign in with your own account, and only an authenticated session can reach the app. This page walks you through signing in, what happens when your session expires, and where to look once you're inside.

## How to: Sign in

1. Open the app in your browser (e.g. `http://localhost:4201/` for a local dev setup).
2. You are taken to the **Welcome to Dividend Management System** sign-in screen with two fields: **Email** and **Password**.
3. Enter your email address and password, then click **Sign In**.
4. On success you land on the main shell — the account panel on the left and the dashboard area on the right.

![Login screen](/dms-workspace/images/login.png)

## How to: Understand session validation and expiry

Your session is validated continuously while you work, and it can expire:

1. **Session Information card** — open your user menu (the person icon in the top-right toolbar) → **Profile**, then look at the *Session Information* card. It shows your login time, current session duration, token expiry time, and live session status.
2. **Expiry warning** — as your session nears its end, a **"Session Expiring Soon"** dialog appears with a countdown and progress bar. You have two choices:
   - **Extend Session** — refresh the token and keep working without losing anything you've typed.
   - **Logout Now** — sign out immediately.

The warning exists so an expiring session prompts you to extend or log out rather than dropping you mid-entry.

## First-run orientation

Once signed in, the app is split into two panes (draggable divider between them):

- **Left pane — Global + Accounts.** The top section lists global pages: **Universe**, **Screener**, **Summary**, **Error Logs**, and **CUSIP Cache**. Below a divider, the *Accounts* section lists your brokerage accounts with an add button. Clicking an account opens its panel on the right.
- **Right pane — Content.** Shows whatever you selected: the dashboard (default), an account's tabs (**Summary**, **Open Positions**, **Sold Positions**, **Dividend Deposits**), or a global page.

![Main shell after sign-in](/dms-workspace/images/dashboard.png)

The top toolbar also has a theme toggle (light/dark icon) and your user menu with **Profile** and **Logout**.

## Tips & Best Practices

- **Extend, don't restart.** If the expiry dialog appears while you're mid-entry, click *Extend Session* — your in-progress edits are not lost.
- **Create an account first.** Before recording any positions or deposits, add at least one brokerage account (see [Accounts](./accounts.md)) — everything is attributed to an account.
- **Build your universe before trading.** Symbols you buy should exist in the [Universe](./universe.md) (or be auto-created by a Fidelity import).
- **Use the theme toggle** for long evening sessions; it persists between visits.
