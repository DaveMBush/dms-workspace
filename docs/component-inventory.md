# Component Inventory — dms-material

All components are standalone, use `OnPush` change detection, and use `inject()` for DI. Inputs use the `input()` signal API; outputs use `output()`.

---

## Shell & Layout Components

### `ShellComponent`

**File**: `apps/dms-material/src/app/shell/shell.component.ts`
**Selector**: `dms-shell`
**Purpose**: App toolbar with navigation, dark-mode toggle, username display, logout

**Key bindings**:

- Reads `userState.profile` signal for displayed username
- Triggers `ThemeService.toggle()` on theme button click
- Calls `AuthService.signOut()` on logout

---

### `AccountComponent`

**File**: `apps/dms-material/src/app/accounts/account.ts`
**Selector**: `dms-accounts`
**Purpose**: Account list in named outlet (`accounts`). Lists all investment accounts with navigation links.

---

## Dashboard Components

### `DashboardComponent`

**File**: `apps/dms-material/src/app/dashboard/dashboard.component.ts`
**Route**: `/dashboard`
**Purpose**: Landing page showing portfolio summary and quick-access tiles.

---

## Account Panel Components

### `AccountPanelComponent`

**File**: `apps/dms-material/src/app/account-panel/account-panel.component.ts`
**Route**: `/account/:accountId`
**Purpose**: Tab container for a single account. Hosts Material tabs: Open Positions / Sold Positions / Dividend Deposits.

### `AccountDetailComponent`

**File**: `apps/dms-material/src/app/account-panel/account-detail.component.ts`
**Purpose**: Registers SmartNgRX account-scoped entities (`openTrades`, `soldTrades`, `divDeposits`, `divDepositTypes`).

### `OpenPositionsComponent`

**File**: `apps/dms-material/src/app/account-panel/open-positions/open-positions.component.ts`
**Route**: `/account/:accountId/open`
**Purpose**: Virtual-scroll table of open CEF positions for the selected account.

| Input       | Type                  | Description                           |
| ----------- | --------------------- | ------------------------------------- |
| `accountId` | `InputSignal<string>` | Current account ID (from route param) |

**Features**: Inline price/date editing via `dms-editable-cell` / `dms-editable-date-cell` (`buy`, `quantity`, `sell` are working inline `dms-editable-cell` typed-input cells: commit on Enter/blur, cancel on Escape, validate min/max and non-numeric input), add position dialog, sort by distribution yield / symbol / buy date

### `SoldPositionsComponent`

**File**: `apps/dms-material/src/app/account-panel/sold-positions/sold-positions.component.ts`
**Route**: `/account/:accountId/sold`
**Purpose**: Table of closed/sold positions with gain/loss calculation.

**Features**: Columns `buy`, `buy_date`, `quantity`, `sell`, `sell_date` declare `editable: true`, but the table has no custom cell template and no inline editor wiring, so these columns render as read-only text.

**Utilities**:

- `classifyCapitalGain.function.ts` — short-term (< 1yr) vs long-term gain classification

### `DividendDepositsComponent`

**File**: `apps/dms-material/src/app/account-panel/dividend-deposits/dividend-deposits.component.ts`
**Route**: `/account/:accountId/div-dep`
**Purpose**: Table of dividend deposit records for selected account. Supports inline editing and add-deposit dialog.

---

## Global View Components

### `GlobalSummaryComponent` (also: `GlobalSummary`)

**File**: `apps/dms-material/src/app/global/global-summary.ts`
**Route**: `/global/summary`
**Purpose**: Portfolio-wide summary with distribution chart and monthly income breakdown.

**Sub-components used**: `SummaryDisplayComponent`, chart (renders `summary/graph` data)

### `GlobalUniverseComponent`

**File**: `apps/dms-material/src/app/global/global-universe/global-universe.component.ts`
**Route**: `/global/universe`
**Purpose**: Full management table for the CEF universe (watchlist). Supports editing, adding new symbols, syncing from screener.

**Features**:

- `BaseTableComponent` with virtual scroll
- Inline editing columns: `distribution`, `distributions_per_year`, `ex_date` (rendered as `dms-editable-cell` / `dms-editable-date-cell`); `distribution` and `distributions_per_year` are working inline `dms-editable-cell` typed-input cells: commit on Enter/blur, cancel on Escape, validate min/max and non-numeric input. `symbol` and `risk_group` render as plain text
- Add symbol dialog: autocomplete search + risk group selection
- Sync from screener action button
- Expired symbols filtered out by default

### `GlobalScreenerComponent`

**File**: `apps/dms-material/src/app/global/global-screener/global-screener.component.ts`
**Route**: `/global/screener`
**Purpose**: Displays CEF screener data pulled from cefconnect.com. Shows volatility, distribution rate, premium/discount, YTD return.

### `GlobalErrorLogsComponent`

**File**: `apps/dms-material/src/app/global/global-error-logs/`
**Route**: `/global/error-logs`
**Purpose**: Admin view of server log files. Lists available logs, allows viewing content and deleting.

### `CusipCacheComponent`

**File**: `apps/dms-material/src/app/global/cusip-cache/cusip-cache.component.ts`
**Route**: `/global/cusip-cache`
**Purpose**: Admin view of the CUSIP→symbol cache. Shows entries, source (OPENFIGI / YAHOO_FINANCE), last-used date, allows manual refresh.

---

## Shared Components

### `BaseTableComponent<T>`

**File**: `apps/dms-material/src/app/shared/components/base-table/base-table.component.ts`
**Selector**: `dms-base-table`
**Purpose**: Reusable virtual-scroll data table based on Angular CDK + Material. Used by all entity tables.

| Input        | Type                                     | Description                                     |
| ------------ | ---------------------------------------- | ----------------------------------------------- |
| `columns`    | `InputSignal<ColumnDef<T>[]>`            | Column definitions (key, header, cell template) |
| `dataSource` | `InputSignal<VirtualTableDataSource<T>>` | Virtual scroll data source                      |
| `tableId`    | `InputSignal<string>`                    | Unique table ID for state persistence           |
| `sortable`   | `InputSignal<boolean>`                   | Enable column sort headers                      |

| Output        | Type                          | Description                 |
| ------------- | ----------------------------- | --------------------------- |
| `rowSelected` | `OutputEmitterRef<T>`         | Emits on row click          |
| `sortChanged` | `OutputEmitterRef<SortEvent>` | Emits on column sort change |

### `EditableCellComponent`

**File**: `apps/dms-material/src/app/shared/components/editable-cell/`
**Selector**: `dms-editable-cell`
**Purpose**: Table cell that toggles between display text and a `MatInput` on click. Saves on blur / Enter after parsing and validating against `min`/`max` (NaN/empty input shows a validation error and does not save); Escape cancels the edit without emitting.

| Input             | Type                                                                    | Description                                      |
| ----------------- | ----------------------------------------------------------------------- | ------------------------------------------------ |
| `value`           | `InputSignal<number>` (`input.required`)                                | Current cell value (numeric only)                |
| `min`             | `InputSignal<number>`                                                   | Minimum accepted value                           |
| `max`             | `InputSignal<number>`                                                   | Maximum accepted value                           |
| `step`            | `InputSignal<number>` (default `1`)                                     | Numeric input step                               |
| `format`          | `InputSignal<'currency' \| 'decimal' \| 'number'>` (default `'number'`) | Display formatting of the cell                   |
| `decimalFormat`   | `InputSignal<string>` (default `'1.2-2'`)                               | `DecimalPipe` fraction size for `decimal` format |
| `testIdFieldName` | `InputSignal<string>` (default `''`)                                    | Field name used in aria label / test IDs         |
| `testId`          | `InputSignal<string>` (default `''`)                                    | Test ID for the cell                             |

| Output        | Type                       | Description                                                           |
| ------------- | -------------------------- | --------------------------------------------------------------------- |
| `valueChange` | `OutputEmitterRef<number>` | Emits the parsed number only when it differs from the current `value` |

**Appearance contract (Epic 40)**: The inline editor renders flat and borderless and fills 100% of its cell's content width (±1px, proven by `apps/dms-material-e2e/src/editable-cell-flat-width.spec.ts`). Concretely: no input border, the Material MDC notched outline box is hidden, and the global focus-visible outline (defined in `apps/dms-material/src/styles.scss`) is intentionally suppressed inside the editor — computed `outline-style: none` / `outline-width: 0px` even while focused. The suppression is a deliberate user design decision for the compact table layout, recorded here as the single documented exception to the global rule; the global rule itself is unchanged and remains the default for every other interactive element. Full-width rendering is achieved by scoping the editor's layout chain to the cell: `width: 100%` (added by Story 41.2 — without it, `min-width: 0` alone leaves the host fit-content, floored by Material's 180px infix and overflowing narrow columns, as `apps/dms-material-e2e/src/editable-cell-host-width.spec.ts` proves) and `min-width: 0` on the host and `.edit-container`, in the component stylesheet; infix `width: 100%` and zeroed wrapper padding via the shared `_flat-edit-field.scss` partial.

### `EditableDateCellComponent`

**File**: `apps/dms-material/src/app/shared/components/editable-date-cell/`
**Selector**: `dms-editable-date-cell`
**Purpose**: Table cell that toggles between display text and an editor backed by a `MatDatepicker`. Clicking opens edit mode and auto-opens the picker; typing is parsed from the configured date format. Commits on picker selection / Enter (or on picker close); cancelling emits nothing.

| Input             | Type                                                                | Description                                                 |
| ----------------- | ------------------------------------------------------------------- | ----------------------------------------------------------- |
| `value`           | `InputSignal<Date \| string \| null \| undefined>` (default `null`) | Current cell date; ISO or display-format strings are parsed |
| `dateFormat`      | `InputSignal<string>` (default `'MM/dd/yyyy'`)                      | Display/editor date format                                  |
| `testIdFieldName` | `InputSignal<string>` (default `''`)                                | Field name used in aria label / picker test IDs             |
| `testId`          | `InputSignal<string>` (default `''`)                                | Test ID for the cell                                        |

| Output        | Type                                       | Description                                                                                                                           |
| ------------- | ------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------- |
| `valueChange` | `EventEmitter<Date \| null>` (`@Output()`) | Emits the new `Date` only when changed; emits `null` when a previously-set date is cleared; emits nothing when unchanged or cancelled |

**Appearance contract (Epic 40)**: Identical to `EditableCellComponent` above — the editor fills 100% of its cell's content width (±1px), renders flat with no input border and no MDC notched outline box, and locally suppresses the global focus-visible outline while focused (computed `outline-style: none` / `outline-width: 0px`). This is the same deliberate, documented carve-out from the global accessibility rule; the global rule remains the default everywhere else. The date editor carries no `min-width` floor, so it matches narrow and wide columns alike. Verified by `apps/dms-material-e2e/src/editable-cell-flat-width.spec.ts`.

### `ConfirmDialogComponent`

**File**: `apps/dms-material/src/app/shared/components/confirm-dialog/`
**Selector**: `dms-confirm-dialog`
**Purpose**: Reusable confirmation dialog. Opened via `ConfirmDialogService`.

**Dialog data type**:

```typescript
interface ConfirmDialogData {
  title: string;
  message: string;
  confirmLabel?: string; // default 'Confirm'
  cancelLabel?: string; // default 'Cancel'
}
```

### `SplitterComponent`

**File**: `apps/dms-material/src/app/shared/components/splitter/`
**Selector**: `dms-splitter`
**Purpose**: Resizable horizontal split pane. Used in shell layout to separate account list from main area.

| Input          | Type                  | Description                   |
| -------------- | --------------------- | ----------------------------- |
| `initialSplit` | `InputSignal<number>` | Initial left-pane ratio (0–1) |

### `SummaryDisplayComponent`

**File**: `apps/dms-material/src/app/shared/components/summary-display/`
**Selector**: `dms-summary-display`
**Purpose**: Financial summary card showing investment totals, yield %, gains/losses.

| Input     | Type                            | Description             |
| --------- | ------------------------------- | ----------------------- |
| `summary` | `InputSignal<PortfolioSummary>` | Aggregated summary data |

### `SymbolAutocompleteComponent`

**File**: `apps/dms-material/src/app/shared/components/symbol-autocomplete/`
**Selector**: `dms-symbol-autocomplete`
**Purpose**: Searchable autocomplete input for CEF symbols. Calls `GET /api/symbol/search?q=<term>`.

| Input         | Type                   | Description              |
| ------------- | ---------------------- | ------------------------ |
| `placeholder` | `InputSignal<string>`  | Input placeholder        |
| `required`    | `InputSignal<boolean>` | Validation required flag |

| Output           | Type                         | Description                            |
| ---------------- | ---------------------------- | -------------------------------------- |
| `symbolSelected` | `OutputEmitterRef<Universe>` | Emits when symbol chosen from dropdown |

### `SymbolFilterHeaderComponent`

**File**: `apps/dms-material/src/app/shared/components/symbol-filter-header/`
**Selector**: `dms-symbol-filter-header`
**Purpose**: Column header with embedded filter input for symbol columns in tables. Integrates with `SortFilterStateService`.

---

## Auth Components

### `SessionWarningComponent`

**File**: `apps/dms-material/src/app/auth/components/session-warning/`
**Purpose**: MatDialog that appears X minutes before session expiry. Offers "Extend Session" or "Log Out".

Triggered by `SessionManagerService` session expiry event.

---

## Store — Signal Service Layer

These are not UI components but are tightly coupled to component state:

### `CurrentAccountSignalStore`

**File**: `apps/dms-material/src/app/store/current-account/current-account.signal-store.ts`
**Purpose**: NgRx-like signal store for currently selected account ID. Not SmartNgRX — plain signal with reducer-style updates.

### `SortFilterStateService`

**File**: `apps/dms-material/src/app/shared/services/sort-filter-state.service.ts`
**Purpose**: Maintains per-table sort/filter state across navigation. Persists to `localStorage`. Key: table name (e.g., `'trades-open'`).
