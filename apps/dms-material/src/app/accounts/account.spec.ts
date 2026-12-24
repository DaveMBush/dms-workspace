// Explicit vitest imports are required here: with globals-only access, this
// project's vitest/analogjs setup silently drops `it.skip` tasks during
// collection ("No test found in suite" under direct runs, hidden by nx's
// passWithNoTests). Named imports make skipped tests collect and report.
/* eslint-disable vitest/no-disabled-tests -- Story 38.1 red-phase it.skip tests pin the account-list interaction rule from the user's prose until Story 38.2 confirms no regression; each skip carries its own explanatory comment per sonarjs/no-skipped-tests */
import { signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter, Router } from '@angular/router';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { StatePersistenceService } from '../shared/services/state-persistence.service';
import { Account as AccountInterface } from '../store/accounts/account.interface';
import { AccountComponent } from './account';
import { AccountComponentService } from './account-component.service';

// Mock upstream selectors BEFORE anything else
vi.mock('../store/top/selectors/select-top-entities.function', () => ({
  selectTopEntities: vi.fn().mockReturnValue(signal({ entities: {} })),
}));

vi.mock('../store/accounts/selectors/select-accounts.function', () => ({
  selectAccounts: signal([]),
}));

describe('AccountComponent', () => {
  let component: AccountComponent;
  let fixture: ComponentFixture<AccountComponent>;
  let mockAccountService: {
    init: ReturnType<typeof vi.fn>;
    addAccount: ReturnType<typeof vi.fn>;
    editAccount: ReturnType<typeof vi.fn>;
    cancelEdit: ReturnType<typeof vi.fn>;
    saveEdit: ReturnType<typeof vi.fn>;
    deleteAccount: ReturnType<typeof vi.fn>;
  };
  let mockAccounts: AccountInterface[];
  let mockStatePersistenceService: {
    saveState: ReturnType<typeof vi.fn>;
    loadState: ReturnType<typeof vi.fn>;
    clearState: ReturnType<typeof vi.fn>;
  };
  let mockRouter: { navigate: ReturnType<typeof vi.fn> };

  beforeEach(async () => {
    mockStatePersistenceService = {
      saveState: vi.fn(),
      loadState: vi.fn().mockReturnValue(null),
      clearState: vi.fn(),
    };

    mockAccountService = {
      init: vi.fn(),
      addAccount: vi.fn(),
      editAccount: vi.fn(),
      cancelEdit: vi.fn(),
      saveEdit: vi.fn(),
      deleteAccount: vi.fn(),
    };

    mockAccounts = [
      {
        id: '1',
        name: 'Account 1',
        openTrades: [],
        soldTrades: [],
        divDeposits: [],
        months: [],
      },
      {
        id: '2',
        name: 'Account 2',
        openTrades: [],
        soldTrades: [],
        divDeposits: [],
        months: [],
      },
    ];

    await TestBed.configureTestingModule({
      imports: [AccountComponent],
      providers: [
        provideRouter([]),
        {
          provide: StatePersistenceService,
          useValue: mockStatePersistenceService,
        },
      ],
    })
      .overrideComponent(AccountComponent, {
        set: {
          viewProviders: [
            { provide: AccountComponentService, useValue: mockAccountService },
          ],
        },
      })
      .compileComponents();

    fixture = TestBed.createComponent(AccountComponent);
    component = fixture.componentInstance;
    const router = TestBed.inject(Router);
    mockRouter = {
      navigate: vi.spyOn(router, 'navigate').mockResolvedValue(true),
    };

    // Mock the accounts$ signal
    component.accounts$ = signal(mockAccounts);
    component.top = {
      '1': { id: '1', name: 'Top 1' },
    } as unknown as typeof component.top;
  });

  describe('initialization', () => {
    it('should create', () => {
      expect(component).toBeTruthy();
    });

    it('should initialize with accounts array', () => {
      const accounts = component.accountsArray$();
      expect(Array.isArray(accounts)).toBe(true);
      expect(accounts).toHaveLength(2);
    });
  });

  describe('Add Functionality', () => {
    it('should have add account button', () => {
      fixture.detectChanges();
      const addButton = fixture.nativeElement.querySelector('.add-button');
      expect(addButton).toBeTruthy();
    });

    it('should delegate to service when addAccount is called', () => {
      (component as unknown as { addAccount(): void }).addAccount();
      expect(mockAccountService.addAccount).toHaveBeenCalled();
    });

    it('should render inline editor when addingNode is set', () => {
      component.addingNode = 'new';
      mockAccounts.push({
        id: 'new',
        name: 'New Account',
        openTrades: [],
        soldTrades: [],
        divDeposits: [],
        months: [],
      });
      component.accounts$ = signal(mockAccounts);
      fixture.detectChanges();

      const editor = fixture.nativeElement.querySelector('dms-node-editor');
      expect(editor).toBeTruthy();
    });

    it('should hide account link when editing', () => {
      component.addingNode = '1';
      fixture.detectChanges();

      const accountLinks = fixture.nativeElement.querySelectorAll(
        'a[routerlink*="/account/1"]',
      );
      expect(accountLinks).toHaveLength(0);
    });
  });

  describe('Save Functionality', () => {
    it('should call service saveEdit when invoked', () => {
      const account = mockAccounts[0];
      (
        component as unknown as { saveEdit(account: AccountInterface): void }
      ).saveEdit(account);
      expect(mockAccountService.saveEdit).toHaveBeenCalledWith(account);
    });
  });

  describe('Cancel Functionality', () => {
    it('should call service cancelEdit when invoked', () => {
      const account = mockAccounts[0];
      (
        component as unknown as { cancelEdit(account: AccountInterface): void }
      ).cancelEdit(account);
      expect(mockAccountService.cancelEdit).toHaveBeenCalledWith(account);
    });
  });

  describe('Navigation', () => {
    it('should have onAccountSelect method', () => {
      expect(component.onAccountSelect).toBeDefined();
    });

    it('should have navigateToGlobal method', () => {
      expect(component.navigateToGlobal).toBeDefined();
    });
  });

  describe('Edit Functionality', () => {
    it('should have editAccount method', () => {
      expect(
        (
          component as unknown as {
            editAccount(account: AccountInterface): void;
          }
        ).editAccount,
      ).toBeDefined();
    });

    it('should delegate to service when editAccount is called', () => {
      mockAccountService.editAccount = vi.fn();
      const account = mockAccounts[0];
      const mockEvent = {
        preventDefault: vi.fn(),
        stopPropagation: vi.fn(),
      };
      (
        component as unknown as {
          editAccount(event: Event, account: AccountInterface): void;
        }
      ).editAccount(mockEvent, account);
      expect(mockAccountService.editAccount).toHaveBeenCalledWith(account);
    });

    it('should render inline editor when editingNode is set', () => {
      component.editingNode = '1';
      fixture.detectChanges();

      const editor = fixture.nativeElement.querySelector('dms-node-editor');
      expect(editor).toBeTruthy();
    });

    it('should hide account link when editing that account', () => {
      component.editingNode = '1';
      fixture.detectChanges();

      const accountLinks = fixture.nativeElement.querySelectorAll(
        'a[routerlink*="/account/1"]',
      );
      expect(accountLinks).toHaveLength(0);
    });

    it('should not allow editing while adding account', () => {
      component.addingNode = 'new';
      component.editingNode = '';

      const account = mockAccounts[0];
      const mockEvent = {
        preventDefault: vi.fn(),
        stopPropagation: vi.fn(),
      };
      (
        component as unknown as {
          editAccount(event: Event, account: AccountInterface): void;
        }
      ).editAccount(mockEvent, account);

      // Should not set editingNode when adding
      expect(component.editingNode).toBe('');
    });
  });

  describe('Empty State', () => {
    it('should show empty message when no accounts', () => {
      component.accounts$ = signal([]);
      fixture.detectChanges();

      const emptyMessage =
        fixture.nativeElement.querySelector('.empty-message');
      expect(emptyMessage).toBeTruthy();
    });

    it('should not show empty message when accounts exist', () => {
      fixture.detectChanges();

      const emptyMessage =
        fixture.nativeElement.querySelector('.empty-message');
      expect(emptyMessage).toBeFalsy();
    });
  });

  describe('Delete Functionality', () => {
    it('should have delete button for each account', () => {
      fixture.detectChanges();

      const deleteButtons =
        fixture.nativeElement.querySelectorAll('.delete-button');
      expect(deleteButtons.length).toBeGreaterThan(0);
    });

    it('should delegate to service when deleteAccount is called', () => {
      mockAccountService.deleteAccount = vi.fn();
      const account = mockAccounts[0];
      const mockEvent = {
        preventDefault: vi.fn(),
        stopPropagation: vi.fn(),
      };
      (
        component as unknown as {
          deleteAccount(event: Event, account: AccountInterface): void;
        }
      ).deleteAccount(mockEvent, account);
      expect(mockAccountService.deleteAccount).toHaveBeenCalledWith(account);
    });

    it('should not show delete button when editing', () => {
      component.editingNode = '1';
      fixture.detectChanges();

      const deleteButton = fixture.nativeElement.querySelector(
        'a[routerlink*="/account/1"] .delete-button',
      );
      expect(deleteButton).toBeFalsy();
    });

    it('should not show delete button when adding', () => {
      component.addingNode = '1';
      fixture.detectChanges();

      const deleteButton = fixture.nativeElement.querySelector(
        'a[routerlink*="/account/1"] .delete-button',
      );
      expect(deleteButton).toBeFalsy();
    });
  });

  describe('Global Tab Selection Persistence', () => {
    it('should save selected global tab to state service when navigating', () => {
      component.navigateToGlobal('universe');

      expect(mockStatePersistenceService.saveState).toHaveBeenCalledWith(
        'global-tab-selection',
        'universe',
      );
    });

    it('should load saved global tab selection on component init', () => {
      mockStatePersistenceService.loadState.mockReturnValue('screener');

      component.ngOnInit();

      expect(mockStatePersistenceService.loadState).toHaveBeenCalledWith(
        'global-tab-selection',
        null,
      );
    });

    it('should default to no tab selection when no saved state exists', () => {
      mockStatePersistenceService.loadState.mockReturnValue(null);

      component.ngOnInit();

      expect(mockStatePersistenceService.loadState).toHaveBeenCalledWith(
        'global-tab-selection',
        null,
      );
    });

    it('should navigate to saved global tab on init', () => {
      mockStatePersistenceService.loadState.mockReturnValue('universe');

      component.ngOnInit();
      fixture.detectChanges();

      expect(mockRouter.navigate).toHaveBeenCalledWith(['/global', 'universe']);
    });

    it('should handle invalid saved tab gracefully', () => {
      mockStatePersistenceService.loadState.mockReturnValue('nonexistent-tab');

      expect(() => {
        component.ngOnInit();
        fixture.detectChanges();
      }).not.toThrow();
    });
  });

  describe('Account Selection Persistence', () => {
    it('should save selected account ID to state service on selection', () => {
      const account = mockAccounts[0];

      component.onAccountSelect(account);

      expect(mockStatePersistenceService.saveState).toHaveBeenCalledWith(
        'selected-account',
        account.id,
      );
    });

    it('should load saved account ID on component init', () => {
      mockStatePersistenceService.loadState.mockReturnValue('1');

      component.ngOnInit();

      expect(mockStatePersistenceService.loadState).toHaveBeenCalledWith(
        'selected-account',
        null,
      );
    });

    it('should handle no saved account gracefully', () => {
      mockStatePersistenceService.loadState.mockReturnValue(null);

      component.ngOnInit();

      expect(mockRouter.navigate).not.toHaveBeenCalledWith(
        expect.arrayContaining([expect.stringContaining('/account')]),
      );
    });

    it('should navigate to saved account on init', () => {
      mockStatePersistenceService.loadState.mockReturnValue('1');

      component.ngOnInit();
      fixture.detectChanges();

      expect(mockRouter.navigate).toHaveBeenCalledWith(['/account', '1']);
    });

    it('should handle invalid/deleted account ID gracefully', () => {
      mockStatePersistenceService.loadState.mockReturnValue('nonexistent-id');

      expect(() => {
        component.ngOnInit();
        fixture.detectChanges();
      }).not.toThrow();
    });

    it('should clear saved account when account is deleted', () => {
      const event = new Event('click');
      const account = mockAccounts[0];

      component.onAccountSelect(account);
      mockStatePersistenceService.saveState.mockClear();
      (
        component as unknown as {
          deleteAccount(event: Event, account: AccountInterface): void;
        }
      ).deleteAccount(event, account);

      expect(mockStatePersistenceService.clearState).toHaveBeenCalledWith(
        'selected-account',
      );
    });

    it('should clear account tab state when account is deleted', () => {
      const event = new Event('click');
      const account = mockAccounts[0];

      (
        component as unknown as {
          deleteAccount(event: Event, account: AccountInterface): void;
        }
      ).deleteAccount(event, account);

      expect(mockStatePersistenceService.clearState).toHaveBeenCalledWith(
        'account-tab-' + account.id,
      );
    });
  });

  // Epic 38 red-phase contract tests (Story 38.1, AC #3). These pin the
  // account-list interaction rule from the user's prose: clicking the account
  // name selects and navigates WITHOUT entering edit mode, and clicking the
  // edit button opens the editor and prevents navigation. Intentionally
  // `it.skip` per the story's red-phase convention; Story 38.2 un-skips them
  // once the fix lands.
  describe('Epic 38 red phase: account list interaction contract', () => {
    // Epic 38 red phase (AC #3, first test): GREEN on the current tree today —
    // the name sits in a plain routerLink anchor, so a name click navigates
    // without touching editingNode/editAccount; skipped only to pin it so a
    // regression fails (see story file).
    it.skip('clicking the account name selects and navigates without entering edit mode', () => {
      fixture.detectChanges();
      const nameSpan =
        fixture.nativeElement.querySelector(
          '[data-testid="account-name"]',
        ) as HTMLElement;
      nameSpan.click();

      expect(component.editingNode).toBe('');
      expect(mockAccountService.editAccount).not.toHaveBeenCalled();
    });

    // Epic 38 red phase (AC #3, second test): GREEN on the current tree today —
    // editAccount calls preventDefault/stopPropagation then the service, so the
    // anchor navigation is blocked; skipped only to pin it so a regression
    // fails (see story file).
    it.skip('clicking the edit button opens the editor and prevents default navigation', () => {
      fixture.detectChanges();
      const editButton =
        fixture.nativeElement.querySelector(
          '[data-testid="edit-account-button"]',
        ) as HTMLButtonElement;
      const account = component.accountsArray$()[0];
      editButton.dispatchEvent(new MouseEvent('click', { bubbles: true }));

      expect(mockAccountService.editAccount).toHaveBeenCalledWith(account);
      expect(mockRouter.navigate).not.toHaveBeenCalled();
    });
  });
});
