// Epic 37.1 red phase: `it.skip` container-level commit tests for the named
// inline cells. Tests pin existing behavior; they are unskipped (and expected
// to pass) in Story 37.2.
// Explicit vitest imports are required here: with globals-only access, this
// project's vitest/analogjs setup silently drops `it.skip` tasks during
// collection. Named imports make skipped tests collect and report.
/* eslint-disable vitest/no-disabled-tests -- Story 38.1 red-phase it.skip tests pin the named-cell commit contract until Story 38.2 lands the fix; each skip carries its own explanatory comment per sonarjs/no-skipped-tests */
/* eslint-disable sonarjs/no-identical-functions -- Story 38.1 Epic 38 block intentionally duplicates the Epic 37.1 container mock setup because that block must not be modified; Story 38.2 deletes the Epic 38 copies once the fix lands */

import { signal, Signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Sort } from '@angular/material/sort';
import { provideSmartNgRX } from '@smarttools/smart-signals';
import { of, throwError } from 'rxjs';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { GlobalLoadingService } from '../../shared/services/global-loading.service';
import { NotificationService } from '../../shared/services/notification.service';
import { SortFilterStateService } from '../../shared/services/sort-filter-state.service';
import { UniverseSyncService } from '../../shared/services/universe-sync.service';
import { UpdateUniverseFieldsService } from '../../shared/services/update-universe-fields.service';
import { Universe } from '../../store/universe/universe.interface';
import { ScreenerService } from '../global-screener/services/screener.service';
import { GlobalUniverseComponent } from './global-universe.component';
import { UniverseService } from './services/universe.service';

// Mock SmartNgRX selectors
vi.mock('../../store/universe/selectors/select-universes.function', () => ({
  selectUniverses: vi.fn().mockReturnValue([]),
}));

vi.mock('../../store/accounts/selectors/select-accounts.function', () => ({
  selectAccounts: vi.fn().mockReturnValue([]),
}));

vi.mock('../../store/risk-group/selectors/select-risk-group.function', () => ({
  selectRiskGroup: vi.fn().mockReturnValue([
    { id: 'rg1', name: 'Equities' },
    { id: 'rg2', name: 'Income' },
    { id: 'rg3', name: 'Tax Free Income' },
  ]),
}));

vi.mock('../../store/top/selectors/select-top-entities.function', () => ({
  selectTopEntities: vi.fn().mockReturnValue({ entities: {}, ids: [] }),
}));

vi.mock(
  '../../store/risk-group/selectors/select-risk-group-entities.function',
  () => ({
    selectRiskGroupEntities: vi.fn().mockReturnValue({ entities: {}, ids: [] }),
  }),
);

vi.mock(
  '../../store/risk-group/selectors/select-risk-group-entity.function',
  () => ({
    selectRiskGroupEntity: vi.fn().mockReturnValue({ id: '', name: '' }),
  }),
);

vi.mock('../../store/screen/selectors/select-screen.function', () => ({
  selectScreen: vi.fn().mockReturnValue([]),
}));

describe('GlobalUniverseComponent', () => {
  let component: GlobalUniverseComponent;
  let fixture: ComponentFixture<GlobalUniverseComponent>;
  let mockSyncService: {
    syncFromScreener: ReturnType<typeof vi.fn>;
    isSyncing: ReturnType<typeof vi.fn>;
  };
  let mockNotification: {
    success: ReturnType<typeof vi.fn>;
    warn: ReturnType<typeof vi.fn>;
    error: ReturnType<typeof vi.fn>;
    info: ReturnType<typeof vi.fn>;
    showPersistent: ReturnType<typeof vi.fn>;
  };
  let mockUniverseService: {
    universes: ReturnType<typeof signal<Universe[]>>;
  };

  beforeEach(async () => {
    mockSyncService = {
      syncFromScreener: vi.fn().mockReturnValue(
        of({
          inserted: 5,
          updated: 10,
          markedExpired: 2,
        }),
      ),
      isSyncing: vi.fn().mockReturnValue(false),
    };
    mockNotification = {
      success: vi.fn(),
      warn: vi.fn(),
      error: vi.fn(),
      info: vi.fn(),
      showPersistent: vi.fn(),
    };
    mockUniverseService = {
      universes: signal<Universe[]>([]),
    };

    await TestBed.configureTestingModule({
      imports: [GlobalUniverseComponent],
      providers: [
        provideSmartNgRX(),
        { provide: UniverseSyncService, useValue: mockSyncService },
        { provide: NotificationService, useValue: mockNotification },
        { provide: UniverseService, useValue: mockUniverseService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(GlobalUniverseComponent);
    component = fixture.componentInstance;
  });

  describe('initialization', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should define columns including actions', () => {
      expect(component.columns.length).toBeGreaterThan(0);
      expect(
        component.columns.find(function findActions(c) {
          return c.field === 'actions';
        }),
      ).toBeTruthy();
    });

    it('should have symbol column', () => {
      const symbolCol = component.columns.find(function findSymbol(c) {
        return c.field === 'symbol';
      });
      expect(symbolCol).toBeDefined();
      expect(symbolCol?.header).toBe('Symbol');
    });

    it('should have risk group column', () => {
      const col = component.columns.find(function findRiskGroup(c) {
        return c.field === 'risk_group';
      });
      expect(col).toBeDefined();
    });

    it('should have distribution column as editable', () => {
      const col = component.columns.find(function findDistribution(c) {
        return c.field === 'distribution';
      });
      expect(col).toBeDefined();
      expect(col?.editable).toBe(true);
    });

    it('should have distributions_per_year column as editable', () => {
      const col = component.columns.find(function findDistPerYear(c) {
        return c.field === 'distributions_per_year';
      });
      expect(col).toBeDefined();
      expect(col?.editable).toBe(true);
    });

    it('should have ex_date column as editable date', () => {
      const col = component.columns.find(function findExDate(c) {
        return c.field === 'ex_date';
      });
      expect(col).toBeDefined();
      expect(col?.editable).toBe(true);
      expect(col?.type).toBe('date');
    });

    it('should have svol column', () => {
      const col = component.columns.find(function findSvol(c) {
        return c.field === 'svol';
      });
      expect(col).toBeDefined();
      expect(col?.header).toBe('SVol');
      expect(col?.tooltip).toBe('Short-Term Volatility');
    });

    it('should have svol column immediately after vol column', () => {
      const volIndex = component.columns.findIndex(function findVol(c) {
        return c.field === 'vol';
      });
      const svolIndex = component.columns.findIndex(function findSvol(c) {
        return c.field === 'svol';
      });
      expect(volIndex).toBeGreaterThanOrEqual(0);
      expect(svolIndex).toBe(volIndex + 1);
    });
  });

  describe('syncUniverse', () => {
    it('should call sync service on syncUniverse', () => {
      component.syncUniverse();
      expect(mockSyncService.syncFromScreener).toHaveBeenCalled();
    });

    it.each([
      ['inserted count', '5 inserted'],
      ['update count', '10 updated'],
      ['expired count', '2 expired'],
    ])('should include %s in success message', (label, fragment) => {
      component.syncUniverse();
      expect(mockNotification.showPersistent).toHaveBeenCalledWith(
        expect.stringContaining(fragment),
        'success',
      );
    });

    it('should show error notification on sync failure', () => {
      mockSyncService.syncFromScreener.mockReturnValue(
        throwError(function createError() {
          return new Error('Sync failed');
        }),
      );
      component.syncUniverse();
      expect(mockNotification.showPersistent).toHaveBeenCalledWith(
        expect.stringContaining('Failed'),
        'error',
      );
    });
  });

  describe('showAddSymbolDialog', () => {
    it('should open the AddSymbolDialogComponent', () => {
      const mockDialogRef = {
        afterClosed: vi.fn().mockReturnValue(of(null)),
      } as unknown as MatDialogRef<unknown, unknown>;
      const dialogSpy = vi
        .spyOn(TestBed.inject(MatDialog), 'open')
        .mockReturnValue(mockDialogRef);

      component.showAddSymbolDialog();

      expect(dialogSpy).toHaveBeenCalledWith(
        expect.anything(),
        expect.objectContaining({
          width: '400px',
        }),
      );
    });
  });

  describe('shouldShowDeleteButton', () => {
    it('should return true when All Accounts filter is active and row is deletable', () => {
      // selectedAccountId$ defaults to 'all' (from restoreUniverseFilters default)
      const row = {
        id: '1',
        symbol: 'AAPL',
        deletable: true,
      } as Universe;
      expect(component.shouldShowDeleteButton(row)).toBe(true);
    });

    it('should return false when row is not deletable', () => {
      const row = {
        id: '1',
        symbol: 'AAPL',
        deletable: false,
      } as Universe;
      expect(component.shouldShowDeleteButton(row)).toBe(false);
    });

    it('should return false when All Accounts filter is active and symbol has divDeposits (server sets deletable: false)', () => {
      // Server marks deletable: false when divDeposits rows exist (no trades)
      const row = {
        id: '3',
        symbol: 'MSTY',
        deletable: false,
      } as Universe;
      expect(component.shouldShowDeleteButton(row)).toBe(false);
    });

    it('should return false when a specific account is selected', () => {
      component.selectedAccountId$.set('account-123');
      const row = {
        id: '1',
        symbol: 'CEF',
        deletable: true,
      } as Universe;
      expect(component.shouldShowDeleteButton(row)).toBe(false);
    });
  });

  describe('deleteUniverse', () => {
    function makeSmartArray(
      id: string,
      mockDelete: ReturnType<typeof vi.fn>,
    ): Universe[] {
      const rowProxy = {
        id,
        symbol: 'AAPL',
        delete: mockDelete,
      } as unknown as Universe;
      const arr = [rowProxy] as Universe[];
      // Simulate SmartNgRX ArrayProxy with getIdAtIndex
      Object.assign(arr, {
        getIdAtIndex: function getIdAtIndex(i: number) {
          return i === 0 ? id : undefined;
        },
      });
      return arr;
    }

    it('should call delete on the RowProxyDelete', () => {
      const mockDelete = vi.fn();
      mockUniverseService.universes.set(makeSmartArray('1', mockDelete));
      const row = { id: '1', symbol: 'AAPL' } as unknown as Universe;
      component.deleteUniverse(row);
      expect(mockDelete).toHaveBeenCalled();
    });

    it('should NOT show a success notification when deleting', () => {
      const mockDelete = vi.fn();
      mockUniverseService.universes.set(makeSmartArray('1', mockDelete));
      const row = { id: '1', symbol: 'AAPL' } as unknown as Universe;
      component.deleteUniverse(row);
      expect(mockNotification.success).not.toHaveBeenCalled();
    });
  });

  describe('cell editing', () => {
    it('should emit cell edit event with correct data', () => {
      const row = {
        id: '1',
        symbol: 'AAPL',
        distribution: 2.5,
      } as Universe;
      const spy = vi.spyOn(component.cellEdit, 'emit');
      component.onCellEdit(row, 'distribution', 3.0);
      expect(spy).toHaveBeenCalledWith({
        row,
        field: 'distribution',
        value: 3.0,
      });
    });
  });

  describe('filtering', () => {
    it('should have riskGroupOptions defined', () => {
      expect(component.riskGroupOptions$().length).toBeGreaterThan(0);
    });

    it('should have expiredOptions defined', () => {
      expect(component.expiredOptions).toHaveLength(2);
    });

    it('should update symbolFilter signal', () => {
      component.onSymbolFilterChange('AAPL');
      expect(component.symbolFilter$()).toBe('AAPL');
    });

    it('should update riskGroupFilter signal', () => {
      component.onRiskGroupFilterChange('Equities');
      expect(component.riskGroupFilter$()).toBe('Equities');
    });

    it('should update expiredFilter signal', () => {
      component.onExpiredFilterChange(true);
      expect(component.expiredFilter$()).toBe(true);
    });

    it('should update minYieldFilter signal', () => {
      component.onMinYieldFilterChange(5);
      expect(component.minYieldFilter$()).toBe(5);
    });

    it('should update account filter signal', () => {
      component.onAccountChange('account-1');
      expect(component.selectedAccountId$()).toBe('account-1');
    });
  });

  describe('sorting', () => {
    it('should handle sort change event', () => {
      const sort: Sort = { active: 'risk_group_id', direction: 'desc' };
      // Sorting is now handled automatically by BaseTableComponent
      // onSortChange is just a placeholder method
      expect(() => component.onSortChange(sort)).not.toThrow();
    });
  });

  describe('calculateYield', () => {
    it('should calculate yield correctly', () => {
      const row = {
        distribution: 0.5,
        distributions_per_year: 4,
        last_price: 100,
      } as Universe;
      const result = component.calculateYield(row);
      expect(result).toBe(2); // (0.5 * 4 * 100) / 100 = 2%
    });

    it('should return 0 when last_price is 0', () => {
      const row = {
        distribution: 0.5,
        distributions_per_year: 4,
        last_price: 0,
      } as Universe;
      const result = component.calculateYield(row);
      expect(result).toBe(0);
    });

    it('should return 0 when last_price is null', () => {
      const row = {
        distribution: 0.5,
        distributions_per_year: 4,
        last_price: null,
      } as unknown as Universe;
      const result = component.calculateYield(row);
      expect(result).toBe(0);
    });
  });
});

// TDD: Tests for Refresh Button Integration
// These tests are now enabled (TDD green phase)
describe('GlobalUniverseComponent - Refresh Button', () => {
  let component: GlobalUniverseComponent;
  let fixture: ComponentFixture<GlobalUniverseComponent>;
  let screenerService: ScreenerService;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [GlobalUniverseComponent],
      providers: [
        provideSmartNgRX(),
        {
          provide: ScreenerService,
          useValue: {
            refresh: vi.fn().mockReturnValue(of({})),
            error: signal(null),
          },
        },
        {
          provide: UniverseSyncService,
          useValue: {
            syncFromScreener: vi.fn().mockReturnValue(of({})),
            isSyncing: vi.fn().mockReturnValue(false),
          },
        },
        {
          provide: NotificationService,
          useValue: {
            success: vi.fn(),
            error: vi.fn(),
            showPersistent: vi.fn(),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(GlobalUniverseComponent);
    component = fixture.componentInstance;
    screenerService = TestBed.inject(ScreenerService);
    fixture.detectChanges();
  });

  it('should call screenerService.refresh() on button click', () => {
    component.onRefresh();
    expect(screenerService.refresh).toHaveBeenCalled();
  });

  it('should call screener service refresh and show success notification', async () => {
    const refreshSpy = vi
      .spyOn(screenerService, 'refresh')
      .mockReturnValue(of({ success: true }));
    const notificationService = TestBed.inject(NotificationService);
    const notificationSpy = vi.spyOn(notificationService, 'success');

    component.onRefresh();

    await vi.waitFor(() => {
      expect(refreshSpy).toHaveBeenCalled();
      expect(notificationSpy).toHaveBeenCalledWith(
        'Universe data refreshed successfully',
      );
    });
  });

  it('should handle refresh errors gracefully', () => {
    (screenerService.error as unknown as { set(msg: string): void }).set(
      'Failed to refresh',
    );
    fixture.detectChanges();

    const errorEl = fixture.nativeElement.querySelector(
      '[data-testid="error-message"]',
    );
    expect(errorEl).toBeTruthy();
  });

  it('should display error message when refresh fails', () => {
    const errorMessage = 'Network error occurred';
    (screenerService.error as unknown as { set(msg: string): void }).set(
      errorMessage,
    );
    fixture.detectChanges();

    const errorEl = fixture.nativeElement.querySelector(
      '[data-testid="error-message"]',
    );
    expect(errorEl.textContent).toContain(errorMessage);
  });
});

// STORY AK.1: TDD - Universe Update Button Integration Tests
// STORY AK.2: Tests enabled - implementation complete
describe('GlobalUniverseComponent - Universe Update Button Integration (TDD - Story AK.1)', () => {
  let fixture: ComponentFixture<GlobalUniverseComponent>;
  let mockSyncService: {
    syncFromScreener: ReturnType<typeof vi.fn>;
    isSyncing: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    mockSyncService = {
      syncFromScreener: vi.fn().mockReturnValue(
        of({
          inserted: 5,
          updated: 10,
          markedExpired: 2,
        }),
      ),
      isSyncing: vi.fn().mockReturnValue(false),
    };

    await TestBed.configureTestingModule({
      imports: [GlobalUniverseComponent],
      providers: [
        provideSmartNgRX(),
        { provide: UniverseSyncService, useValue: mockSyncService },
        {
          provide: NotificationService,
          useValue: {
            success: vi.fn(),
            warn: vi.fn(),
            error: vi.fn(),
            info: vi.fn(),
            showPersistent: vi.fn(),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(GlobalUniverseComponent);
  });

  it('should call UniverseSyncService.syncFromScreener when update button is clicked', () => {
    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector(
      '[data-testid="update-universe-button"]',
    );
    button.click();
    fixture.detectChanges();

    expect(mockSyncService.syncFromScreener).toHaveBeenCalled();
  });

  it('should disable button during sync operation', () => {
    mockSyncService.isSyncing.mockReturnValue(true);
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector(
      '[data-testid="update-universe-button"]',
    );
    expect(button.disabled).toBe(true);
  });

  it('should enable button when not loading', () => {
    mockSyncService.isSyncing.mockReturnValue(false);
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector(
      '[data-testid="update-universe-button"]',
    );
    expect(button.disabled).toBe(false);
  });

  it('should show loading state during sync', () => {
    mockSyncService.isSyncing.mockReturnValue(true);
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector(
      '[data-testid="update-universe-button"]',
    );
    const spinner = button.querySelector('mat-spinner');
    expect(spinner).toBeTruthy();
  });

  it('should show sync icon when not loading', () => {
    mockSyncService.isSyncing.mockReturnValue(false);
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector(
      '[data-testid="update-universe-button"]',
    );
    const icon = button.querySelector('mat-icon');
    expect(icon).toBeTruthy();
    expect(icon.textContent).toContain('sync');
  });

  it('should handle sync service errors gracefully', () => {
    mockSyncService.syncFromScreener.mockReturnValue(
      throwError(function createError() {
        return new Error('Sync failed');
      }),
    );

    fixture.detectChanges();
    const button = fixture.nativeElement.querySelector(
      '[data-testid="update-universe-button"]',
    );
    button.click();
    fixture.detectChanges();

    // Should not throw, error handling is in place
    expect(mockSyncService.syncFromScreener).toHaveBeenCalled();
  });

  it('should not trigger sync if already loading', () => {
    mockSyncService.isSyncing.mockReturnValue(true);
    mockSyncService.syncFromScreener.mockClear();
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector(
      '[data-testid="update-universe-button"]',
    );

    // Button is disabled, but try to trigger click
    if (!button.disabled) {
      button.click();
    }
    fixture.detectChanges();

    // Should not be called when disabled
    expect(mockSyncService.syncFromScreener).not.toHaveBeenCalled();
  });
});

// DISABLE TESTS FOR CI
describe('GlobalUniverseComponent - Loading and Error Handling', () => {
  let component: GlobalUniverseComponent;
  let fixture: ComponentFixture<GlobalUniverseComponent>;
  let screenerService: ScreenerService;
  let notificationService: NotificationService;

  beforeEach(async () => {
    const errorSignal = signal<string | null>(null);
    const refreshMock = vi.fn(() => {
      // Simulate ScreenerService behavior: clear error on refresh
      (errorSignal as unknown as { set(msg: string): void }).set(null);
      return of({});
    });

    await TestBed.configureTestingModule({
      imports: [GlobalUniverseComponent],
      providers: [
        provideSmartNgRX(),
        {
          provide: ScreenerService,
          useValue: {
            refresh: refreshMock,
            error: errorSignal,
          },
        },
        {
          provide: UniverseSyncService,
          useValue: {
            syncFromScreener: vi.fn().mockReturnValue(of({})),
            isSyncing: vi.fn().mockReturnValue(false),
          },
        },
        {
          provide: NotificationService,
          useValue: {
            success: vi.fn(),
            error: vi.fn(),
            showPersistent: vi.fn(),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(GlobalUniverseComponent);
    component = fixture.componentInstance;
    screenerService = TestBed.inject(ScreenerService);
    notificationService = TestBed.inject(NotificationService);
    fixture.detectChanges();
  });

  it('should display error message when error occurs', () => {
    (screenerService.error as unknown as { set(msg: string): void }).set(
      'Network error',
    );
    fixture.detectChanges();

    const errorEl = fixture.nativeElement.querySelector(
      '[data-testid="error-message"]',
    );
    expect(errorEl.textContent).toContain('Network error');
  });

  it('should show success notification on successful refresh', () => {
    const notificationSpy = vi.spyOn(notificationService, 'success');

    component.onRefresh();

    expect(notificationSpy).toHaveBeenCalledWith(
      'Universe data refreshed successfully',
    );
  });

  it('should enable retry on error', () => {
    (screenerService.error as unknown as { set(msg: string): void }).set(
      'Failed',
    );
    fixture.detectChanges();

    const retryButton = fixture.nativeElement.querySelector(
      '[data-testid="retry-button"]',
    );
    expect(retryButton).toBeTruthy();
  });

  it('should clear error when retrying', () => {
    (screenerService.error as unknown as { set(msg: string): void }).set(
      'Error',
    );
    component.onRefresh();

    expect(screenerService.error()).toBeNull();
  });
});

// STORY AK.3: TDD - Universe Sync Notifications Tests
// These tests are now ENABLED (GREEN phase) - Story AK.4
describe('GlobalUniverseComponent - Universe Sync Notifications (TDD - Story AK.3)', () => {
  let fixture: ComponentFixture<GlobalUniverseComponent>;
  let mockSyncService: {
    syncFromScreener: ReturnType<typeof vi.fn>;
    isSyncing: ReturnType<typeof vi.fn>;
  };
  let mockNotification: {
    showPersistent: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    mockSyncService = {
      syncFromScreener: vi.fn().mockReturnValue(
        of({
          inserted: 5,
          updated: 10,
          markedExpired: 2,
        }),
      ),
      isSyncing: vi.fn().mockReturnValue(false),
    };

    mockNotification = {
      showPersistent: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [GlobalUniverseComponent],
      providers: [
        provideSmartNgRX(),
        { provide: UniverseSyncService, useValue: mockSyncService },
        { provide: NotificationService, useValue: mockNotification },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(GlobalUniverseComponent);
    fixture.detectChanges();
  });

  it('should show success notification when sync completes', () => {
    mockSyncService.syncFromScreener.mockReturnValue(
      of({
        inserted: 5,
        updated: 10,
        markedExpired: 2,
      }),
    );

    const button = fixture.nativeElement.querySelector(
      '[data-testid="update-universe-button"]',
    );
    button.click();
    fixture.detectChanges();

    expect(mockNotification.showPersistent).toHaveBeenCalledWith(
      expect.stringContaining('Universe updated'),
      'success',
    );
  });

  it('should show error notification when sync fails', () => {
    const errorMessage = 'Sync failed: Server error';
    mockSyncService.syncFromScreener.mockReturnValue(
      throwError(function createError() {
        return new Error(errorMessage);
      }),
    );

    const button = fixture.nativeElement.querySelector(
      '[data-testid="update-universe-button"]',
    );
    button.click();
    fixture.detectChanges();

    expect(mockNotification.showPersistent).toHaveBeenCalledWith(
      expect.stringContaining('failed'),
      'error',
    );
  });

  it('should display count of inserted symbols in success message', () => {
    mockSyncService.syncFromScreener.mockReturnValue(
      of({
        inserted: 15,
        updated: 5,
        markedExpired: 1,
      }),
    );

    const button = fixture.nativeElement.querySelector(
      '[data-testid="update-universe-button"]',
    );
    button.click();
    fixture.detectChanges();

    expect(mockNotification.showPersistent).toHaveBeenCalledWith(
      expect.stringMatching(/15.*inserted/i),
      'success',
    );
  });

  it('should display count of updated symbols in success message', () => {
    mockSyncService.syncFromScreener.mockReturnValue(
      of({
        inserted: 3,
        updated: 25,
        markedExpired: 0,
      }),
    );

    const button = fixture.nativeElement.querySelector(
      '[data-testid="update-universe-button"]',
    );
    button.click();
    fixture.detectChanges();

    expect(mockNotification.showPersistent).toHaveBeenCalledWith(
      expect.stringMatching(/25.*updated/i),
      'success',
    );
  });

  it('should display count of expired symbols in success message', () => {
    mockSyncService.syncFromScreener.mockReturnValue(
      of({
        inserted: 2,
        updated: 8,
        markedExpired: 12,
      }),
    );

    const button = fixture.nativeElement.querySelector(
      '[data-testid="update-universe-button"]',
    );
    button.click();
    fixture.detectChanges();

    expect(mockNotification.showPersistent).toHaveBeenCalledWith(
      expect.stringMatching(/12.*expired/i),
      'success',
    );
  });

  it('should not show notification if sync is cancelled (already loading)', () => {
    mockSyncService.isSyncing.mockReturnValue(true);
    fixture.detectChanges();

    const button = fixture.nativeElement.querySelector(
      '[data-testid="update-universe-button"]',
    );

    // Button should be disabled, but try to trigger handler directly if possible
    if (!button.disabled) {
      button.click();
    }
    fixture.detectChanges();

    expect(mockNotification.showPersistent).not.toHaveBeenCalled();
  });

  it('should include error message in error notification', () => {
    const errorDetails = 'Network timeout occurred';
    mockSyncService.syncFromScreener.mockReturnValue(
      throwError(function createError() {
        return { message: errorDetails };
      }),
    );

    const button = fixture.nativeElement.querySelector(
      '[data-testid="update-universe-button"]',
    );
    button.click();
    fixture.detectChanges();

    expect(mockNotification.showPersistent).toHaveBeenCalledWith(
      expect.stringContaining(errorDetails),
      'error',
    );
  });

  it('should show generic error message when error has no message', () => {
    mockSyncService.syncFromScreener.mockReturnValue(
      throwError(function createError() {
        return {};
      }),
    );

    const button = fixture.nativeElement.querySelector(
      '[data-testid="update-universe-button"]',
    );
    button.click();
    fixture.detectChanges();

    expect(mockNotification.showPersistent).toHaveBeenCalledWith(
      expect.stringMatching(/failed|error/i),
      'error',
    );
  });

  it('should show success notification even when all counts are zero', () => {
    mockSyncService.syncFromScreener.mockReturnValue(
      of({
        inserted: 0,
        updated: 0,
        markedExpired: 0,
      }),
    );

    const button = fixture.nativeElement.querySelector(
      '[data-testid="update-universe-button"]',
    );
    button.click();
    fixture.detectChanges();

    expect(mockNotification.showPersistent).toHaveBeenCalledWith(
      expect.anything(),
      'success',
    );
  });
});

// TDD: Tests for Update Fields Button Integration (Story AL.3)
// These tests are now ENABLED (GREEN phase) - Story AL.4
describe('GlobalUniverseComponent - Update Fields Button Integration (TDD - Story AL.3)', () => {
  let component: GlobalUniverseComponent;
  let fixture: ComponentFixture<GlobalUniverseComponent>;
  let mockUpdateFieldsService: {
    updateFields: ReturnType<typeof vi.fn>;
    isUpdating: ReturnType<typeof vi.fn>;
  };
  let mockGlobalLoading: {
    show: ReturnType<typeof vi.fn>;
    hide: ReturnType<typeof vi.fn>;
    isLoading: Signal<boolean>;
  };
  let mockNotification: {
    showPersistent: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    mockUpdateFieldsService = {
      updateFields: vi.fn().mockReturnValue(
        of({
          updated: 10,
          correlationId: 'test-correlation-id',
          logFilePath: '/logs/test.log',
        }),
      ),
      isUpdating: vi.fn().mockReturnValue(false),
    };

    mockGlobalLoading = {
      show: vi.fn(),
      hide: vi.fn(),
      isLoading: signal(false),
    };

    mockNotification = {
      showPersistent: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [GlobalUniverseComponent],
      providers: [
        provideSmartNgRX(),
        {
          provide: UpdateUniverseFieldsService,
          useValue: mockUpdateFieldsService,
        },
        { provide: GlobalLoadingService, useValue: mockGlobalLoading },
        { provide: NotificationService, useValue: mockNotification },
        {
          provide: UniverseSyncService,
          useValue: {
            syncFromScreener: vi.fn().mockReturnValue(of({})),
            isSyncing: vi.fn().mockReturnValue(false),
          },
        },
        {
          provide: ScreenerService,
          useValue: {
            refresh: vi.fn().mockReturnValue(of({})),
            error: signal(null),
          },
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(GlobalUniverseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should show global loading overlay when update starts', () => {
    component.updateFields();

    expect(mockGlobalLoading.show).toHaveBeenCalledWith(
      'Updating universe fields...',
    );
  });

  it('should call updateFields service method', () => {
    component.updateFields();

    expect(mockUpdateFieldsService.updateFields).toHaveBeenCalled();
  });

  it('should hide loading overlay on success', () => {
    component.updateFields();

    expect(mockGlobalLoading.hide).toHaveBeenCalled();
  });

  it('should show success notification with count', () => {
    component.updateFields();

    expect(mockNotification.showPersistent).toHaveBeenCalledWith(
      expect.stringContaining('10 entries updated'),
      'success',
    );
  });

  it('should hide loading overlay on error', () => {
    mockUpdateFieldsService.updateFields.mockReturnValue(
      throwError(function createError() {
        return new Error('Update failed');
      }),
    );

    component.updateFields();

    expect(mockGlobalLoading.hide).toHaveBeenCalled();
  });

  it('should show error notification on failure', () => {
    mockUpdateFieldsService.updateFields.mockReturnValue(
      throwError(function createError() {
        return new Error('Update failed');
      }),
    );

    component.updateFields();

    expect(mockNotification.showPersistent).toHaveBeenCalledWith(
      expect.stringContaining('Failed to update'),
      'error',
    );
  });

  it('should include error message in error notification', () => {
    const errorMessage = 'Network timeout occurred';
    mockUpdateFieldsService.updateFields.mockReturnValue(
      throwError(function createError() {
        return { message: errorMessage };
      }),
    );

    component.updateFields();

    expect(mockNotification.showPersistent).toHaveBeenCalledWith(
      expect.stringContaining(errorMessage),
      'error',
    );
  });
});

// TDD GREEN Phase - Story AN.2: SmartNgRX Integration Tests
describe('GlobalUniverseComponent - SmartNgRX Integration', () => {
  let component: GlobalUniverseComponent;
  let fixture: ComponentFixture<GlobalUniverseComponent>;
  let selectUniversesMock: ReturnType<typeof vi.fn>;
  let mockSyncService: {
    syncFromScreener: ReturnType<typeof vi.fn>;
    isSyncing: ReturnType<typeof vi.fn>;
  };
  let mockNotification: {
    success: ReturnType<typeof vi.fn>;
    warn: ReturnType<typeof vi.fn>;
    error: ReturnType<typeof vi.fn>;
    info: ReturnType<typeof vi.fn>;
    showPersistent: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    localStorage.clear();
    // Get reference to the mocked selector
    const { selectUniverses } =
      await import('../../store/universe/selectors/select-universes.function');

    selectUniversesMock =
      selectUniverses as unknown as typeof selectUniversesMock;

    mockSyncService = {
      syncFromScreener: vi.fn().mockReturnValue(
        of({
          inserted: 5,
          updated: 10,
          markedExpired: 2,
        }),
      ),
      isSyncing: vi.fn().mockReturnValue(false),
    };
    mockNotification = {
      success: vi.fn(),
      warn: vi.fn(),
      error: vi.fn(),
      info: vi.fn(),
      showPersistent: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [GlobalUniverseComponent],
      providers: [
        provideSmartNgRX(),
        { provide: UniverseSyncService, useValue: mockSyncService },
        { provide: NotificationService, useValue: mockNotification },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(GlobalUniverseComponent);
    component = fixture.componentInstance;
  });

  describe('data loading', () => {
    it('should initialize universe data load on component init', () => {
      // SmartNgRX loads data automatically via effect service
      // Component should be initialized and ready
      expect(component).toBeTruthy();
      expect(component.filteredData$).toBeDefined();
    });

    it('should select universe entries from SmartNgRX store', () => {
      // Mock some universe data
      const mockUniverses: Universe[] = [
        {
          id: '1',
          symbol: 'AAPL',
          name: 'Apple Inc.',
          distribution: 0.24,
          distributions_per_year: 4,
          last_price: 150.0,
          most_recent_sell_date: '',
          most_recent_sell_price: 0,
          ex_date: '2024-02-15',
          risk_group_id: 'rg1',
          expired: false,
          is_closed_end_fund: false,
          position: 100,
          avg_purchase_yield_percent: 0,
          volatilityLong: null,
          volatilityShort: null,
          deletable: false,
        },
      ];
      selectUniversesMock.mockReturnValue(mockUniverses);

      // Trigger change detection
      fixture.detectChanges();

      // Component should use the selector to get data
      const data = component.filteredData$();
      expect(data.length).toBeGreaterThan(0);
      expect(data[0].symbol).toBe('AAPL');
    });

    it('should pass universe entries to table component', () => {
      // Mock universe data
      const mockUniverses: Universe[] = [
        {
          id: '1',
          symbol: 'MSFT',
          name: 'Microsoft',
          distribution: 0.68,
          distributions_per_year: 4,
          last_price: 380.0,
          most_recent_sell_date: '',
          most_recent_sell_price: 0,
          ex_date: '2024-03-15',
          risk_group_id: 'rg1',
          expired: false,
          is_closed_end_fund: false,
          position: 50,
          avg_purchase_yield_percent: 0,
          volatilityLong: null,
          volatilityShort: null,
          deletable: false,
        },
      ];
      selectUniversesMock.mockReturnValue(mockUniverses);

      fixture.detectChanges();

      // filteredData$ should contain entries from store
      const filteredData = component.filteredData$();
      expect(filteredData).toHaveLength(1);
      expect(filteredData[0].symbol).toBe('MSFT');
    });

    it('should display universe entries in correct sort order', () => {
      // Mock multiple universe entries
      const mockUniverses: Universe[] = [
        {
          id: '2',
          symbol: 'MSFT',
          name: 'Microsoft',
          distribution: 0.68,
          distributions_per_year: 4,
          last_price: 380.0,
          most_recent_sell_date: '',
          most_recent_sell_price: 0,
          ex_date: '2024-03-15',
          risk_group_id: 'rg1',
          expired: false,
          is_closed_end_fund: false,
          position: 50,
          avg_purchase_yield_percent: 0,
          volatilityLong: null,
          volatilityShort: null,
          deletable: false,
        },
        {
          id: '1',
          symbol: 'AAPL',
          name: 'Apple Inc.',
          distribution: 0.24,
          distributions_per_year: 4,
          last_price: 150.0,
          most_recent_sell_date: '',
          most_recent_sell_price: 0,
          ex_date: '2024-02-15',
          risk_group_id: 'rg1',
          expired: false,
          is_closed_end_fund: false,
          position: 100,
          avg_purchase_yield_percent: 0,
          volatilityLong: null,
          volatilityShort: null,
          deletable: false,
        },
      ];
      selectUniversesMock.mockReturnValue(mockUniverses);

      fixture.detectChanges();

      // Data should be returned in the order from the selector
      const filteredData = component.filteredData$();
      expect(filteredData).toHaveLength(2);
      // The selector returns data in whatever order SmartNgRX provides
      expect(filteredData[0].symbol).toBe('MSFT');
      expect(filteredData[1].symbol).toBe('AAPL');
    });
  });

  describe('loading state handling', () => {
    it('should hide loading indicator when data load completes', () => {
      // Mock loaded data
      selectUniversesMock.mockReturnValue([
        {
          id: '1',
          symbol: 'AAPL',
          name: 'Apple Inc.',
          distribution: 0.24,
          distributions_per_year: 4,
          last_price: 150.0,
          most_recent_sell_date: '',
          most_recent_sell_price: 0,
          ex_date: '2024-02-15',
          risk_group_id: 'rg1',
          expired: false,
          is_closed_end_fund: false,
          position: 100,
          avg_purchase_yield_percent: 0,
          volatilityLong: null,
          volatilityShort: null,
          deletable: false,
        },
      ]);

      fixture.detectChanges();

      // Data should be available
      expect(component.filteredData$()).toHaveLength(1);
    });
  });

  describe('empty state handling', () => {
    it('should display empty state when no universe entries exist', () => {
      // Mock empty array
      selectUniversesMock.mockReturnValue([]);

      fixture.detectChanges();

      // filteredData$ should return empty array
      expect(component.filteredData$()).toHaveLength(0);
    });

    it('should filter entries client-side when filter is applied', () => {
      // Mock some data
      selectUniversesMock.mockReturnValue([
        {
          id: '1',
          symbol: 'AAPL',
          name: 'Apple Inc.',
          distribution: 0.24,
          distributions_per_year: 4,
          last_price: 150.0,
          most_recent_sell_date: '',
          most_recent_sell_price: 0,
          ex_date: '2024-02-15',
          risk_group_id: 'rg1',
          expired: false,
          is_closed_end_fund: false,
          position: 100,
          avg_purchase_yield_percent: 0,
          volatilityLong: null,
          volatilityShort: null,
          deletable: false,
        },
      ]);

      // Set filter that does not match any symbol
      component.symbolFilter$.set('ZZZZ');
      fixture.detectChanges();

      // Client-side filtering removes non-matching entries
      expect(component.filteredData$()).toHaveLength(0);
      // Filter UI state is maintained for the interceptor
      expect(component.symbolFilter$()).toBe('ZZZZ');
    });
  });

  describe('error state handling', () => {
    it('should display error message when universe data load fails', () => {
      // The component uses screenerError$ for error display
      expect(component.screenerError$).toBeDefined();
    });

    it('should provide retry mechanism on load failure', () => {
      // The component has syncUniverse method that can be used for retry
      expect(component.syncUniverse).toBeDefined();
      expect(typeof component.syncUniverse).toBe('function');
    });
  });
});

describe('Universe Selectors', () => {
  let component: GlobalUniverseComponent;
  let fixture: ComponentFixture<GlobalUniverseComponent>;
  let selectUniversesMock: ReturnType<typeof vi.fn>;
  let mockSyncService: {
    syncFromScreener: ReturnType<typeof vi.fn>;
    isSyncing: ReturnType<typeof vi.fn>;
  };
  let mockNotification: {
    success: ReturnType<typeof vi.fn>;
    warn: ReturnType<typeof vi.fn>;
    error: ReturnType<typeof vi.fn>;
    info: ReturnType<typeof vi.fn>;
    showPersistent: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    localStorage.clear();
    // Get reference to the mocked selector
    const { selectUniverses } =
      await import('../../store/universe/selectors/select-universes.function');

    selectUniversesMock =
      selectUniverses as unknown as typeof selectUniversesMock;

    mockSyncService = {
      syncFromScreener: vi.fn().mockReturnValue(
        of({
          inserted: 5,
          updated: 10,
          markedExpired: 2,
        }),
      ),
      isSyncing: vi.fn().mockReturnValue(false),
    };
    mockNotification = {
      success: vi.fn(),
      warn: vi.fn(),
      error: vi.fn(),
      info: vi.fn(),
      showPersistent: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [GlobalUniverseComponent],
      providers: [
        provideSmartNgRX(),
        { provide: UniverseSyncService, useValue: mockSyncService },
        { provide: NotificationService, useValue: mockNotification },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(GlobalUniverseComponent);
    component = fixture.componentInstance;
  });

  describe('selectAllUniverseEntries', () => {
    it('should return all universe entries from store', () => {
      const mockUniverses: Universe[] = [
        {
          id: '1',
          symbol: 'AAPL',
          name: 'Apple Inc.',
          distribution: 0.24,
          distributions_per_year: 4,
          last_price: 150.0,
          most_recent_sell_date: '',
          most_recent_sell_price: 0,
          ex_date: '2024-02-15',
          risk_group_id: 'rg1',
          expired: false,
          is_closed_end_fund: false,
          position: 100,
          avg_purchase_yield_percent: 0,
          volatilityLong: null,
          volatilityShort: null,
          deletable: false,
        },
        {
          id: '2',
          symbol: 'MSFT',
          name: 'Microsoft',
          distribution: 0.68,
          distributions_per_year: 4,
          last_price: 380.0,
          most_recent_sell_date: '',
          most_recent_sell_price: 0,
          ex_date: '2024-03-15',
          risk_group_id: 'rg1',
          expired: false,
          is_closed_end_fund: false,
          position: 50,
          avg_purchase_yield_percent: 0,
          volatilityLong: null,
          volatilityShort: null,
          deletable: false,
        },
      ];
      selectUniversesMock.mockReturnValue(mockUniverses);

      fixture.detectChanges();

      // Selector should return all entries
      const data = component.filteredData$();
      expect(data).toHaveLength(2);
    });

    it('should return entries sorted by symbol', () => {
      const mockUniverses: Universe[] = [
        {
          id: '2',
          symbol: 'MSFT',
          name: 'Microsoft',
          distribution: 0.68,
          distributions_per_year: 4,
          last_price: 380.0,
          most_recent_sell_date: '',
          most_recent_sell_price: 0,
          ex_date: '2024-03-15',
          risk_group_id: 'rg1',
          expired: false,
          is_closed_end_fund: false,
          position: 50,
          avg_purchase_yield_percent: 0,
          volatilityLong: null,
          volatilityShort: null,
          deletable: false,
        },
        {
          id: '1',
          symbol: 'AAPL',
          name: 'Apple Inc.',
          distribution: 0.24,
          distributions_per_year: 4,
          last_price: 150.0,
          most_recent_sell_date: '',
          most_recent_sell_price: 0,
          ex_date: '2024-02-15',
          risk_group_id: 'rg1',
          expired: false,
          is_closed_end_fund: false,
          position: 100,
          avg_purchase_yield_percent: 0,
          volatilityLong: null,
          volatilityShort: null,
          deletable: false,
        },
      ];
      selectUniversesMock.mockReturnValue(mockUniverses);

      fixture.detectChanges();

      // Data is returned in selector order
      const data = component.filteredData$();
      expect(data[0].symbol).toBe('MSFT');
      expect(data[1].symbol).toBe('AAPL');
    });

    it('should return empty array when no universe entries exist', () => {
      selectUniversesMock.mockReturnValue([]);

      fixture.detectChanges();

      // Selector should handle empty state gracefully
      const data = component.filteredData$();
      expect(data).toEqual([]);
      expect(data).toHaveLength(0);
    });
  });
});

// STORY AN.3: TDD RED Phase - Distribution Fields Editing Tests
// These tests define NEW validation behavior for editing distribution-related fields
// Tests are currently disabled to allow CI to pass (TDD RED phase)
// Tests will FAIL until validation logic is implemented in GlobalUniverseComponent
describe('GlobalUniverseComponent - Distribution Field Editing Validation (TDD - Story AN.3)', () => {
  let component: GlobalUniverseComponent;
  let fixture: ComponentFixture<GlobalUniverseComponent>;
  let mockNotification: {
    success: ReturnType<typeof vi.fn>;
    error: ReturnType<typeof vi.fn>;
    showPersistent: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    mockNotification = {
      success: vi.fn(),
      error: vi.fn(),
      showPersistent: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [GlobalUniverseComponent],
      providers: [
        provideSmartNgRX(),
        {
          provide: UniverseSyncService,
          useValue: {
            syncFromScreener: vi.fn().mockReturnValue(of({})),
            isSyncing: vi.fn().mockReturnValue(false),
          },
        },
        {
          provide: NotificationService,
          useValue: mockNotification,
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(GlobalUniverseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('distribution field validation', () => {
    it('should reject negative distribution values and show error', () => {
      const row = {
        id: '1',
        symbol: 'AAPL',
        distribution: 0.5,
      } as Universe;

      const cellEditSpy = vi.spyOn(component.cellEdit, 'emit');
      component.onCellEdit(row, 'distribution', -0.5);

      // Should NOT emit cell edit event for invalid value
      expect(cellEditSpy).not.toHaveBeenCalled();
      // Should show error notification
      expect(mockNotification.error).toHaveBeenCalledWith(
        'Distribution value cannot be negative',
      );
    });

    it('should accept zero as a valid distribution value', () => {
      const row = {
        id: '1',
        symbol: 'AAPL',
        distribution: 0.5,
      } as Universe;

      const cellEditSpy = vi.spyOn(component.cellEdit, 'emit');
      component.onCellEdit(row, 'distribution', 0);

      // Should emit for valid zero value
      expect(cellEditSpy).toHaveBeenCalledWith({
        row,
        field: 'distribution',
        value: 0,
      });
      expect(mockNotification.error).not.toHaveBeenCalled();
    });

    it('should accept positive distribution values', () => {
      const row = {
        id: '1',
        symbol: 'AAPL',
        distribution: 0.5,
      } as Universe;

      const cellEditSpy = vi.spyOn(component.cellEdit, 'emit');
      component.onCellEdit(row, 'distribution', 1.25);

      expect(cellEditSpy).toHaveBeenCalledWith({
        row,
        field: 'distribution',
        value: 1.25,
      });
      expect(mockNotification.error).not.toHaveBeenCalled();
    });

    it('should reject extremely large negative values', () => {
      const row = {
        id: '1',
        symbol: 'AAPL',
        distribution: 0.5,
      } as Universe;

      const cellEditSpy = vi.spyOn(component.cellEdit, 'emit');
      component.onCellEdit(row, 'distribution', -999.99);

      expect(cellEditSpy).not.toHaveBeenCalled();
      expect(mockNotification.error).toHaveBeenCalledWith(
        'Distribution value cannot be negative',
      );
    });
  });

  describe('distributions_per_year field validation', () => {
    it.each([
      [
        'negative distributions_per_year',
        -1,
        'Distributions per year cannot be negative',
      ],
      [
        'non-integer distributions_per_year',
        4.5,
        'Distributions per year must be a whole number',
      ],
      [
        'decimal values like 1.5',
        1.5,
        'Distributions per year must be a whole number',
      ],
    ])('should reject %s and show error', (label, value, expectedMessage) => {
      const row = {
        id: '1',
        symbol: 'AAPL',
        distributions_per_year: 4,
      } as Universe;

      const cellEditSpy = vi.spyOn(component.cellEdit, 'emit');
      component.onCellEdit(row, 'distributions_per_year', value);

      expect(cellEditSpy).not.toHaveBeenCalled();
      expect(mockNotification.error).toHaveBeenCalledWith(expectedMessage);
    });

    it('should accept zero as distributions per year', () => {
      const row = {
        id: '1',
        symbol: 'AAPL',
        distributions_per_year: 4,
      } as Universe;

      const cellEditSpy = vi.spyOn(component.cellEdit, 'emit');
      component.onCellEdit(row, 'distributions_per_year', 0);

      expect(cellEditSpy).toHaveBeenCalledWith({
        row,
        field: 'distributions_per_year',
        value: 0,
      });
      expect(mockNotification.error).not.toHaveBeenCalled();
    });

    it('should accept valid integer values (1, 4, 12)', () => {
      const row = {
        id: '1',
        symbol: 'AAPL',
        distributions_per_year: 4,
      } as Universe;

      const cellEditSpy = vi.spyOn(component.cellEdit, 'emit');

      // Annual (1)
      component.onCellEdit(row, 'distributions_per_year', 1);
      expect(cellEditSpy).toHaveBeenCalledWith({
        row,
        field: 'distributions_per_year',
        value: 1,
      });

      // Quarterly (4)
      cellEditSpy.mockClear();
      component.onCellEdit(row, 'distributions_per_year', 4);
      expect(cellEditSpy).toHaveBeenCalledWith({
        row,
        field: 'distributions_per_year',
        value: 4,
      });

      // Monthly (12)
      cellEditSpy.mockClear();
      component.onCellEdit(row, 'distributions_per_year', 12);
      expect(cellEditSpy).toHaveBeenCalledWith({
        row,
        field: 'distributions_per_year',
        value: 12,
      });

      expect(mockNotification.error).not.toHaveBeenCalled();
    });
  });

  describe('ex_date field validation', () => {
    it.each([
      ['2024-13-01'], // Invalid month
      ['2024-02-30'], // Feb 30 doesn't exist
      ['01/15/2024'], // Non-ISO format MM/DD/YYYY
      ['not-a-date'], // Completely invalid date string
    ])('should reject invalid ex_date value %s', (invalidDate) => {
      const row = {
        id: '1',
        symbol: 'AAPL',
        ex_date: '2024-01-15',
      } as Universe;

      const cellEditSpy = vi.spyOn(component.cellEdit, 'emit');
      component.onCellEdit(row, 'ex_date', invalidDate);

      expect(cellEditSpy).not.toHaveBeenCalled();
      expect(mockNotification.error).toHaveBeenCalledWith(
        'Invalid date format',
      );
    });

    it.each([
      ['valid ISO date string', '2024-12-31'],
      ['past dates', '2020-06-15'],
      ['future dates', '2026-03-20'],
    ])('should accept %s', (label, validDate) => {
      const row = {
        id: '1',
        symbol: 'AAPL',
        ex_date: '2024-01-15',
      } as Universe;

      const cellEditSpy = vi.spyOn(component.cellEdit, 'emit');
      component.onCellEdit(row, 'ex_date', validDate);

      expect(cellEditSpy).toHaveBeenCalledWith({
        row,
        field: 'ex_date',
        value: validDate,
      });
      expect(mockNotification.error).not.toHaveBeenCalled();
    });
  });

  describe('validation error handling', () => {
    it('should not emit cellEdit event when validation fails', () => {
      const row = {
        id: '1',
        symbol: 'AAPL',
        distribution: 0.5,
      } as Universe;

      const cellEditSpy = vi.spyOn(component.cellEdit, 'emit');

      // Test multiple invalid values
      component.onCellEdit(row, 'distribution', -1);
      component.onCellEdit(row, 'distributions_per_year', -1);
      component.onCellEdit(row, 'distributions_per_year', 1.5);
      component.onCellEdit(row, 'ex_date', 'invalid');

      // No events should be emitted for invalid values
      expect(cellEditSpy).not.toHaveBeenCalled();
    });

    it('should show specific error messages for each field type', () => {
      const row = {
        id: '1',
        symbol: 'AAPL',
        distribution: 0.5,
        distributions_per_year: 4,
        ex_date: '2024-01-15',
      } as Universe;

      // Test distribution error
      component.onCellEdit(row, 'distribution', -1);
      expect(mockNotification.error).toHaveBeenCalledWith(
        'Distribution value cannot be negative',
      );

      mockNotification.error.mockClear();

      // Test distributions_per_year negative error
      component.onCellEdit(row, 'distributions_per_year', -1);
      expect(mockNotification.error).toHaveBeenCalledWith(
        'Distributions per year cannot be negative',
      );

      mockNotification.error.mockClear();

      // Test distributions_per_year decimal error
      component.onCellEdit(row, 'distributions_per_year', 1.5);
      expect(mockNotification.error).toHaveBeenCalledWith(
        'Distributions per year must be a whole number',
      );

      mockNotification.error.mockClear();

      // Test ex_date error
      component.onCellEdit(row, 'ex_date', 'invalid');
      expect(mockNotification.error).toHaveBeenCalledWith(
        'Invalid date format',
      );
    });

    it('should handle multiple validation failures independently', () => {
      const row1 = {
        id: '1',
        symbol: 'AAPL',
        distribution: 0.5,
      } as Universe;

      const row2 = {
        id: '2',
        symbol: 'MSFT',
        distributions_per_year: 4,
      } as Universe;

      const cellEditSpy = vi.spyOn(component.cellEdit, 'emit');

      component.onCellEdit(row1, 'distribution', -1);
      component.onCellEdit(row2, 'distributions_per_year', 2.5);

      expect(cellEditSpy).not.toHaveBeenCalled();
      expect(mockNotification.error).toHaveBeenCalledTimes(2);
    });
  });
});

// STORY AN.5: TDD RED Phase - Ex-Date Editing Additional Tests
// These tests define additional date editing behaviors beyond basic validation
// Tests re-enabled in Story AN.6 (TDD GREEN phase)
describe('GlobalUniverseComponent - Ex-Date Editing Enhancements (TDD - Story AN.5)', () => {
  let component: GlobalUniverseComponent;
  let fixture: ComponentFixture<GlobalUniverseComponent>;
  let mockNotification: {
    success: ReturnType<typeof vi.fn>;
    error: ReturnType<typeof vi.fn>;
    showPersistent: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    mockNotification = {
      success: vi.fn(),
      error: vi.fn(),
      showPersistent: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [GlobalUniverseComponent],
      providers: [
        provideSmartNgRX(),
        {
          provide: UniverseSyncService,
          useValue: {
            syncFromScreener: vi.fn().mockReturnValue(of({})),
            isSyncing: vi.fn().mockReturnValue(false),
          },
        },
        {
          provide: NotificationService,
          useValue: mockNotification,
        },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(GlobalUniverseComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  describe('date object handling', () => {
    it('should accept Date objects and convert to ISO string format', () => {
      const row = {
        id: '1',
        symbol: 'AAPL',
        ex_date: '2024-01-15',
      } as Universe;

      const cellEditSpy = vi.spyOn(component.cellEdit, 'emit');
      // Use numeric constructor to create date in local timezone
      const dateObject = new Date(2024, 5, 15); // month is 0-indexed

      component.onCellEdit(row, 'ex_date', dateObject);

      expect(cellEditSpy).toHaveBeenCalledWith({
        row,
        field: 'ex_date',
        value: '2024-06-15T00:00:00.000Z',
      });
      expect(mockNotification.error).not.toHaveBeenCalled();
    });

    it('should handle Date objects with time components by using date only', () => {
      const row = {
        id: '1',
        symbol: 'AAPL',
        ex_date: '2024-01-15',
      } as Universe;

      const cellEditSpy = vi.spyOn(component.cellEdit, 'emit');
      // Use UTC time to ensure consistent behavior across timezones
      const dateObject = new Date('2024-06-15T12:00:00Z');

      component.onCellEdit(row, 'ex_date', dateObject);

      expect(cellEditSpy).toHaveBeenCalledWith({
        row,
        field: 'ex_date',
        value: '2024-06-15T00:00:00.000Z',
      });
      expect(mockNotification.error).not.toHaveBeenCalled();
    });

    it('should handle Date objects constructed with numeric constructor in local timezone', () => {
      const row = {
        id: '1',
        symbol: 'AAPL',
        ex_date: '2024-01-15',
      } as Universe;

      const cellEditSpy = vi.spyOn(component.cellEdit, 'emit');
      // Note: month is 0-indexed, so 5 = June
      const dateObject = new Date(2024, 5, 15);

      component.onCellEdit(row, 'ex_date', dateObject);

      expect(cellEditSpy).toHaveBeenCalledWith({
        row,
        field: 'ex_date',
        value: '2024-06-15T00:00:00.000Z',
      });
      expect(mockNotification.error).not.toHaveBeenCalled();
    });

    it('should reject invalid Date objects', () => {
      const row = {
        id: '1',
        symbol: 'AAPL',
        ex_date: '2024-01-15',
      } as Universe;

      const cellEditSpy = vi.spyOn(component.cellEdit, 'emit');
      const invalidDate = new Date('invalid');

      component.onCellEdit(row, 'ex_date', invalidDate);

      expect(cellEditSpy).not.toHaveBeenCalled();
      expect(mockNotification.error).toHaveBeenCalledWith(
        'Invalid date format',
      );
    });
  });

  describe('null and empty value handling', () => {
    it('should accept null to clear ex_date', () => {
      const row = {
        id: '1',
        symbol: 'AAPL',
        ex_date: '2024-01-15',
      } as Universe;

      const cellEditSpy = vi.spyOn(component.cellEdit, 'emit');

      component.onCellEdit(row, 'ex_date', null);

      expect(cellEditSpy).toHaveBeenCalledWith({
        row,
        field: 'ex_date',
        value: null,
      });
      expect(mockNotification.error).not.toHaveBeenCalled();
    });

    it('should accept empty string to clear ex_date', () => {
      const row = {
        id: '1',
        symbol: 'AAPL',
        ex_date: '2024-01-15',
      } as Universe;

      const cellEditSpy = vi.spyOn(component.cellEdit, 'emit');

      component.onCellEdit(row, 'ex_date', '');

      expect(cellEditSpy).toHaveBeenCalledWith({
        row,
        field: 'ex_date',
        value: null,
      });
      expect(mockNotification.error).not.toHaveBeenCalled();
    });
  });

  describe('edge case date validations', () => {
    it('should accept leap year dates', () => {
      const row = {
        id: '1',
        symbol: 'AAPL',
        ex_date: '2024-01-15',
      } as Universe;

      const cellEditSpy = vi.spyOn(component.cellEdit, 'emit');

      component.onCellEdit(row, 'ex_date', '2024-02-29');

      expect(cellEditSpy).toHaveBeenCalledWith({
        row,
        field: 'ex_date',
        value: '2024-02-29',
      });
      expect(mockNotification.error).not.toHaveBeenCalled();
    });

    it('should reject Feb 29 on non-leap years', () => {
      const row = {
        id: '1',
        symbol: 'AAPL',
        ex_date: '2024-01-15',
      } as Universe;

      const cellEditSpy = vi.spyOn(component.cellEdit, 'emit');

      component.onCellEdit(row, 'ex_date', '2023-02-29');

      expect(cellEditSpy).not.toHaveBeenCalled();
      expect(mockNotification.error).toHaveBeenCalledWith(
        'Invalid date format',
      );
    });

    it('should accept dates at year boundaries', () => {
      const row = {
        id: '1',
        symbol: 'AAPL',
        ex_date: '2024-01-15',
      } as Universe;

      const cellEditSpy = vi.spyOn(component.cellEdit, 'emit');

      // Test first day of year
      component.onCellEdit(row, 'ex_date', '2024-01-01');
      expect(cellEditSpy).toHaveBeenCalledWith({
        row,
        field: 'ex_date',
        value: '2024-01-01',
      });

      cellEditSpy.mockClear();

      // Test last day of year
      component.onCellEdit(row, 'ex_date', '2024-12-31');
      expect(cellEditSpy).toHaveBeenCalledWith({
        row,
        field: 'ex_date',
        value: '2024-12-31',
      });

      expect(mockNotification.error).not.toHaveBeenCalled();
    });

    it('should handle century boundary dates correctly', () => {
      const row = {
        id: '1',
        symbol: 'AAPL',
        ex_date: '2024-01-15',
      } as Universe;

      const cellEditSpy = vi.spyOn(component.cellEdit, 'emit');

      component.onCellEdit(row, 'ex_date', '2000-01-01');
      expect(cellEditSpy).toHaveBeenCalledWith({
        row,
        field: 'ex_date',
        value: '2000-01-01',
      });

      cellEditSpy.mockClear();

      component.onCellEdit(row, 'ex_date', '1999-12-31');
      expect(cellEditSpy).toHaveBeenCalledWith({
        row,
        field: 'ex_date',
        value: '1999-12-31',
      });

      expect(mockNotification.error).not.toHaveBeenCalled();
    });
  });

  describe('date format variations', () => {
    it.each([
      ['dates with extra whitespace', ' 2024-06-15 '],
      ['dates with time components in string', '2024-06-15T10:30:00'],
      ['dates with single-digit month/day without zero padding', '2024-6-5'],
    ])('should reject %s', (label, invalidDate) => {
      const row = {
        id: '1',
        symbol: 'AAPL',
        ex_date: '2024-01-15',
      } as Universe;

      const cellEditSpy = vi.spyOn(component.cellEdit, 'emit');

      component.onCellEdit(row, 'ex_date', invalidDate);

      expect(cellEditSpy).not.toHaveBeenCalled();
      expect(mockNotification.error).toHaveBeenCalledWith(
        'Invalid date format',
      );
    });
  });

  describe('date comparison and business logic', () => {
    it('should not prevent editing to dates far in the past', () => {
      const row = {
        id: '1',
        symbol: 'AAPL',
        ex_date: '2024-01-15',
      } as Universe;

      const cellEditSpy = vi.spyOn(component.cellEdit, 'emit');

      component.onCellEdit(row, 'ex_date', '1990-01-01');

      expect(cellEditSpy).toHaveBeenCalledWith({
        row,
        field: 'ex_date',
        value: '1990-01-01',
      });
      expect(mockNotification.error).not.toHaveBeenCalled();
    });

    it('should not prevent editing to dates far in the future', () => {
      const row = {
        id: '1',
        symbol: 'AAPL',
        ex_date: '2024-01-15',
      } as Universe;

      const cellEditSpy = vi.spyOn(component.cellEdit, 'emit');

      component.onCellEdit(row, 'ex_date', '2099-12-31');

      expect(cellEditSpy).toHaveBeenCalledWith({
        row,
        field: 'ex_date',
        value: '2099-12-31',
      });
      expect(mockNotification.error).not.toHaveBeenCalled();
    });

    it("should allow updating ex_date to today's date", () => {
      const row = {
        id: '1',
        symbol: 'AAPL',
        ex_date: '2024-01-15',
      } as Universe;

      const cellEditSpy = vi.spyOn(component.cellEdit, 'emit');
      const today = new Date();
      const todayISO = today.toISOString().split('T')[0];

      component.onCellEdit(row, 'ex_date', todayISO);

      expect(cellEditSpy).toHaveBeenCalledWith({
        row,
        field: 'ex_date',
        value: todayISO,
      });
      expect(mockNotification.error).not.toHaveBeenCalled();
    });
  });

  describe('error message consistency', () => {
    it('should show same error message for all invalid date formats', () => {
      const row = {
        id: '1',
        symbol: 'AAPL',
        ex_date: '2024-01-15',
      } as Universe;

      const expectedError = 'Invalid date format';

      // Test various invalid formats
      const invalidFormats = [
        '01/15/2024',
        '15-01-2024',
        '2024/01/15',
        '2024-13-01',
        '2024-01-32',
        'invalid',
        '2024-1-1',
        ' 2024-01-15',
        '2024-01-15 ',
      ];

      invalidFormats.forEach((format) => {
        mockNotification.error.mockClear();
        component.onCellEdit(row, 'ex_date', format);
        expect(mockNotification.error).toHaveBeenCalledWith(expectedError);
      });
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
      const result = sortFilterStateService.loadSortState('universes');
      expect(loadSpy).toHaveBeenCalledWith('universes');
      expect(result).toBeNull();
    });

    it('should persist and retrieve sort state for universes via SortFilterStateService', () => {
      // The sortInterceptor handles adding X-Sort-Field and X-Sort-Order headers
      // to /api/universe requests. Verify sortFilterStateService integration is wired.
      const sortFilterStateService = TestBed.inject(SortFilterStateService);
      sortFilterStateService.saveSortState('universes', {
        field: 'symbol',
        order: 'asc',
      });
      const state = sortFilterStateService.loadSortState('universes');
      expect(state).toEqual({ field: 'symbol', order: 'asc' });
    });

    it('should save sort state to SortFilterStateService when user changes sort', () => {
      const sortFilterStateService = TestBed.inject(SortFilterStateService);
      const saveSpy = vi.spyOn(sortFilterStateService, 'saveSortColumnsState');
      component.onSortChange({ active: 'symbol', direction: 'asc' });
      expect(saveSpy).toHaveBeenCalledWith('universes', [
        { column: 'symbol', direction: 'asc' },
      ]);
    });

    it('should persist sort state when sort changes', () => {
      const sortFilterStateService = TestBed.inject(SortFilterStateService);
      component.onSortChange({ active: 'distribution', direction: 'desc' });
      const state = sortFilterStateService.loadSortColumnsState('universes');
      expect(state).toEqual([{ column: 'distribution', direction: 'desc' }]);
    });

    it('should clear sort state when sort direction is reset', () => {
      // When direction is empty string (sort cleared), clear sort state
      const sortFilterStateService = TestBed.inject(SortFilterStateService);
      const clearSpy = vi.spyOn(
        sortFilterStateService,
        'clearSortColumnsState',
      );
      component.onSortChange({ active: 'symbol', direction: '' });
      expect(clearSpy).toHaveBeenCalledWith('universes');
    });
  });
});

// Story AW.9: TDD RED - Verify client-side sorting logic is removed
// Tests will be enabled in Story AW.10 after sorting removal is implemented
describe('GlobalUniverseComponent - Client-Side Sorting Removal', () => {
  let component: GlobalUniverseComponent;
  let fixture: ComponentFixture<GlobalUniverseComponent>;
  let mockUniverseService: {
    universes: ReturnType<typeof signal<Universe[]>>;
  };

  beforeEach(async () => {
    mockUniverseService = {
      universes: signal<Universe[]>([]),
    };

    await TestBed.configureTestingModule({
      imports: [GlobalUniverseComponent],
      providers: [
        provideSmartNgRX(),
        {
          provide: UniverseSyncService,
          useValue: {
            syncFromScreener: vi.fn().mockReturnValue(of({})),
            isSyncing: vi.fn().mockReturnValue(false),
          },
        },
        {
          provide: NotificationService,
          useValue: {
            success: vi.fn(),
            error: vi.fn(),
            showPersistent: vi.fn(),
          },
        },
        { provide: UniverseService, useValue: mockUniverseService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(GlobalUniverseComponent);
    component = fixture.componentInstance;
  });

  describe('Verify no client-side sorting', () => {
    it('should not have sortData method', () => {
      expect(
        (component as unknown as Record<string, unknown>)['sortData'],
      ).toBeUndefined();
      expect(
        typeof (component as unknown as Record<string, unknown>)['sortData'],
      ).not.toBe('function');
    });

    it('should not manipulate data array order', () => {
      const testData: Universe[] = [
        { id: '3', symbol: 'GOOGL' } as Universe,
        { id: '1', symbol: 'AAPL' } as Universe,
        { id: '2', symbol: 'MSFT' } as Universe,
      ];
      mockUniverseService.universes.set(testData);

      const displayed = component.filteredData$();

      // Data should preserve insertion order from server, not be alphabetically sorted
      expect(displayed[0].symbol).toBe('GOOGL');
      expect(displayed[1].symbol).toBe('AAPL');
      expect(displayed[2].symbol).toBe('MSFT');
    });

    it('should preserve server response order', () => {
      const serverOrder: Universe[] = [
        { id: '2', symbol: 'MSFT' } as Universe,
        { id: '3', symbol: 'GOOGL' } as Universe,
        { id: '1', symbol: 'AAPL' } as Universe,
      ];
      mockUniverseService.universes.set(serverOrder);

      const displayed = component.filteredData$();
      const displayedSymbols = displayed.map(function getSymbol(u: Universe) {
        return u.symbol;
      });

      expect(displayedSymbols).toEqual(['MSFT', 'GOOGL', 'AAPL']);
    });

    it('should trigger HTTP call on sort change instead of local sorting', () => {
      const sortFilterStateService = TestBed.inject(SortFilterStateService);
      const saveSpy = vi.spyOn(sortFilterStateService, 'saveSortColumnsState');

      component.onSortChange({ active: 'symbol', direction: 'asc' });

      // Sort change should delegate to SortFilterStateService (which triggers HTTP via interceptor)
      expect(saveSpy).toHaveBeenCalledWith('universes', [
        { column: 'symbol', direction: 'asc' },
      ]);

      // Component should NOT have any local sort logic that reorders filteredData$
      expect(
        (component as unknown as Record<string, unknown>)['sortData'],
      ).toBeUndefined();
      expect(
        (component as unknown as Record<string, unknown>)['compareFunction'],
      ).toBeUndefined();
    });

    it('should not use Array.sort() on table data', () => {
      const testData: Universe[] = [
        { id: '3', symbol: 'GOOGL', last_price: 100 } as Universe,
        { id: '1', symbol: 'AAPL', last_price: 200 } as Universe,
        { id: '2', symbol: 'MSFT', last_price: 150 } as Universe,
      ];
      mockUniverseService.universes.set(testData);

      // Spy on Array.prototype.sort to ensure it is not called on the data array
      const sortSpy = vi.spyOn(Array.prototype, 'sort');

      component.filteredData$();

      // The component should not sort the data array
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

describe('GlobalUniverseComponent - Sort State Restoration on Init', () => {
  afterEach(() => {
    localStorage.removeItem('dms-sort-filter-state');
  });

  it('should restore sortColumns from localStorage on init with single column', () => {
    localStorage.setItem(
      'dms-sort-filter-state',
      JSON.stringify({
        universes: {
          sortColumns: [{ column: 'symbol', direction: 'asc' }],
        },
      }),
    );

    const fixture = TestBed.configureTestingModule({
      imports: [GlobalUniverseComponent],
      providers: [provideSmartNgRX()],
    }).createComponent(GlobalUniverseComponent);
    const component = fixture.componentInstance;

    expect(component.sortColumns$()).toEqual([
      { column: 'symbol', direction: 'asc' },
    ]);
  });

  it('should restore sortColumns from localStorage on init with multiple columns', () => {
    localStorage.setItem(
      'dms-sort-filter-state',
      JSON.stringify({
        universes: {
          sortColumns: [
            { column: 'symbol', direction: 'asc' },
            { column: 'last_price', direction: 'desc' },
          ],
        },
      }),
    );

    const fixture = TestBed.configureTestingModule({
      imports: [GlobalUniverseComponent],
      providers: [provideSmartNgRX()],
    }).createComponent(GlobalUniverseComponent);
    const component = fixture.componentInstance;

    expect(component.sortColumns$()).toEqual([
      { column: 'symbol', direction: 'asc' },
      { column: 'last_price', direction: 'desc' },
    ]);
  });

  it('should default to empty sortColumns when no saved state exists', () => {
    const fixture = TestBed.configureTestingModule({
      imports: [GlobalUniverseComponent],
      providers: [provideSmartNgRX()],
    }).createComponent(GlobalUniverseComponent);
    const component = fixture.componentInstance;

    expect(component.sortColumns$()).toEqual([]);
  });
});

// Epic 37.1 red phase: skipped container-level commit tests for the named
// inline cells (AC #2). They pin the contract "onCellEdit commits typed
// values through handleCellEdit into the store proxy, and cellEdit emits";
// they are expected to pass and are unskipped in Story 37.2.
describe('GlobalUniverseComponent - inline cell commits (Epic 37.1 red phase)', () => {
  let component: GlobalUniverseComponent;
  let fixture: ComponentFixture<GlobalUniverseComponent>;
  let selectUniversesMock: ReturnType<typeof vi.fn>;
  let mockUniverseService: { universes: ReturnType<typeof signal<Universe[]>> };

  const makeUniverse = (id: string): Universe => ({
    id,
    symbol: 'AAPL',
    name: 'Apple Inc.',
    distribution: 1.5,
    distributions_per_year: 4,
    last_price: 150,
    most_recent_sell_date: '',
    most_recent_sell_price: 0,
    ex_date: '',
    risk_group_id: 'rg1',
    expired: false,
    is_closed_end_fund: false,
    position: 100,
    avg_purchase_yield_percent: 0,
    volatilityLong: null,
    volatilityShort: null,
    deletable: true,
  });

  beforeEach(async () => {
    localStorage.clear();
    // Get reference to the mocked selector used by handleCellEdit
    const { selectUniverses } =
      await import('../../store/universe/selectors/select-universes.function');
    selectUniversesMock =
      selectUniverses as unknown as typeof selectUniversesMock;

    const universe = makeUniverse('1');
    mockUniverseService = {
      universes: signal<Universe[]>([universe]),
    };
    // handleCellEdit reads the same store rows the service caches
    selectUniversesMock.mockReturnValue([universe]);

    await TestBed.configureTestingModule({
      imports: [GlobalUniverseComponent],
      providers: [
        provideSmartNgRX(),
        {
          provide: UniverseSyncService,
          useValue: {
            syncFromScreener: vi.fn().mockReturnValue(of({})),
            isSyncing: vi.fn().mockReturnValue(false),
          },
        },
        {
          provide: NotificationService,
          useValue: {
            success: vi.fn(),
            error: vi.fn(),
            showPersistent: vi.fn(),
          },
        },
        { provide: UniverseService, useValue: mockUniverseService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(GlobalUniverseComponent);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    selectUniversesMock.mockReturnValue([]);
  });

  // Epic 37.1 red phase: skipped until Story 37.2 lands the fix; see story file.
  it('commits distribution through handleCellEdit into the store proxy and emits cellEdit', () => {
    const spy = vi.spyOn(component.cellEdit, 'emit');
    // Row from the mocked universeService signal, found by id
    const row = mockUniverseService.universes().find((u) => u.id === '1')!;

    component.onCellEdit(row, 'distribution', 2.5);

    // The store row selected by id has the committed value
    const stored = (selectUniversesMock.mock.results.at(-1)?.value ??
      []) as Universe[];
    expect(stored.find((u) => u.id === '1')?.distribution).toBe(2.5);
    // cellEdit emits the committed value
    expect(spy).toHaveBeenCalledWith({
      row,
      field: 'distribution',
      value: 2.5,
    });
  });

  // Epic 37.1 red phase: skipped until Story 37.2 lands the fix; see story file.
  it('commits distributions_per_year through handleCellEdit into the store proxy and emits cellEdit', () => {
    const spy = vi.spyOn(component.cellEdit, 'emit');
    const row = mockUniverseService.universes().find((u) => u.id === '1')!;

    component.onCellEdit(row, 'distributions_per_year', 12);

    const stored = (selectUniversesMock.mock.results.at(-1)?.value ??
      []) as Universe[];
    expect(stored.find((u) => u.id === '1')?.distributions_per_year).toBe(12);
    expect(spy).toHaveBeenCalledWith({
      row,
      field: 'distributions_per_year',
      value: 12,
    });
  });

  // Epic 37.1 red phase: skipped until Story 37.2 adds the testId bindings; see story file.
  it('renders a data-testid attribute for the distributions_per_year editable cell', async () => {
    // First pass: render the parent so the nested <dms-base-table> host and its
    // cdk-virtual-scroll-viewport element are created.
    fixture.detectChanges();

    // jsdom has no layout engine, so the cdk-virtual-scroll-viewport reports a zero
    // clientHeight and CDK renders no body rows. Give it a real height (as in
    // global-universe-column-widths.spec.ts) before change detection so *matRowDef
    // body cells are created for these assertions.
    const viewportEl = fixture.nativeElement.querySelector(
      'cdk-virtual-scroll-viewport',
    );
    Object.defineProperty(viewportEl, 'clientHeight', {
      configurable: true,
      value: 570,
    });
    fixture.detectChanges();
    // CDK virtual scroll delivers its rendered range on a real animation frame.
    await new Promise((resolve) => requestAnimationFrame(() => resolve()));
    fixture.detectChanges();

    const cell = fixture.nativeElement.querySelector(
      '.dms-body-cell[data-column="distributions_per_year"]',
    );
    expect(
      cell,
      'expected a rendered distributions_per_year body cell',
    ).toBeTruthy();
    // Mirrors the `distribution-cell-` testid bound for the distribution cell; Story
    // 37.2 adds testIdFieldName="distributions-per-year" and
    // [testId]="'distributions-per-year-cell-' + i" to this cell's editable cell.
    // The @case ('distributions_per_year') branch binds no testId today, so this
    // fails red until Story 37.2 lands the bindings.
    const testIdEl = cell.querySelector(
      '[data-testid="distributions-per-year-cell-0"]',
    );
    expect(testIdEl).toBeTruthy();
  });
});

describe('GlobalUniverseComponent - Filter State Restoration', () => {
  let mockLoadFilterState: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    mockLoadFilterState = vi.fn().mockReturnValue(null);

    await TestBed.configureTestingModule({
      imports: [GlobalUniverseComponent],
      providers: [
        provideSmartNgRX(),
        {
          provide: SortFilterStateService,
          useValue: {
            loadFilterState: mockLoadFilterState,
            loadSortColumnsState: vi.fn().mockReturnValue(null),
            saveFilterState: vi.fn(),
            clearFilterState: vi.fn(),
            saveSortColumnsState: vi.fn(),
            clearSortColumnsState: vi.fn(),
          },
        },
        {
          provide: UniverseSyncService,
          useValue: {
            syncFromScreener: vi.fn().mockReturnValue(of({})),
            isSyncing: vi.fn().mockReturnValue(false),
          },
        },
        {
          provide: NotificationService,
          useValue: { success: vi.fn(), showPersistent: vi.fn() },
        },
      ],
    }).compileComponents();
  });

  it('should restore all filter values from saved state', () => {
    mockLoadFilterState.mockReturnValue({
      symbol: 'AAPL',
      risk_group: 'Equities',
      expired: true,
      min_yield: 5.5,
      account_id: 'acc-1',
    });
    const fixture = TestBed.createComponent(GlobalUniverseComponent);
    const component = fixture.componentInstance;

    expect(component.symbolFilter$()).toBe('AAPL');
    expect(component.riskGroupFilter$()).toBe('Equities');
    expect(component.expiredFilter$()).toBe(true);
    expect(component.minYieldFilter$()).toBe(5.5);
    expect(component.selectedAccountId$()).toBe('acc-1');
  });

  it('should use defaults when no saved filter state exists', () => {
    mockLoadFilterState.mockReturnValue(null);
    const fixture = TestBed.createComponent(GlobalUniverseComponent);
    const component = fixture.componentInstance;

    expect(component.symbolFilter$()).toBe('');
    expect(component.riskGroupFilter$()).toBeNull();
    expect(component.expiredFilter$()).toBeNull();
    expect(component.selectedAccountId$()).toBe('all');
    expect(component.minYieldFilter$()).toBeNull();
  });

  it('should silently ignore unknown filter keys', () => {
    mockLoadFilterState.mockReturnValue({
      symbol: 'AAPL',
      unknown_key: 'test',
      another_unknown: 42,
    });
    const fixture = TestBed.createComponent(GlobalUniverseComponent);
    const component = fixture.componentInstance;

    expect(component.symbolFilter$()).toBe('AAPL');
    expect(component.riskGroupFilter$()).toBeNull();
    expect(component.expiredFilter$()).toBeNull();
    expect(component.minYieldFilter$()).toBeNull();
    expect(component.selectedAccountId$()).toBe('all');
  });
});

// Epic 38 red phase (Story 38.1): container-level commit contract tests for
// the named editable cells, mirroring the Epic 37.1 block's mock setup. They
// pin "onCellEdit commits typed values through handleCellEdit into the store
// proxy found by id, and cellEdit emits"; Story 38.2 un-skips them while
// implementing the fix for the fields the user reports still broken in the
// running app.
describe('GlobalUniverseComponent - named cell commits (Epic 38 red phase)', () => {
  let component: GlobalUniverseComponent;
  let fixture: ComponentFixture<GlobalUniverseComponent>;
  let selectUniversesMock: ReturnType<typeof vi.fn>;
  let mockUniverseService: { universes: ReturnType<typeof signal<Universe[]>> };

  const makeUniverse = (id: string): Universe => ({
    id,
    symbol: 'AAPL',
    name: 'Apple Inc.',
    distribution: 1.5,
    distributions_per_year: 4,
    last_price: 150,
    most_recent_sell_date: '',
    most_recent_sell_price: 0,
    ex_date: '',
    risk_group_id: 'rg1',
    expired: false,
    is_closed_end_fund: false,
    position: 100,
    avg_purchase_yield_percent: 0,
    volatilityLong: null,
    volatilityShort: null,
    deletable: true,
  });

  beforeEach(async () => {
    localStorage.clear();
    // Get reference to the mocked selector used by handleCellEdit
    const { selectUniverses } =
      await import('../../store/universe/selectors/select-universes.function');
    selectUniversesMock =
      selectUniverses as unknown as typeof selectUniversesMock;

    const universe = makeUniverse('1');
    mockUniverseService = {
      universes: signal<Universe[]>([universe]),
    };
    // handleCellEdit reads the same store rows the service caches
    selectUniversesMock.mockReturnValue([universe]);

    await TestBed.configureTestingModule({
      imports: [GlobalUniverseComponent],
      providers: [
        provideSmartNgRX(),
        {
          provide: UniverseSyncService,
          useValue: {
            syncFromScreener: vi.fn().mockReturnValue(of({})),
            isSyncing: vi.fn().mockReturnValue(false),
          },
        },
        {
          provide: NotificationService,
          useValue: {
            success: vi.fn(),
            error: vi.fn(),
            showPersistent: vi.fn(),
          },
        },
        { provide: UniverseService, useValue: mockUniverseService },
      ],
    }).compileComponents();

    fixture = TestBed.createComponent(GlobalUniverseComponent);
    component = fixture.componentInstance;
  });

  afterEach(() => {
    selectUniversesMock.mockReturnValue([]);
  });

  // Epic 38 red phase (AC #2, distribution): skipped until Story 38.2 lands the fix; see story file.
  it.skip('commits distribution through handleCellEdit into the store proxy and emits cellEdit', () => {
    const spy = vi.spyOn(component.cellEdit, 'emit');
    // Row from the mocked universeService signal, found by id
    const row = mockUniverseService.universes().find((u) => u.id === '1')!;

    component.onCellEdit(row, 'distribution', 2.5);

    // The store row selected by id has the committed value
    const stored = (selectUniversesMock.mock.results.at(-1)?.value ??
      []) as Universe[];
    expect(stored.find((u) => u.id === '1')?.distribution).toBe(2.5);
    // cellEdit emits the committed value
    expect(spy).toHaveBeenCalledWith({
      row,
      field: 'distribution',
      value: 2.5,
    });
  });

  // Epic 38 red phase (AC #2, distributions_per_year): skipped until Story 38.2 lands the fix; see story file.
  it.skip('commits distributions_per_year through handleCellEdit into the store proxy and emits cellEdit', () => {
    const spy = vi.spyOn(component.cellEdit, 'emit');
    const row = mockUniverseService.universes().find((u) => u.id === '1')!;

    component.onCellEdit(row, 'distributions_per_year', 12);

    const stored = (selectUniversesMock.mock.results.at(-1)?.value ??
      []) as Universe[];
    expect(stored.find((u) => u.id === '1')?.distributions_per_year).toBe(12);
    expect(spy).toHaveBeenCalledWith({
      row,
      field: 'distributions_per_year',
      value: 12,
    });
  });
});
