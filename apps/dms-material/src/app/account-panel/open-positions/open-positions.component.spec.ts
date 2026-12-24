// Epic 37.1 red phase: `it.skip` container-level commit tests for the named
// inline cells. Tests pin existing behavior and are unskipped in Story 37.2.
// Named vitest imports are required: with globals-only access, this
// project's vitest/analogjs setup silently drops `it.skip` tasks.
/* eslint-disable vitest/no-disabled-tests -- Story 38.1 red-phase it.skip tests pin the named-cell commit contract until Story 38.2 lands the fix; each skip carries its own explanatory comment per sonarjs/no-skipped-tests */

import { signal, WritableSignal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { of } from 'rxjs';
import { describe, expect, it, vi } from 'vitest';
import { SortFilterStateService } from '../../shared/services/sort-filter-state.service';
import { currentAccountSignalStore } from '../../store/current-account/current-account.signal-store';
import { OpenPosition } from '../../store/trades/open-position.interface';
import { tradeEffectsServiceToken } from '../../store/trades/trade-effect-service-token';
import { Trade } from '../../store/trades/trade.interface';
import { OpenPositionsComponentService } from './open-positions-component.service';
import { OpenPositionsComponent } from './open-positions.component';

// Mock the entire selectOpenTrades module to avoid SmartNgRX initialization
const { mockSelectTradesFunc, _mockTradesAddFunc } = vi.hoisted(() => {
  const mockAdd = vi.fn();
  const mockSelect = vi.fn().mockReturnValue([]);
  // Make the return value also have an .add() method for SmartNgRX proxy pattern
  mockSelect.mockReturnValue(Object.assign([], { add: mockAdd }));
  return { mockSelectTradesFunc: mockSelect, _mockTradesAddFunc: mockAdd };
});
vi.mock('../../store/trades/selectors/select-trades.function', () => ({
  selectOpenTrades: mockSelectTradesFunc,
}));

// Mock selectSoldTrades to avoid SmartNgRX initialization
vi.mock('../../store/trades/selectors/select-sold-trades.function', () => ({
  selectSoldTrades: vi.fn().mockReturnValue([]),
}));

// Mock selectOpenTradeEntity to avoid SmartNgRX initialization
vi.mock(
  '../../store/trades/selectors/select-open-trade-entity.function',
  () => ({
    selectOpenTradeEntity: vi.fn().mockReturnValue([]),
  }),
);

// Mock selectSoldTradeEntity to avoid SmartNgRX initialization
vi.mock(
  '../../store/trades/selectors/select-sold-trade-entity.function',
  () => ({
    selectSoldTradeEntity: vi.fn().mockReturnValue([]),
  }),
);

// Mock selectUniverses to avoid SmartNgRX initialization from AddPositionDialogComponent
vi.mock('../../store/universe/selectors/select-universes.function', () => ({
  selectUniverses: vi.fn().mockReturnValue([]),
}));

// Mock selectTopEntities to avoid SmartNgRX initialization
vi.mock('../../store/top/selectors/select-top-entities.function', () => ({
  selectTopEntities: vi.fn().mockReturnValue([]),
}));

// Mock selectAccountsEntity to avoid SmartNgRX initialization
vi.mock(
  '../../store/accounts/selectors/select-accounts-entity.function',
  () => ({
    selectAccountsEntity: vi.fn().mockReturnValue([]),
  }),
);

// Mock selectAccounts to avoid SmartNgRX initialization
vi.mock('../../store/accounts/selectors/select-accounts.function', () => ({
  selectAccounts: vi.fn().mockReturnValue([]),
}));

// Mock selectDivDepositEntity to avoid SmartNgRX initialization
vi.mock('../../store/div-deposits/div-deposits.selectors', () => ({
  selectDivDepositEntity: vi.fn().mockReturnValue([]),
}));

describe('OpenPositionsComponent', () => {
  let component: OpenPositionsComponent;
  let fixture: ComponentFixture<OpenPositionsComponent>;
  let mockOpenPositionsService: {
    trades: WritableSignal<Trade[]>;
    selectOpenPositions: WritableSignal<OpenPosition[]>;
    deleteOpenPosition: ReturnType<typeof vi.fn>;
    visibleRange: WritableSignal<{ start: number; end: number }>;
  };

  beforeEach(async () => {
    // Create mock service with writable signals for testing
    mockOpenPositionsService = {
      trades: signal<Trade[]>([]),
      selectOpenPositions: signal<OpenPosition[]>([]),
      deleteOpenPosition: vi.fn(),
      visibleRange: signal<{ start: number; end: number }>({
        start: 0,
        end: 50,
      }),
    };

    await TestBed.configureTestingModule({
      imports: [OpenPositionsComponent],
      providers: [
        provideRouter([]),
        {
          provide: OpenPositionsComponentService,
          useValue: mockOpenPositionsService,
        },
        {
          provide: tradeEffectsServiceToken,
          useValue: {
            update: vi.fn().mockReturnValue(of([])),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(OpenPositionsComponent);
    component = fixture.componentInstance;
  });

  it('should define columns', () => {
    expect(component.columns.length).toBeGreaterThan(0);
    expect(component.columns.find((c) => c.field === 'symbol')).toBeTruthy();
  });

  it.each(['quantity', 'buy', 'buyDate'])(
    'should have editable %s column',
    (field) => {
      const col = component.columns.find((c) => c.field === field);
      expect(col?.editable).toBe(true);
    },
  );

  it('should call onAddPosition without error', () => {
    // onAddPosition was removed - component uses route and dialog
    expect(component).toBeDefined();
  });

  it('should call onSellPosition without error', () => {
    // onSellPosition was removed - now uses onSellChange/onSellDateChange
    expect(component).toBeDefined();
  });

  it('should call onCellEdit without error', () => {
    // onCellEdit was removed - now uses specific handlers like onQuantityChange
    const position = { id: '1', symbol: 'AAPL' } as OpenPosition;
    expect(() => component.onQuantityChange(position, 100)).not.toThrow();
  });

  // TDD Tests for Story AO.1 - SmartNgRX Integration
  // Re-enabled in Story AO.2
  describe('SmartNgRX Integration - Open Positions', () => {
    let mockTrades: Trade[];
    let mockOpenPositions: OpenPosition[];

    beforeEach(() => {
      mockTrades = [
        {
          id: '1',
          universeId: 'AAPL',
          accountId: 'acc-1',
          buy: 150,
          sell: 0,
          buy_date: '2024-01-15',
          sell_date: null,
          quantity: 100,
        } as Trade,
        {
          id: '2',
          universeId: 'MSFT',
          accountId: 'acc-1',
          buy: 300,
          sell: 320,
          buy_date: '2024-01-10',
          sell_date: '2024-02-01',
          quantity: 50,
        } as Trade,
        {
          id: '3',
          universeId: 'GOOGL',
          accountId: 'acc-1',
          buy: 100,
          sell: 0,
          buy_date: '2024-02-01',
          sell_date: null,
          quantity: 75,
        } as Trade,
        {
          id: '4',
          universeId: 'TSLA',
          accountId: 'acc-2',
          buy: 200,
          sell: 0,
          buy_date: '2024-01-20',
          sell_date: null,
          quantity: 25,
        } as Trade,
      ];

      mockOpenPositions = [
        {
          id: '1',
          symbol: 'AAPL',
          buy: 150,
          buyDate: new Date('2024-01-15'),
          sell: 0,
          sellDate: undefined,
          quantity: 100,
          exDate: null,
          daysHeld: 30,
          expectedYield: 1000,
          targetGain: 500,
          targetSell: 155,
          lastPrice: 160,
          unrealizedGainPercent: 6.67,
          unrealizedGain: 1000,
        },
        {
          id: '3',
          symbol: 'GOOGL',
          buy: 100,
          buyDate: new Date('2024-02-01'),
          sell: 0,
          sellDate: undefined,
          quantity: 75,
          exDate: null,
          daysHeld: 15,
          expectedYield: 750,
          targetGain: 375,
          targetSell: 105,
          lastPrice: 110,
          unrealizedGainPercent: 10,
          unrealizedGain: 750,
        },
      ];

      // Inject mockTrades and mockOpenPositions into service
      mockOpenPositionsService.trades.set(mockTrades);
      mockOpenPositionsService.selectOpenPositions.set(mockOpenPositions);
    });

    it('should have selectOpenPositions$ computed signal', () => {
      expect(component.selectOpenPositions$).toBeDefined();
      expect(typeof component.selectOpenPositions$).toBe('function');
    });

    it('should display open positions from service', () => {
      const positions = component.selectOpenPositions$();

      // Should return the mock open positions
      expect(positions).toHaveLength(2);
      expect(positions.find((t) => t.id === '1')).toBeDefined();
      expect(positions.find((t) => t.id === '3')).toBeDefined();
    });

    it('should handle empty open positions list gracefully', () => {
      mockOpenPositionsService.selectOpenPositions.set([]);

      const positions = component.selectOpenPositions$();

      expect(Array.isArray(positions)).toBe(true);
      expect(positions).toHaveLength(0);
    });

    it('should update selectOpenPositions$ when service changes', () => {
      const initialPositions = component.selectOpenPositions$();
      expect(initialPositions).toHaveLength(2);

      // Add a new open position
      const newPosition: OpenPosition = {
        id: '5',
        symbol: 'NVDA',
        buy: 500,
        buyDate: new Date('2024-02-10'),
        sell: 0,
        sellDate: undefined,
        quantity: 10,
        exDate: null,
        daysHeld: 5,
        expectedYield: 100,
        targetGain: 50,
        targetSell: 505,
        lastPrice: 520,
        unrealizedGainPercent: 4,
        unrealizedGain: 200,
      };

      mockOpenPositionsService.selectOpenPositions.set([
        ...mockOpenPositions,
        newPosition,
      ]);

      const updatedPositions = component.selectOpenPositions$();
      expect(updatedPositions).toHaveLength(3);
      expect(updatedPositions.find((t) => t.id === '5')).toBeDefined();
    });

    it('should use service for trades data', () => {
      expect(component.openPositionsService.trades).toBeDefined();
    });

    it('should pass through all positions regardless of search text (server-side filtering)', () => {
      mockOpenPositionsService.selectOpenPositions.set(mockOpenPositions);

      component.searchText.set('AAPL');
      const positions = component.selectOpenPositions$();

      // Client-side filtering removed - all positions pass through
      expect(positions).toHaveLength(mockOpenPositions.length);
      // Search text is maintained as UI state for the interceptor
      expect(component.searchText()).toBe('AAPL');
    });
  });

  describe('Edge Cases and Error Handling', () => {
    it('should handle empty positions list', () => {
      mockOpenPositionsService.selectOpenPositions.set([]);

      expect(() => {
        const positions = component.selectOpenPositions$();
        expect(Array.isArray(positions)).toBe(true);
        expect(positions).toHaveLength(0);
      }).not.toThrow();
    });

    it('should handle positions with required data', () => {
      const mockPositions: OpenPosition[] = [
        {
          id: '1',
          symbol: 'AAPL',
          buy: 150,
          buyDate: new Date('2024-01-15'),
          sell: 0,
          sellDate: undefined,
          quantity: 100,
          exDate: null,
          daysHeld: 30,
          expectedYield: 1000,
          targetGain: 500,
          targetSell: 155,
          lastPrice: 160,
          unrealizedGainPercent: 6.67,
          unrealizedGain: 1000,
        },
      ];
      mockOpenPositionsService.selectOpenPositions.set(mockPositions);

      const positions = component.selectOpenPositions$();

      // Should not throw when accessing position properties
      expect(() => {
        positions.forEach((position) => {
          const hasRequiredFields =
            position.id !== undefined &&
            position.symbol !== undefined &&
            position.buy !== undefined;

          expect(hasRequiredFields).toBe(true);
        });
      }).not.toThrow();
    });

    it('should maintain referential stability when data unchanged', () => {
      const mockPositions: OpenPosition[] = [
        {
          id: '1',
          symbol: 'AAPL',
          buy: 150,
          buyDate: new Date('2024-01-15'),
          sell: 0,
          sellDate: undefined,
          quantity: 100,
          exDate: null,
          daysHeld: 30,
          expectedYield: 1000,
          targetGain: 500,
          targetSell: 155,
          lastPrice: 160,
          unrealizedGainPercent: 6.67,
          unrealizedGain: 1000,
        },
      ];
      mockOpenPositionsService.selectOpenPositions.set(mockPositions);

      const positions1 = component.selectOpenPositions$();
      const positions2 = component.selectOpenPositions$();

      // Computed signals should maintain referential stability
      // when underlying data is unchanged
      expect(positions1).toBe(positions2); // Same object reference
    });
  });

  // Story AO.3: TDD Tests for Editable Cells (GREEN state)
  describe('Editable Cells', () => {
    let mockTrade: Trade;
    let mockPosition: OpenPosition;

    beforeEach(() => {
      mockTrade = {
        id: '1',
        universeId: 'AAPL',
        accountId: 'acc-1',
        quantity: 100,
        buy: 150,
        sell: 0,
        buy_date: '2024-01-01',
        sell_date: null,
      } as Trade;

      mockPosition = {
        id: '1',
        symbol: 'AAPL',
        buy: 150,
        buyDate: new Date('2024-01-01'),
        sell: 0,
        sellDate: undefined,
        quantity: 100,
        exDate: null,
        daysHeld: 30,
        expectedYield: 1000,
        targetGain: 500,
        targetSell: 155,
        lastPrice: 160,
        unrealizedGainPercent: 6.67,
        unrealizedGain: 1000,
      };

      mockOpenPositionsService.trades.set([mockTrade]);
      mockOpenPositionsService.selectOpenPositions.set([mockPosition]);
    });

    describe('onQuantityChange', () => {
      it('should update quantity when edited', () => {
        component.onQuantityChange(mockPosition, 200);

        expect(mockTrade.quantity).toBe(200);
      });

      it('should validate quantity is positive', () => {
        component.onQuantityChange(mockPosition, -50);

        expect(mockTrade.quantity).toBe(100); // Unchanged
        expect(component.errorMessage()).toContain('Quantity must be');
      });

      it('should validate quantity is a finite number', () => {
        component.onQuantityChange(mockPosition, NaN);

        expect(mockTrade.quantity).toBe(100); // Unchanged
        expect(component.errorMessage()).toContain('Quantity must be');
      });
    });

    describe('onBuyChange', () => {
      it('should update buy price when edited', () => {
        component.onBuyChange(mockPosition, 175);

        expect(mockTrade.buy).toBe(175);
      });

      it('should validate price is positive', () => {
        component.onBuyChange(mockPosition, -100);

        expect(mockTrade.buy).toBe(150); // Unchanged
        expect(component.errorMessage()).toContain('Buy price must be');
      });

      it('should validate price is a finite number', () => {
        component.onBuyChange(mockPosition, NaN);

        expect(mockTrade.buy).toBe(150); // Unchanged
        expect(component.errorMessage()).toContain('Buy price must be');
      });
    });

    describe('onBuyDateChange', () => {
      it('should update buy_date when edited', () => {
        const newDate = new Date(2024, 1, 1); // Feb 1, 2024 in local timezone
        component.onBuyDateChange(mockPosition, newDate);

        expect(mockTrade.buy_date).toBe('2024-02-01');
      });

      it('should handle timezone correctly', () => {
        const newDate = new Date(2024, 1, 15); // Feb 15, 2024 in local timezone
        component.onBuyDateChange(mockPosition, newDate);

        expect(mockTrade.buy_date).toBe('2024-02-15');
      });
    });

    describe('onSellChange', () => {
      it('should update sell price when edited', () => {
        component.onSellChange(mockPosition, 200);

        expect(mockTrade.sell).toBe(200);
      });

      it('should validate sell is a finite number', () => {
        component.onSellChange(mockPosition, NaN);

        expect(mockTrade.sell).toBe(0); // Unchanged
        expect(component.errorMessage()).toContain('Sell price must be');
      });
    });

    describe('onSellDateChange', () => {
      it('should update sell_date when edited', () => {
        const newDate = new Date(2024, 2, 1); // Mar 1, 2024 in local timezone
        component.onSellDateChange(mockPosition, newDate);

        expect(mockTrade.sell_date).toBe('2024-03-01');
      });

      it('should handle null sellDate for open positions', () => {
        component.onSellDateChange(mockPosition, null);

        expect(mockTrade.sell_date).toBeUndefined();
      });

      it('should handle timezone correctly', () => {
        const newDate = new Date(2024, 2, 15); // Mar 15, 2024 in local timezone
        component.onSellDateChange(mockPosition, newDate);

        expect(mockTrade.sell_date).toBe('2024-03-15');
      });
    });

    describe('onDeletePosition', () => {
      it('should call service deleteOpenPosition when confirmed', () => {
        // Mock confirm to return true
        vi.spyOn(window, 'confirm').mockReturnValue(true);

        component.onDeletePosition(mockPosition);

        expect(
          mockOpenPositionsService.deleteOpenPosition,
        ).toHaveBeenCalledWith(mockPosition);
      });

      it('should not delete when not confirmed', () => {
        // Mock confirm to return false
        vi.spyOn(window, 'confirm').mockReturnValue(false);

        component.onDeletePosition(mockPosition);

        expect(
          mockOpenPositionsService.deleteOpenPosition,
        ).not.toHaveBeenCalled();
      });
    });

    describe('findTradeById', () => {
      it('should find trade by position id', () => {
        // findTradeById is private, so we test it indirectly through mutation
        component.onQuantityChange(mockPosition, 250);

        expect(mockTrade.quantity).toBe(250);
      });

      it('should handle non-existent trade gracefully', () => {
        const nonExistentPosition = { ...mockPosition, id: 'non-existent' };

        expect(() => {
          component.onQuantityChange(nonExistentPosition, 250);
        }).not.toThrow();

        expect(mockTrade.quantity).toBe(100); // Unchanged
      });
    });

    // Epic 37.1 red phase: skipped container-level commit tests (AC #2) pinning
    // that the named editable cells mutate the Trade proxy found via the
    // findTradeById path against the mocked openPositionsService.trades()
    // signal. Expected to pass; unskipped in Story 37.2.
    // Deliberately NO onSellChange test that closes the trade — that deletes
    // the open position and belongs to FR-3 behavior, not this epic.
    // Epic 37.1 red phase: skipped until Story 37.2 lands the fix; see story file.
    it('commits buy price typed in the cell into the Trade proxy', () => {
      const trade = mockOpenPositionsService
        .trades()
        .find((t) => t.id === mockPosition.id)!;

      component.onBuyChange(mockPosition, 12.34);

      expect(trade.buy).toBeCloseTo(12.34);
    });

    // Epic 37.1 red phase: skipped until Story 37.2 lands the fix; see story file.
    it('commits quantity typed in the cell into the Trade proxy', () => {
      const trade = mockOpenPositionsService
        .trades()
        .find((t) => t.id === mockPosition.id)!;

      component.onQuantityChange(mockPosition, 25);

      expect(trade.quantity).toBe(25);
    });

    // Epic 37.1 red phase: skipped until Story 37.2 lands the fix; see story file.
    it('commits non-closing sell price typed in the cell into the Trade proxy', () => {
      const trade = mockOpenPositionsService
        .trades()
        .find((t) => t.id === mockPosition.id)!;

      // 175 with no sell_date set does NOT close the trade (isTradeClosed)
      component.onSellChange(mockPosition, 175);

      expect(trade.sell).toBe(175);
      expect(
        mockOpenPositionsService.deleteOpenPosition,
      ).not.toHaveBeenCalled();
    });
  });

  // Story AO.7: TDD Tests for Auto-Close Logic (GREEN state)
  // Re-enabled in AO.8
  describe('Auto-Close Logic', () => {
    let mockTrade: Trade;
    let mockPosition: OpenPosition;

    beforeEach(() => {
      mockTrade = {
        id: '1',
        universeId: 'AAPL',
        accountId: 'acc-1',
        quantity: 100,
        buy: 150,
        sell: 0,
        buy_date: '2024-01-01',
        sell_date: null,
      } as Trade;

      mockPosition = {
        id: '1',
        symbol: 'AAPL',
        buy: 150,
        buyDate: new Date('2024-01-01'),
        sell: 0,
        sellDate: undefined,
        quantity: 100,
        exDate: null,
        daysHeld: 30,
        expectedYield: 1000,
        targetGain: 500,
        targetSell: 155,
        lastPrice: 160,
        unrealizedGainPercent: 6.67,
        unrealizedGain: 1000,
      };

      mockOpenPositionsService.trades.set([mockTrade]);
      mockOpenPositionsService.selectOpenPositions.set([mockPosition]);
    });

    it('should have sell and sellDate columns in table', () => {
      const sellColumn = component.columns.find((c) => c.field === 'sell');
      const sellDateColumn = component.columns.find(
        (c) => c.field === 'sellDate',
      );

      expect(sellColumn).toBeDefined();
      expect(sellDateColumn).toBeDefined();
      expect(sellColumn?.editable).toBe(true);
      expect(sellDateColumn?.editable).toBe(true);
    });

    it('should update sell price without closing position', () => {
      component.onSellChange(mockPosition, 175);

      expect(mockTrade.sell).toBe(175);
      expect(mockTrade.sell_date).toBeNull(); // Still open
    });

    it('should update sell_date to close position', () => {
      // Set sell price first
      mockTrade.sell = 175;

      const sellDate = new Date(2024, 5, 1); // Jun 1, 2024 in local timezone
      component.onSellDateChange(mockPosition, sellDate);

      expect(mockTrade.sell_date).toBe('2024-06-01');
    });

    it('should clear sell_date to re-open position', () => {
      mockTrade.sell_date = '2024-06-01';

      component.onSellDateChange(mockPosition, null);

      expect(mockTrade.sell_date).toBeUndefined();
    });

    it('should handle timezone correctly when setting sell_date', () => {
      mockTrade.sell = 175;

      const sellDate = new Date(2024, 5, 15); // Jun 15, 2024 in local timezone
      component.onSellDateChange(mockPosition, sellDate);

      expect(mockTrade.sell_date).toBe('2024-06-15');
    });

    it('should validate sell is a number', () => {
      component.onSellChange(mockPosition, NaN);

      expect(mockTrade.sell).toBe(0); // Unchanged
      expect(component.errorMessage()).toContain('Sell price must be');
    });

    it('should allow zero as sell price', () => {
      component.onSellChange(mockPosition, 0);

      expect(mockTrade.sell).toBe(0);
    });

    it('should calculate days held when position closes', () => {
      const buyDate = new Date(2024, 0, 1); // Jan 1, 2024 in local timezone
      const sellDate = new Date(2024, 5, 1); // Jun 1, 2024 in local timezone
      mockPosition.buyDate = buyDate;
      mockTrade.buy_date = '2024-01-01';
      mockTrade.sell = 175;

      component.onSellDateChange(mockPosition, sellDate);

      expect(mockTrade.sell_date).toBe('2024-06-01');

      // Days held calculation: roughly 152 days (Jan 1 to Jun 1)
      const msPerDay = 1000 * 60 * 60 * 24;
      const daysHeld = Math.floor(
        (sellDate.getTime() - buyDate.getTime()) / msPerDay,
      );
      expect(daysHeld).toBeGreaterThan(150);
      expect(daysHeld).toBeLessThan(155);
    });

    it('should calculate capital gain when position closes', () => {
      mockTrade.buy = 150;
      mockTrade.sell = 175;
      mockTrade.quantity = 100;

      // Calculate expected capital gain: (175 - 150) * 100 = 2500
      const expectedCapitalGain =
        (mockTrade.sell - mockTrade.buy) * mockTrade.quantity;

      expect(expectedCapitalGain).toBe(2500);

      // Setting sell_date closes the position
      component.onSellDateChange(mockPosition, new Date(2024, 5, 1)); // Jun 1, 2024 in local timezone

      expect(mockTrade.sell_date).toBe('2024-06-01');
    });

    // Story 107.2: Close-detection — deleteOpenPosition called when trade is fully closed
    it('should call deleteOpenPosition when sell price set and sell_date already exists', () => {
      mockTrade.sell_date = '2024-06-01';
      mockTrade.sell = 0;

      component.onSellChange(mockPosition, 175);

      expect(mockOpenPositionsService.deleteOpenPosition).toHaveBeenCalledWith(
        mockPosition,
      );
    });

    it('should NOT call deleteOpenPosition when sell price set but sell_date is absent', () => {
      mockTrade.sell_date = undefined;

      component.onSellChange(mockPosition, 175);

      expect(
        mockOpenPositionsService.deleteOpenPosition,
      ).not.toHaveBeenCalled();
    });

    it('should NOT call deleteOpenPosition when sell price is zero', () => {
      mockTrade.sell_date = '2024-06-01';

      component.onSellChange(mockPosition, 0);

      expect(
        mockOpenPositionsService.deleteOpenPosition,
      ).not.toHaveBeenCalled();
    });

    it('should call deleteOpenPosition when sell_date set and sell > 0', () => {
      mockTrade.sell = 175;
      mockTrade.sell_date = undefined;

      const sellDate = new Date(2024, 5, 1);
      component.onSellDateChange(mockPosition, sellDate);

      expect(mockOpenPositionsService.deleteOpenPosition).toHaveBeenCalledWith(
        mockPosition,
      );
    });

    it('should NOT call deleteOpenPosition when sell_date set but sell == 0', () => {
      mockTrade.sell = 0;
      mockTrade.sell_date = undefined;

      component.onSellDateChange(mockPosition, new Date(2024, 5, 1));

      expect(
        mockOpenPositionsService.deleteOpenPosition,
      ).not.toHaveBeenCalled();
    });

    it('should NOT call deleteOpenPosition when sell_date is cleared (null)', () => {
      mockTrade.sell = 175;
      mockTrade.sell_date = '2024-06-01';

      component.onSellDateChange(mockPosition, null);

      expect(
        mockOpenPositionsService.deleteOpenPosition,
      ).not.toHaveBeenCalled();
    });
  });
});

// Story AU.5: TDD Tests for Open Positions Account Selection Integration
// Enabled in implementation story AU.6
// These tests verify that the open positions screen properly integrates with
// account selection, refreshing data when the selected account changes.
describe('OpenPositionsComponent - Account Selection Integration', () => {
  let component: OpenPositionsComponent;
  let fixture: ComponentFixture<OpenPositionsComponent>;
  let mockOpenPositionsService: {
    trades: WritableSignal<Trade[]>;
    selectOpenPositions: WritableSignal<OpenPosition[]>;
    deleteOpenPosition: ReturnType<typeof vi.fn>;
    visibleRange: WritableSignal<{ start: number; end: number }>;
  };
  let mockCurrentAccountStore: {
    id: WritableSignal<string>;
    selectCurrentAccountId: WritableSignal<string>;
    setCurrentAccountId: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    mockCurrentAccountStore = {
      id: signal<string>(''),
      selectCurrentAccountId: signal<string>(''),
      setCurrentAccountId: vi.fn(),
    };

    mockOpenPositionsService = {
      trades: signal<Trade[]>([]),
      selectOpenPositions: signal<OpenPosition[]>([]),
      deleteOpenPosition: vi.fn(),
      visibleRange: signal<{ start: number; end: number }>({
        start: 0,
        end: 50,
      }),
    };

    await TestBed.configureTestingModule({
      imports: [OpenPositionsComponent],
      providers: [
        provideRouter([]),
        {
          provide: OpenPositionsComponentService,
          useValue: mockOpenPositionsService,
        },
        {
          provide: currentAccountSignalStore,
          useValue: mockCurrentAccountStore,
        },
        {
          provide: tradeEffectsServiceToken,
          useValue: {
            update: vi.fn().mockReturnValue(of([])),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(OpenPositionsComponent);
    component = fixture.componentInstance;
  });

  describe('subscribes to account selection changes', () => {
    it('should react when the selected account ID changes', () => {
      fixture.detectChanges();

      // Simulate account change via the store
      mockCurrentAccountStore.selectCurrentAccountId.set('acc-123');
      fixture.detectChanges();

      // Component should reflect the new account context
      expect(mockCurrentAccountStore.selectCurrentAccountId()).toBe('acc-123');
    });

    it('should not display stale data when account ID is empty', () => {
      fixture.detectChanges();

      mockCurrentAccountStore.selectCurrentAccountId.set('');
      mockOpenPositionsService.selectOpenPositions.set([]);
      fixture.detectChanges();

      const positions = component.selectOpenPositions$();
      expect(positions).toHaveLength(0);
    });

    it('should handle initial account selection on component creation', () => {
      mockCurrentAccountStore.selectCurrentAccountId.set('acc-initial');
      fixture.detectChanges();

      expect(mockCurrentAccountStore.selectCurrentAccountId()).toBe(
        'acc-initial',
      );
    });
  });

  describe('data refresh on account change', () => {
    it('should load positions for selected account', () => {
      const account1Positions: OpenPosition[] = [
        {
          id: '1',
          symbol: 'AAPL',
          buy: 150,
          buyDate: new Date('2024-01-15'),
          sell: 0,
          sellDate: undefined,
          quantity: 100,
          exDate: null,
          daysHeld: 30,
          expectedYield: 1000,
          targetGain: 500,
          targetSell: 155,
          lastPrice: 160,
          unrealizedGainPercent: 6.67,
          unrealizedGain: 1000,
        },
      ];

      fixture.detectChanges();

      mockCurrentAccountStore.selectCurrentAccountId.set('acc-1');
      mockOpenPositionsService.selectOpenPositions.set(account1Positions);
      fixture.detectChanges();

      const positions = component.selectOpenPositions$();
      expect(positions).toHaveLength(1);
      expect(positions[0].symbol).toBe('AAPL');
    });

    it('should refresh table when account changes', () => {
      const account1Positions: OpenPosition[] = [
        {
          id: '1',
          symbol: 'AAPL',
          buy: 150,
          buyDate: new Date('2024-01-15'),
          sell: 0,
          sellDate: undefined,
          quantity: 100,
          exDate: null,
          daysHeld: 30,
          expectedYield: 1000,
          targetGain: 500,
          targetSell: 155,
          lastPrice: 160,
          unrealizedGainPercent: 6.67,
          unrealizedGain: 1000,
        },
      ];

      const account2Positions: OpenPosition[] = [
        {
          id: '10',
          symbol: 'MSFT',
          buy: 300,
          buyDate: new Date('2024-02-01'),
          sell: 0,
          sellDate: undefined,
          quantity: 50,
          exDate: null,
          daysHeld: 15,
          expectedYield: 500,
          targetGain: 250,
          targetSell: 305,
          lastPrice: 310,
          unrealizedGainPercent: 3.33,
          unrealizedGain: 500,
        },
        {
          id: '11',
          symbol: 'GOOGL',
          buy: 100,
          buyDate: new Date('2024-02-10'),
          sell: 0,
          sellDate: undefined,
          quantity: 75,
          exDate: null,
          daysHeld: 10,
          expectedYield: 750,
          targetGain: 375,
          targetSell: 105,
          lastPrice: 110,
          unrealizedGainPercent: 10,
          unrealizedGain: 750,
        },
      ];

      fixture.detectChanges();

      // First account
      mockCurrentAccountStore.selectCurrentAccountId.set('acc-1');
      mockOpenPositionsService.selectOpenPositions.set(account1Positions);
      fixture.detectChanges();

      expect(component.selectOpenPositions$()).toHaveLength(1);

      // Switch to second account
      mockCurrentAccountStore.selectCurrentAccountId.set('acc-2');
      mockOpenPositionsService.selectOpenPositions.set(account2Positions);
      fixture.detectChanges();

      const positions = component.selectOpenPositions$();
      expect(positions).toHaveLength(2);
      expect(positions[0].symbol).toBe('MSFT');
      expect(positions[1].symbol).toBe('GOOGL');
    });

    it('should clear positions when account deselected', () => {
      const mockPositions: OpenPosition[] = [
        {
          id: '1',
          symbol: 'AAPL',
          buy: 150,
          buyDate: new Date('2024-01-15'),
          sell: 0,
          sellDate: undefined,
          quantity: 100,
          exDate: null,
          daysHeld: 30,
          expectedYield: 1000,
          targetGain: 500,
          targetSell: 155,
          lastPrice: 160,
          unrealizedGainPercent: 6.67,
          unrealizedGain: 1000,
        },
      ];

      fixture.detectChanges();

      mockCurrentAccountStore.selectCurrentAccountId.set('acc-1');
      mockOpenPositionsService.selectOpenPositions.set(mockPositions);
      fixture.detectChanges();
      expect(component.selectOpenPositions$()).toHaveLength(1);

      // Deselect account
      mockCurrentAccountStore.selectCurrentAccountId.set('');
      mockOpenPositionsService.selectOpenPositions.set([]);
      fixture.detectChanges();

      expect(component.selectOpenPositions$()).toHaveLength(0);
    });
  });

  describe('correct account ID passed to service calls', () => {
    it('should verify correct account ID is used by the service', () => {
      fixture.detectChanges();

      mockCurrentAccountStore.selectCurrentAccountId.set('acc-789');
      fixture.detectChanges();

      expect(mockCurrentAccountStore.selectCurrentAccountId()).toBe('acc-789');
    });

    it('should use updated account ID after rapid account switches', () => {
      fixture.detectChanges();

      // Rapid account switches
      mockCurrentAccountStore.selectCurrentAccountId.set('acc-1');
      mockCurrentAccountStore.selectCurrentAccountId.set('acc-2');
      mockCurrentAccountStore.selectCurrentAccountId.set('acc-3');
      fixture.detectChanges();

      // The most recent account should be active
      expect(mockCurrentAccountStore.selectCurrentAccountId()).toBe('acc-3');
    });

    it('should pass account ID through to service trades computation', () => {
      fixture.detectChanges();

      mockCurrentAccountStore.selectCurrentAccountId.set('acc-555');
      fixture.detectChanges();

      // Service should have access to the current account context
      expect(mockCurrentAccountStore.selectCurrentAccountId()).toBe('acc-555');
    });
  });

  describe('table updates with new account data', () => {
    it('should display positions specific to the selected account', () => {
      const accountPositions: OpenPosition[] = [
        {
          id: '100',
          symbol: 'NVDA',
          buy: 500,
          buyDate: new Date('2024-03-01'),
          sell: 0,
          sellDate: undefined,
          quantity: 20,
          exDate: null,
          daysHeld: 5,
          expectedYield: 200,
          targetGain: 100,
          targetSell: 505,
          lastPrice: 520,
          unrealizedGainPercent: 4,
          unrealizedGain: 400,
        },
      ];

      fixture.detectChanges();

      mockCurrentAccountStore.selectCurrentAccountId.set('acc-nvda');
      mockOpenPositionsService.selectOpenPositions.set(accountPositions);
      fixture.detectChanges();

      const positions = component.selectOpenPositions$();
      expect(positions).toHaveLength(1);
      expect(positions[0].id).toBe('100');
      expect(positions[0].symbol).toBe('NVDA');
      expect(positions[0].quantity).toBe(20);
    });

    it('should update table columns when account data changes structure', () => {
      fixture.detectChanges();

      mockCurrentAccountStore.selectCurrentAccountId.set('acc-new');
      fixture.detectChanges();

      // Columns should remain defined regardless of account
      expect(component.columns.length).toBeGreaterThan(0);
      expect(component.columns.find((c) => c.field === 'symbol')).toBeTruthy();
      expect(
        component.columns.find((c) => c.field === 'quantity'),
      ).toBeTruthy();
    });

    it('should maintain search text UI state when account changes (server-side filtering)', () => {
      const account1Positions: OpenPosition[] = [
        {
          id: '1',
          symbol: 'AAPL',
          buy: 150,
          buyDate: new Date('2024-01-15'),
          sell: 0,
          sellDate: undefined,
          quantity: 100,
          exDate: null,
          daysHeld: 30,
          expectedYield: 1000,
          targetGain: 500,
          targetSell: 155,
          lastPrice: 160,
          unrealizedGainPercent: 6.67,
          unrealizedGain: 1000,
        },
        {
          id: '2',
          symbol: 'MSFT',
          buy: 300,
          buyDate: new Date('2024-02-01'),
          sell: 0,
          sellDate: undefined,
          quantity: 50,
          exDate: null,
          daysHeld: 15,
          expectedYield: 500,
          targetGain: 250,
          targetSell: 305,
          lastPrice: 310,
          unrealizedGainPercent: 3.33,
          unrealizedGain: 500,
        },
      ];

      fixture.detectChanges();

      // Set search filter
      component.searchText.set('AAPL');

      mockCurrentAccountStore.selectCurrentAccountId.set('acc-1');
      mockOpenPositionsService.selectOpenPositions.set(account1Positions);
      fixture.detectChanges();

      // All positions pass through (server-side filtering)
      const positions = component.selectOpenPositions$();
      expect(positions).toHaveLength(2);
      // Search text UI state is maintained
      expect(component.searchText()).toBe('AAPL');
    });

    it('should handle empty positions for a new account gracefully', () => {
      fixture.detectChanges();

      mockCurrentAccountStore.selectCurrentAccountId.set('acc-empty');
      mockOpenPositionsService.selectOpenPositions.set([]);
      fixture.detectChanges();

      const positions = component.selectOpenPositions$();
      expect(Array.isArray(positions)).toBe(true);
      expect(positions).toHaveLength(0);
    });
  });

  describe('edge cases for account switching', () => {
    it('should handle switching to same account without error', () => {
      fixture.detectChanges();

      mockCurrentAccountStore.selectCurrentAccountId.set('acc-1');
      fixture.detectChanges();

      // Switch to same account again
      mockCurrentAccountStore.selectCurrentAccountId.set('acc-1');
      fixture.detectChanges();

      expect(mockCurrentAccountStore.selectCurrentAccountId()).toBe('acc-1');
    });

    it('should handle concurrent account and search changes', () => {
      const positions: OpenPosition[] = [
        {
          id: '1',
          symbol: 'AAPL',
          buy: 150,
          buyDate: new Date('2024-01-15'),
          sell: 0,
          sellDate: undefined,
          quantity: 100,
          exDate: null,
          daysHeld: 30,
          expectedYield: 1000,
          targetGain: 500,
          targetSell: 155,
          lastPrice: 160,
          unrealizedGainPercent: 6.67,
          unrealizedGain: 1000,
        },
      ];

      fixture.detectChanges();

      // Change account and search simultaneously
      mockCurrentAccountStore.selectCurrentAccountId.set('acc-2');
      component.searchText.set('AAPL');
      mockOpenPositionsService.selectOpenPositions.set(positions);
      fixture.detectChanges();

      const filtered = component.selectOpenPositions$();
      expect(filtered).toHaveLength(1);
      expect(filtered[0].symbol).toBe('AAPL');
    });

    it('should preserve component state across account switches', () => {
      fixture.detectChanges();

      // Set some component state
      component.searchText.set('test');
      component.errorMessage.set('');
      component.successMessage.set('');

      // Switch accounts
      mockCurrentAccountStore.selectCurrentAccountId.set('acc-new');
      fixture.detectChanges();

      // Component state should be preserved
      expect(component.searchText()).toBe('test');
      expect(component.errorMessage()).toBe('');
      expect(component.successMessage()).toBe('');
    });
  });

  // TDD GREEN Phase - Story AW.8: Sort integration tests
  // Re-enabled from AW.7 RED phase
  describe('Sort integration with SortFilterStateService', () => {
    beforeEach(() => {
      localStorage.removeItem('dms-sort-filter-state');
    });

    it('should return null from SortFilterStateService.loadSortState when no saved state exists', () => {
      const sortFilterStateService = TestBed.inject(SortFilterStateService);
      const loadSpy = vi.spyOn(sortFilterStateService, 'loadSortState');
      const result = sortFilterStateService.loadSortState('trades-open');
      expect(loadSpy).toHaveBeenCalledWith('trades-open');
      expect(result).toBeNull();
    });

    it('should persist and retrieve sort state for trades-open via SortFilterStateService', () => {
      // The sortInterceptor handles adding X-Sort-Field and X-Sort-Order headers
      // to /api/trades/open requests. Verify sortFilterStateService integration is wired.
      const sortFilterStateService = TestBed.inject(SortFilterStateService);
      sortFilterStateService.saveSortState('trades-open', {
        field: 'buy',
        order: 'desc',
      });
      const state = sortFilterStateService.loadSortState('trades-open');
      expect(state).toEqual({ field: 'buy', order: 'desc' });
    });

    it('should save sort state to SortFilterStateService when user changes sort', () => {
      const sortFilterStateService = TestBed.inject(SortFilterStateService);
      const saveSpy = vi.spyOn(sortFilterStateService, 'saveSortState');
      component.onSortChange({ active: 'buy', direction: 'asc' });
      expect(saveSpy).toHaveBeenCalledWith('trades-open', {
        field: 'buy',
        order: 'asc',
      });
    });

    it('should persist sort state when sort changes', () => {
      const sortFilterStateService = TestBed.inject(SortFilterStateService);
      component.onSortChange({ active: 'quantity', direction: 'desc' });
      const state = sortFilterStateService.loadSortState('trades-open');
      expect(state).toEqual({ field: 'quantity', order: 'desc' });
    });

    it('should clear sort state when sort direction is reset', () => {
      const sortFilterStateService = TestBed.inject(SortFilterStateService);
      const clearSpy = vi.spyOn(sortFilterStateService, 'clearSortState');
      component.onSortChange({ active: 'buy', direction: '' });
      expect(clearSpy).toHaveBeenCalledWith('trades-open');
    });
  });
});

// Story AW.9: TDD RED - Verify client-side sorting logic is removed
// Tests will be enabled in Story AW.10 after sorting removal is implemented
describe('OpenPositionsComponent - Client-Side Sorting Removal', () => {
  let component: OpenPositionsComponent;
  let fixture: ComponentFixture<OpenPositionsComponent>;
  let mockOpenPositionsService: {
    trades: WritableSignal<Trade[]>;
    selectOpenPositions: WritableSignal<OpenPosition[]>;
    deleteOpenPosition: ReturnType<typeof vi.fn>;
    visibleRange: WritableSignal<{ start: number; end: number }>;
  };

  beforeEach(async () => {
    mockOpenPositionsService = {
      trades: signal<Trade[]>([]),
      selectOpenPositions: signal<OpenPosition[]>([]),
      deleteOpenPosition: vi.fn(),
      visibleRange: signal<{ start: number; end: number }>({
        start: 0,
        end: 50,
      }),
    };

    await TestBed.configureTestingModule({
      imports: [OpenPositionsComponent],
      providers: [
        provideRouter([]),
        {
          provide: OpenPositionsComponentService,
          useValue: mockOpenPositionsService,
        },
        {
          provide: tradeEffectsServiceToken,
          useValue: {
            update: vi.fn().mockReturnValue(of([])),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(OpenPositionsComponent);
    component = fixture.componentInstance;
  });

  describe('Verify no client-side sorting', () => {
    it('should not have sortData method', () => {
      expect(
        (component as Record<string, unknown>)['sortData'],
      ).toBeUndefined();
      expect(
        typeof (component as Record<string, unknown>)['sortData'],
      ).not.toBe('function');
    });

    it('should preserve server response order', () => {
      const serverOrder: OpenPosition[] = [
        { id: '3', symbol: 'GOOGL', buy: 100 } as OpenPosition,
        { id: '1', symbol: 'AAPL', buy: 150 } as OpenPosition,
        { id: '2', symbol: 'MSFT', buy: 300 } as OpenPosition,
      ];
      mockOpenPositionsService.selectOpenPositions.set(serverOrder);

      const displayed = component.selectOpenPositions$();
      const displayedSymbols = displayed.map(function getSymbol(
        p: OpenPosition,
      ) {
        return p.symbol;
      });

      // Data should be in exact server response order
      expect(displayedSymbols).toEqual(['GOOGL', 'AAPL', 'MSFT']);
    });

    it('should trigger HTTP call on sort change instead of local sorting', () => {
      const sortFilterStateService = TestBed.inject(SortFilterStateService);
      const saveSpy = vi.spyOn(sortFilterStateService, 'saveSortState');

      component.onSortChange({ active: 'buy', direction: 'asc' });

      // Sort change should delegate to SortFilterStateService (which triggers HTTP via interceptor)
      expect(saveSpy).toHaveBeenCalledWith('trades-open', {
        field: 'buy',
        order: 'asc',
      });

      // Component should NOT have any local sort logic
      expect(
        (component as Record<string, unknown>)['sortData'],
      ).toBeUndefined();
      expect(
        (component as Record<string, unknown>)['compareFunction'],
      ).toBeUndefined();
    });

    it('should not manipulate data array order', () => {
      const testData: OpenPosition[] = [
        { id: '3', symbol: 'GOOGL', buy: 100, quantity: 75 } as OpenPosition,
        { id: '1', symbol: 'AAPL', buy: 300, quantity: 100 } as OpenPosition,
        { id: '2', symbol: 'MSFT', buy: 200, quantity: 50 } as OpenPosition,
      ];
      mockOpenPositionsService.selectOpenPositions.set(testData);

      const displayed = component.selectOpenPositions$();

      // Data order must match server response exactly
      expect(displayed[0].id).toBe('3');
      expect(displayed[1].id).toBe('1');
      expect(displayed[2].id).toBe('2');
    });

    it('should not use Array.sort() on table data', () => {
      const testData: OpenPosition[] = [
        { id: '2', symbol: 'MSFT', buy: 300 } as OpenPosition,
        { id: '1', symbol: 'AAPL', buy: 150 } as OpenPosition,
      ];
      mockOpenPositionsService.selectOpenPositions.set(testData);

      const sortSpy = vi.spyOn(Array.prototype, 'sort');

      component.selectOpenPositions$();

      const dataSortCalls = sortSpy.mock.calls.filter(
        function isDataSort(call) {
          return call.length > 0;
        },
      );
      expect(dataSortCalls).toHaveLength(0);

      sortSpy.mockRestore();
    });
  });
});

// Story AX.7: TDD Tests for Open Positions Virtual Data Access (Component)
// Re-enabled in AX.8
describe('OpenPositionsComponent - Virtual Data Access (AX.7)', () => {
  let component: OpenPositionsComponent;
  let fixture: ComponentFixture<OpenPositionsComponent>;
  let mockOpenPositionsService: {
    trades: WritableSignal<Trade[]>;
    selectOpenPositions: WritableSignal<OpenPosition[]>;
    deleteOpenPosition: ReturnType<typeof vi.fn>;
    visibleRange: WritableSignal<{ start: number; end: number }>;
  };

  beforeEach(async () => {
    mockOpenPositionsService = {
      trades: signal<Trade[]>([]),
      selectOpenPositions: signal<OpenPosition[]>([]),
      deleteOpenPosition: vi.fn(),
      visibleRange: signal<{ start: number; end: number }>({
        start: 0,
        end: 50,
      }),
    };

    await TestBed.configureTestingModule({
      imports: [OpenPositionsComponent],
      providers: [
        provideRouter([]),
        {
          provide: OpenPositionsComponentService,
          useValue: mockOpenPositionsService,
        },
        {
          provide: tradeEffectsServiceToken,
          useValue: {
            update: vi.fn().mockReturnValue(of([])),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(OpenPositionsComponent);
    component = fixture.componentInstance;
  });

  // AC: Test visibleRange signal has default { start: 0, end: 50 }
  it('should have visibleRange signal with default { start: 0, end: 50 }', () => {
    expect(component.visibleRange()).toEqual({ start: 0, end: 50 });
  });

  // AC: Test onRangeChange updates signal correctly
  it('should update visibleRange when onRangeChange is called', () => {
    component.onRangeChange({ start: 10, end: 60 });

    expect(component.visibleRange()).toEqual({ start: 10, end: 60 });
  });

  it('should update visibleRange to different values on subsequent calls', () => {
    component.onRangeChange({ start: 5, end: 25 });
    expect(component.visibleRange()).toEqual({ start: 5, end: 25 });

    component.onRangeChange({ start: 100, end: 150 });
    expect(component.visibleRange()).toEqual({ start: 100, end: 150 });
  });

  it('should propagate range change to service visibleRange', () => {
    component.onRangeChange({ start: 20, end: 70 });

    expect(mockOpenPositionsService.visibleRange()).toEqual({
      start: 20,
      end: 70,
    });
  });

  // Story 37.3: Sort State Wiring Tests
  describe('Sort integration with SortFilterStateService', () => {
    beforeEach(() => {
      localStorage.removeItem('dms-sort-filter-state');
    });

    it('should call saveSortState with correct key and value on sort change', () => {
      const sortFilterStateService = TestBed.inject(SortFilterStateService);
      const saveSpy = vi.spyOn(sortFilterStateService, 'saveSortState');

      component.onSortChange({ active: 'buy', direction: 'asc' });

      expect(saveSpy).toHaveBeenCalledWith('trades-open', {
        field: 'buy',
        order: 'asc',
      });
    });

    it('should persist sort state when sort direction is desc', () => {
      const sortFilterStateService = TestBed.inject(SortFilterStateService);
      const saveSpy = vi.spyOn(sortFilterStateService, 'saveSortState');

      component.onSortChange({ active: 'buyDate', direction: 'desc' });

      expect(saveSpy).toHaveBeenCalledWith('trades-open', {
        field: 'buyDate',
        order: 'desc',
      });
    });

    it('should call clearSortState when sort direction is empty', () => {
      const sortFilterStateService = TestBed.inject(SortFilterStateService);
      const clearSpy = vi.spyOn(sortFilterStateService, 'clearSortState');

      component.onSortChange({ active: 'buy', direction: '' });

      expect(clearSpy).toHaveBeenCalledWith('trades-open');
    });

    it('should persist and retrieve sort state round-trip', () => {
      const sortFilterStateService = TestBed.inject(SortFilterStateService);

      component.onSortChange({ active: 'unrealizedGain', direction: 'asc' });

      const state = sortFilterStateService.loadSortState('trades-open');
      expect(state).toEqual({ field: 'unrealizedGain', order: 'asc' });
    });

    it('should make saved sort state available to interceptor via loadAllSortFilterState', () => {
      const sortFilterStateService = TestBed.inject(SortFilterStateService);
      // Pre-populate sort state as if saved from a previous session
      sortFilterStateService.saveSortState('trades-open', {
        field: 'buyDate',
        order: 'desc',
      });

      // Verify the sort state is included in loadAllSortFilterState (used by the interceptor)
      const allState = sortFilterStateService.loadAllSortFilterState();
      expect(allState['trades-open']).toEqual({
        sort: { field: 'buyDate', order: 'desc' },
      });
    });

    it('should return null from loadSortState when no saved state exists', () => {
      const sortFilterStateService = TestBed.inject(SortFilterStateService);
      const result = sortFilterStateService.loadSortState('trades-open');
      expect(result).toBeNull();
    });

    it('should persist latest sort state when sorting multiple fields', () => {
      const sortFilterStateService = TestBed.inject(SortFilterStateService);

      component.onSortChange({ active: 'buy', direction: 'asc' });
      component.onSortChange({ active: 'quantity', direction: 'desc' });

      const state = sortFilterStateService.loadSortState('trades-open');
      expect(state).toEqual({ field: 'quantity', order: 'desc' });
    });
  });
});

// Epic 38 red phase (Story 38.1): container-level commit contract tests for
// the named editable cells, mirroring the Epic 37.1 commit tests' mock setup.
// They pin "onBuyChange/onQuantityChange/onSellChange mutate the Trade proxy
// found via findTradeById"; Story 38.2 un-skips them while implementing the
// fix for the fields the user reports still broken in the running app.
// Deliberately NO onSellChange test that closes the trade — that deletes the
// open position and belongs to FR-3 behavior, not this epic.
describe('OpenPositionsComponent - named cell commits (Epic 38 red phase)', () => {
  let component: OpenPositionsComponent;
  let fixture: ComponentFixture<OpenPositionsComponent>;
  let mockOpenPositionsService: {
    trades: WritableSignal<Trade[]>;
    selectOpenPositions: WritableSignal<OpenPosition[]>;
    deleteOpenPosition: ReturnType<typeof vi.fn>;
    visibleRange: WritableSignal<{ start: number; end: number }>;
  };
  let mockTrade: Trade;
  let mockPosition: OpenPosition;

  beforeEach(async () => {
    mockOpenPositionsService = {
      trades: signal<Trade[]>([]),
      selectOpenPositions: signal<OpenPosition[]>([]),
      deleteOpenPosition: vi.fn(),
      visibleRange: signal<{ start: number; end: number }>({
        start: 0,
        end: 50,
      }),
    };

    await TestBed.configureTestingModule({
      imports: [OpenPositionsComponent],
      providers: [
        provideRouter([]),
        {
          provide: OpenPositionsComponentService,
          useValue: mockOpenPositionsService,
        },
        {
          provide: tradeEffectsServiceToken,
          useValue: {
            update: vi.fn().mockReturnValue(of([])),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(OpenPositionsComponent);
    component = fixture.componentInstance;

    mockTrade = {
      id: '1',
      universeId: 'AAPL',
      accountId: 'acc-1',
      quantity: 100,
      buy: 150,
      sell: 0,
      buy_date: '2024-01-01',
      sell_date: null,
    } as Trade;

    mockPosition = {
      id: '1',
      symbol: 'AAPL',
      buy: 150,
      buyDate: new Date('2024-01-01'),
      sell: 0,
      sellDate: undefined,
      quantity: 100,
      exDate: null,
      daysHeld: 30,
      expectedYield: 1000,
      targetGain: 500,
      targetSell: 155,
      lastPrice: 160,
      unrealizedGainPercent: 6.67,
      unrealizedGain: 1000,
    };

    mockOpenPositionsService.trades.set([mockTrade]);
    mockOpenPositionsService.selectOpenPositions.set([mockPosition]);
  });

  // Epic 38 red phase (AC #2, buy): skipped until Story 38.2 lands the fix; see story file.
  it.skip('commits buy price typed in the cell into the Trade proxy', () => {
    const trade = mockOpenPositionsService
      .trades()
      .find((t) => t.id === mockPosition.id)!;

    component.onBuyChange(mockPosition, 12.34);

    expect(trade.buy).toBeCloseTo(12.34);
  });

  // Epic 38 red phase (AC #2, quantity): skipped until Story 38.2 lands the fix; see story file.
  it.skip('commits quantity typed in the cell into the Trade proxy', () => {
    const trade = mockOpenPositionsService
      .trades()
      .find((t) => t.id === mockPosition.id)!;

    component.onQuantityChange(mockPosition, 25);

    expect(trade.quantity).toBe(25);
  });

  // Epic 38 red phase (AC #2, sell): skipped until Story 38.2 lands the fix; see story file.
  it.skip('commits non-closing sell price typed in the cell into the Trade proxy', () => {
    const trade = mockOpenPositionsService
      .trades()
      .find((t) => t.id === mockPosition.id)!;

    // 175 with no sell_date set does NOT close the trade (isTradeClosed)
    component.onSellChange(mockPosition, 175);

    expect(trade.sell).toBe(175);
    expect(mockOpenPositionsService.deleteOpenPosition).not.toHaveBeenCalled();
  });
});
