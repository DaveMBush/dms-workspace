/* eslint-disable vitest/no-disabled-tests, sonarjs/no-skipped-tests -- Story 36.1 red-phase scaffold; Story 36.2 removes skips and this directive */
import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import {
  MAT_DATE_LOCALE,
  provideNativeDateAdapter,
} from '@angular/material/core';
import { provideRouter } from '@angular/router';
import { describe, expect, it, vi } from 'vitest';
import { EditableCellComponent } from '../../shared/components/editable-cell/editable-cell.component';
import { EditableDateCellComponent } from '../../shared/components/editable-date-cell/editable-date-cell.component';
import { currentAccountSignalStore } from '../../store/current-account/current-account.signal-store';
import { selectCurrentAccountSignal } from '../../store/current-account/select-current-account.signal';
import { Trade } from '../../store/trades/trade.interface';
import { SoldPositionsComponentService } from './sold-positions-component.service';
import { SoldPositionsComponent } from './sold-positions.component';

// Mock the SmartNgRX dependencies the real SoldPositionsComponentService
// resolves at construction (same harness convention as
// sold-positions-component.service.spec.ts). The component's service derives
// trades() from selectCurrentAccountSignal(store) — NOT from selectSoldTrades —
// so the account signal is the only selector that must be seeded; the rest
// return empty arrays so no SmartNgRX store is ever initialized.
vi.mock('../../store/current-account/select-current-account.signal', () => ({
  selectCurrentAccountSignal: vi.fn(),
}));

vi.mock('../../store/current-account/current-account.signal-store', () => ({
  currentAccountSignalStore: {
    selectCurrentAccountId: signal(''),
  },
}));

vi.mock('../../store/top/selectors/select-top-entities.function', () => ({
  selectTopEntities: vi.fn().mockReturnValue([]),
}));

vi.mock('../../store/universe/selectors/select-universes.function', () => ({
  selectUniverses: vi.fn().mockReturnValue([]),
}));

vi.mock(
  '../../store/trades/selectors/select-open-trade-entity.function',
  () => ({
    selectOpenTradeEntity: vi.fn().mockReturnValue([]),
  }),
);

vi.mock(
  '../../store/trades/selectors/select-sold-trade-entity.function',
  () => ({
    selectSoldTradeEntity: vi.fn().mockReturnValue([]),
  }),
);

vi.mock(
  '../../store/accounts/selectors/select-accounts-entity.function',
  () => ({
    selectAccountsEntity: vi.fn().mockReturnValue([]),
  }),
);

vi.mock('../../store/accounts/selectors/select-accounts.function', () => ({
  selectAccounts: vi.fn().mockReturnValue([]),
}));

vi.mock('../../store/div-deposits/div-deposits.selectors', () => ({
  selectDivDepositEntity: vi.fn().mockReturnValue([]),
}));

vi.mock('../../store/trades/difference-in-trading-days.function', () => ({
  differenceInTradingDays: vi.fn().mockReturnValue(59),
}));

// TDD RED PHASE — Story 36.1: red-phase unit tests for inline editing on the
// Sold Positions table. These tests assert the editing contract Story 36.2
// must implement: every column with `editable: true` renders the shared
// editable-cell component (numeric: dms-editable-cell for buy/quantity/sell;
// dates: dms-editable-date-cell for buy_date/sell_date), and committing an
// edit mutates the underlying Trade in place via the in-place proxy mutation
// OpenPositionsComponent already uses.
//
// They are marked `.skip()` so the Vitest suite runs green BEFORE Story 36.2
// exists — red-phase by skip, not by failure. Story 36.2's first task is to
// remove the `.skip()` markers and the eslint-disable directive above,
// confirm they fail against the current template (the Sold Positions template
// provides no `#cellTemplate` to `dms-base-table`, so editable columns render
// the base-table default static cell), then implement until green. See
// `.github/workflow-output/implementation-artifacts/stories/epic-36/`.
//
// The all-skipped-suite placeholder pattern follows the project TDD
// convention (see open-positions-date-format.spec.ts); the `it.skip` marker
// form follows profile-removal.spec.ts, and the eslint-disable directive
// exempts this file from both the ESLint `vitest/no-disabled-tests` rule and
// the `scripts/check-no-skipped-tests.sh` CI guard until Story 36.2 lands.

// Fixture trades. Both are fully specified so no row can be mis-classified as
// a loading row (buildPlaceholderClosedPosition marks isLoading rows with an
// ellipsis symbol; these trades have real data).
const trade1: Trade = {
  id: 'trade-1',
  universeId: 'uni-1',
  accountId: 'acc-1',
  symbol: 'MSFT',
  buy: 100,
  sell: 110,
  buy_date: '2026-01-15',
  sell_date: '2026-03-15',
  quantity: 10,
  expected_dollars: 100,
  last_dollars_unrealized_gain_percent: 0,
  unrealized_gain_dollars: 0,
  target_gain: 0,
  target_sell: 0,
  last_price: 110,
};

const trade2: Trade = {
  id: 'trade-2',
  universeId: 'uni-1',
  accountId: 'acc-1',
  symbol: 'GOOG',
  buy: 200,
  sell: 210,
  buy_date: '2026-02-01',
  sell_date: '2026-02-20',
  quantity: 5,
  expected_dollars: 50,
  last_dollars_unrealized_gain_percent: 0,
  unrealized_gain_dollars: 0,
  target_gain: 0,
  target_sell: 0,
  last_price: 210,
};

// Editable-cell testids per the story's Dev Notes / Task 1.2: Story 36.2 must
// render editable cells carrying these data-testid attributes (mirroring the
// open-positions #cellTemplate testids).
const editableTestids: ReadonlyArray<readonly [string, string]> = [
  ['editable-buy-price', 'dms-editable-cell'],
  ['editable-buy-date', 'dms-editable-date-cell'],
  ['editable-quantity', 'dms-editable-cell'],
  ['editable-sell-price', 'dms-editable-cell'],
  ['editable-sell-date', 'dms-editable-date-cell'],
];

describe('SoldPositionsComponent - inline editing (Story 36.1 red-phase)', () => {
  let fixture: ComponentFixture<SoldPositionsComponent>;

  beforeEach(async () => {
    // Seed the mocked current-account signal with the fixture trades. The
    // service's trades() computed reads currentAccount().soldTrades, so this
    // is the array the in-place mutation tests assert against.
    vi.mocked(selectCurrentAccountSignal).mockReturnValue(
      signal({
        id: 'acc-1',
        name: 'Test Account',
        soldTrades: [trade1, trade2],
        openTrades: [],
        divDeposits: [],
        months: [],
      }),
    );

    await TestBed.configureTestingModule({
      imports: [SoldPositionsComponent],
      providers: [
        provideRouter([]),
        provideNativeDateAdapter(),
        { provide: MAT_DATE_LOCALE, useValue: 'en-US' },
        {
          provide: currentAccountSignalStore,
          useValue: { selectCurrentAccountId: signal('') },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(SoldPositionsComponent);
  });

  afterEach(() => {
    fixture.destroy();
  });

  // jsdom has no layout engine, so the cdk-virtual-scroll-viewport inside
  // dms-base-table reports a zero clientHeight and CDK renders no body rows.
  // Give it a real height, then render and wait one animation frame so the
  // *matRowDef body rows are committed to the DOM (same pattern as
  // open-positions-date-format.spec.ts).
  async function renderTable(): Promise<void> {
    const viewportEl = fixture.nativeElement.querySelector(
      'cdk-virtual-scroll-viewport',
    );
    Object.defineProperty(viewportEl, 'clientHeight', {
      configurable: true,
      value: 570,
    });
    fixture.detectChanges();
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => resolve()),
    );
    fixture.detectChanges();
  }

  // mat-row carries no data-id attribute, so rows are located by a stable
  // cell's text content (symbol renders verbatim in the default cell).
  function bodyRowForSymbol(symbol: string): HTMLElement {
    // fixture.nativeElement is untyped (any); cast it so the DOM query
    // generics resolve and strict-mode type-checking works.
    const container = fixture.nativeElement as HTMLElement;
    const rows = Array.from(
      container.querySelectorAll<HTMLElement>('.dms-body-row'),
    );
    const row = rows.find(
      (r) =>
        r
          .querySelector('.dms-body-cell[data-column="symbol"]')
          ?.textContent?.trim() === symbol,
    );
    if (row === undefined) {
      throw new Error(`no rendered body row with symbol "${symbol}"`);
    }
    return row;
  }

  function bodyCell(row: HTMLElement, column: string): HTMLElement {
    const cell = row.querySelector<HTMLElement>(
      `.dms-body-cell[data-column="${column}"]`,
    );
    if (cell === null) {
      throw new Error(`no body cell for column "${column}"`);
    }
    return cell;
  }

  // Placeholder active test keeping this intentionally all-skipped red-phase
  // file green under the standard vitest rules (the convention the project's
  // TDD standard attributes to file-upload-validation.spec.ts; Story 36.2
  // deletes this placeholder along with the skips when it implements the
  // editing contract).
  it('placeholder: fixture renders for the red-phase editing tests', () => {
    fixture.detectChanges();
    expect(fixture.componentInstance).toBeTruthy();
  });

  // AC #1: each editable column renders the shared editable-cell component
  // (numeric) or editable-date-cell (dates), not the base-table default static
  // cell. The testid lands on the inner span of each component, so .closest()
  // resolves back to the component host.
  it.skip('should render editable cells with data-testid for buy, quantity and sell columns', async () => {
    await renderTable();

    for (const [testid, tag] of editableTestids.filter(
      ([, expectedTag]) => expectedTag === 'dms-editable-cell',
    )) {
      const cell = fixture.nativeElement.querySelector(
        `[data-testid="${testid}"]`,
      );
      expect(
        cell,
        `expected an editable cell with data-testid="${testid}"`,
      ).not.toBeNull();
      const host = cell?.closest(tag);
      expect(
        host,
        `data-testid="${testid}" must render the ${tag} component`,
      ).not.toBeNull();
    }
  });

  it.skip('should render editable date cells for buy_date and sell_date columns', async () => {
    await renderTable();

    for (const [testid, tag] of editableTestids.filter(
      ([, expectedTag]) => expectedTag === 'dms-editable-date-cell',
    )) {
      const cell = fixture.nativeElement.querySelector(
        `[data-testid="${testid}"]`,
      );
      expect(
        cell,
        `expected an editable date cell with data-testid="${testid}"`,
      ).not.toBeNull();
      const host = cell?.closest(tag);
      expect(
        host,
        `data-testid="${testid}" must render the ${tag} component`,
      ).not.toBeNull();
    }
  });

  // AC #2: committing a numeric edit calls through to the component's edit
  // handlers, which mutate the matching Trade in the SmartNgRX trades array
  // in place (the same in-place proxy mutation OpenPositionsComponent
  // performs: locate the Trade by id through the service's trades() signal,
  // assign the field — no copied row). Story 36.2 wires the editable cells'
  // valueChange outputs to those handlers; these tests trigger the outputs
  // exactly as the template bindings do and assert the in-place mutation.
  it.skip('should mutate the trade in place when committing buy, quantity or sell edits', async () => {
    await renderTable();
    const row = bodyRowForSymbol('MSFT');

    const buyCell = bodyCell(row, 'buy').querySelector(
      'dms-editable-cell',
    ) as EditableCellComponent | null;
    const quantityCell = bodyCell(row, 'quantity').querySelector(
      'dms-editable-cell',
    ) as EditableCellComponent | null;
    const sellCell = bodyCell(row, 'sell').querySelector(
      'dms-editable-cell',
    ) as EditableCellComponent | null;

    expect(
      buyCell,
      'buy column must render dms-editable-cell (Story 36.2 cellTemplate)',
    ).not.toBeNull();
    expect(
      quantityCell,
      'quantity column must render dms-editable-cell (Story 36.2 cellTemplate)',
    ).not.toBeNull();
    expect(
      sellCell,
      'sell column must render dms-editable-cell (Story 36.2 cellTemplate)',
    ).not.toBeNull();

    // Trigger the valueChange outputs the template binds (valueChange only
    // emits when the value actually changed, per the component contract).
    buyCell!.valueChange.emit(105);
    quantityCell!.valueChange.emit(12);
    sellCell!.valueChange.emit(115);
    fixture.detectChanges();

    const trades = TestBed.inject(SoldPositionsComponentService).trades();
    const trade = trades.find((t) => t.id === 'trade-1');
    expect(trade).toBeDefined();
    expect(trade!.buy).toBe(105);
    expect(trade!.quantity).toBe(12);
    expect(trade!.sell).toBe(115);
  });

  // AC #2 (dates): committing a date edit sets buy_date / sell_date on the
  // trade in YYYY-MM-DD local-date format (local date components, not UTC
  // toISOString()), mirroring the OpenPositionsComponent date handlers.
  it.skip('should set buy_date and sell_date on the trade in YYYY-MM-DD format when committing date edits', async () => {
    await renderTable();
    const row = bodyRowForSymbol('MSFT');

    const buyDateCell = bodyCell(row, 'buy_date').querySelector(
      'dms-editable-date-cell',
    ) as EditableDateCellComponent | null;
    const sellDateCell = bodyCell(row, 'sell_date').querySelector(
      'dms-editable-date-cell',
    ) as EditableDateCellComponent | null;

    expect(
      buyDateCell,
      'buy_date column must render dms-editable-date-cell (Story 36.2 cellTemplate)',
    ).not.toBeNull();
    expect(
      sellDateCell,
      'sell_date column must render dms-editable-date-cell (Story 36.2 cellTemplate)',
    ).not.toBeNull();

    // Local midnight avoids any UTC drift (OpenPositionsComponent formats
    // with getFullYear/getMonth/getDate, never toISOString()).
    buyDateCell!.valueChange.emit(new Date(2026, 0, 20));
    sellDateCell!.valueChange.emit(new Date(2026, 2, 25));
    fixture.detectChanges();

    const trades = TestBed.inject(SoldPositionsComponentService).trades();
    const trade = trades.find((t) => t.id === 'trade-1');
    expect(trade).toBeDefined();
    expect(trade!.buy_date).toBe('2026-01-20');
    expect(trade!.sell_date).toBe('2026-03-25');
  });

  // AC #3: non-editable columns still render as plain formatted cells with no
  // editable-cell component present.
  it.skip('should render non-editable columns as plain formatted cells without editable cells', async () => {
    await renderTable();
    const row = bodyRowForSymbol('MSFT');

    // symbol, daysHeld, capitalGain, capitalGainPercentage are not editable:
    // no editable-cell component inside any of their cells.
    for (const column of [
      'symbol',
      'daysHeld',
      'capitalGain',
      'capitalGainPercentage',
    ]) {
      const cell = bodyCell(row, column);
      expect(cell.querySelector('dms-editable-cell')).toBeNull();
      expect(cell.querySelector('dms-editable-date-cell')).toBeNull();
    }

    // Formatted values: capitalGain renders through the currency formatter
    // (a "$" prefix), capitalGainPercentage renders through the number
    // formatter (plain digits, no "$").
    const capitalGainText = bodyCell(row, 'capitalGain').textContent?.trim();
    expect(capitalGainText).toMatch(/^\$/);

    const capitalGainPercentageText = bodyCell(
      row,
      'capitalGainPercentage',
    ).textContent?.trim();
    expect(capitalGainPercentageText).toMatch(/^\d/);
    expect(capitalGainPercentageText).not.toMatch(/\$/);

    // symbol renders verbatim; daysHeld renders as the integer value
    // (differenceInTradingDays is mocked to 59).
    expect(bodyCell(row, 'symbol').textContent?.trim()).toBe('MSFT');
    expect(bodyCell(row, 'daysHeld').textContent?.trim()).toBe('59');
  });
});
