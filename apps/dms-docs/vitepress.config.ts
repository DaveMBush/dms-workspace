import { defineConfig } from 'vitepress';

export default defineConfig({
  base: '/dms-workspace/',
  title: 'DMS Documentation',
  themeConfig: {
    // VitePress only reads the sidebar from themeConfig; a top-level `sidebar`
    // key is silently ignored and never renders.
    sidebar: [
      // index.md — landing page with quick links to every feature section.
      { text: 'Home', link: '/' },
      // getting-started.md — sign in, session validation/expiry, first-run orientation.
      { text: 'Getting Started', link: '/getting-started/' },
      // accounts.md — create/list/reference brokerage accounts; the account panel hub.
      { text: 'Accounts', link: '/accounts/' },
      // positions.md — record open positions and inline editing of price/date.
      { text: 'Open Positions', link: '/positions/' },
      // sold-positions.md — close a position by recording the sell; gain/loss.
      { text: 'Sold Positions', link: '/sold-positions/' },
      // deposits.md — record income deposits and inline editing of deposits.
      { text: 'Dividend Deposits', link: '/deposits/' },
      // universe.md — manage the CEF universe, risk groups, symbol autocomplete.
      { text: 'Universe', link: '/universe/' },
      // screener.md — browse cefconnect.com cached fundamentals and refresh.
      { text: 'Screener', link: '/screener/' },
      // summary.md — per-account and global summaries with income charts; dashboard landing view.
      { text: 'Dashboard & Summary', link: '/summary/' },
      // profile-settings.md — user preferences, session management, sign out.
      { text: 'Profile Settings', link: '/profile-settings/' },
      // import.md — Fidelity CSV import mapping and rules.
      { text: 'Import (Fidelity CSV)', link: '/import/' },
    ],
  },
});
