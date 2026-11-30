import { Injectable, signal, effect } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class ThemeService {
  private readonly STORAGE_KEY = 'theme';

  readonly currentTheme = signal<'default' | 'green'>('default');

  constructor() {
    const stored = localStorage.getItem(this.STORAGE_KEY) as 'default' | 'green' | null;
    const initialTheme = stored === 'green' ? 'green' : 'default';

    this.currentTheme.set(initialTheme);
    localStorage.setItem(this.STORAGE_KEY, initialTheme);

    effect(() => {
      document.body.classList.remove('theme-default', 'theme-green');
      document.body.classList.add(`theme-${this.currentTheme()}`);
    });
  }

  setTheme(theme: 'default' | 'green'): void {


    this.currentTheme.set(theme);

    localStorage.setItem(this.STORAGE_KEY, theme);
  }

  toggleTheme(): void {

    this.setTheme(this.currentTheme() === 'default' ? 'green' : 'default');
  }
}
