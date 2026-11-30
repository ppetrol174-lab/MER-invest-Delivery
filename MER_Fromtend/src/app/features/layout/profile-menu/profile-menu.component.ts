
import { Component, computed, signal } from '@angular/core';


import { AuthService } from '../../../core/services/auth.service';

import { Router } from '@angular/router';

@Component({

  selector: 'app-profile-menu',

  standalone: true,

  imports: [],
  templateUrl: './profile-menu.component.html',
  styleUrl: './profile-menu.component.scss'
})
export class ProfileMenuComponent {

  readonly open = signal(false);

  readonly username = computed(() => this.auth.currentUser()?.username || 'user');

  readonly avatarUrl = computed(() => this.auth.currentUser()?.avatar || '');

  constructor(private auth: AuthService, private router: Router) { }

  toggle(): void {
    this.open.update(v => !v);
  }

  close(): void {
    this.open.set(false);
  }

  onAccount(): void {
    this.close();
    this.router.navigate(['/account']);
  }

  onTheme(): void {
    this.close();
    this.router.navigate(['/theme']);
  }

  onLogout(): void {
    this.close();
    this.auth.logout();
  }
}
