import { NO_ERRORS_SCHEMA, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { ThemeService } from '../shared/services/theme.service';
import { ShellComponent } from './shell.component';

describe('ShellComponent', () => {
  let fixture: ComponentFixture<ShellComponent>;
  let mockThemeService: {
    isDarkMode$: ReturnType<typeof signal<boolean>>;
    toggleTheme: ReturnType<typeof vi.fn>;
  };

  beforeEach(async () => {
    mockThemeService = {
      isDarkMode$: signal(false),
      toggleTheme: vi.fn(),
    };

    await TestBed.configureTestingModule({
      imports: [ShellComponent],
      providers: [
        { provide: ThemeService, useValue: mockThemeService },
        provideRouter([]),
      ],
      schemas: [NO_ERRORS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(ShellComponent);
  });

  it.each([
    ['toolbar', 'mat-toolbar'],
    ['theme toggle button', '[aria-label="Toggle theme"]'],
    ['user menu button', '[aria-label="User menu"]'],
    ['splitter with two panels', 'dms-splitter'],
  ])('should render %s', (label, selector) => {
    fixture.detectChanges();
    expect(fixture.nativeElement.querySelector(selector)).toBeTruthy();
  });

});
