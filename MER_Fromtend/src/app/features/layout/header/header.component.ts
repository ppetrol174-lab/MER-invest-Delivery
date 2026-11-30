import { Component, output } from '@angular/core';
import { ProfileMenuComponent } from '../profile-menu/profile-menu.component';

@Component({

  selector: 'app-header',
  standalone: true,
  imports: [ProfileMenuComponent],

  templateUrl: './header.component.html',
  styleUrl: './header.component.scss'
})

export class HeaderComponent {

  readonly toggleSidebar = output<void>();

  toggle(): void {
    this.toggleSidebar.emit();
  }
}
