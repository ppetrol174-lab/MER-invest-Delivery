

import { Component } from '@angular/core';
import { ThemeService } from '../../core/services/theme.service';

@Component({
  selector: 'app-theme-settings',
  standalone: true,
  templateUrl: './theme-settings.component.html',
  styleUrl: './theme-settings.component.scss'
})
export class ThemeSettingsComponent {
  readonly themes = [
    { id: 'default', name: 'الافتراضي', primary: '#1e60ec', bg: '#f1f5f9' },
    { id: 'green', name: 'الأخضر', primary: '#069467', bg: '#f0fdf4' },
  ];

  constructor(public themeService: ThemeService) { }

  selectTheme(id: string): void {
    this.themeService.setTheme(id as 'default' | 'green');
  }
}
