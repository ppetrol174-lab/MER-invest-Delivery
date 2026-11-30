import { Component, signal, input, Output, EventEmitter } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { IconsComponent } from '../../../shared/icons/icons.component';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, IconsComponent],
  templateUrl: './sidebar.component.html',
  styleUrl: './sidebar.component.scss'
})
export class SidebarComponent {
  readonly sidebarOpen = input(false);

  @Output() close = new EventEmitter<void>();

  expandedSections = signal<Set<string>>(new Set(['reports']));

  toggleSection(key: string): void {
    this.expandedSections.update(set => {
      const next = new Set(set);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }

  isExpanded(key: string): boolean {
    return this.expandedSections().has(key);
  }

  onClose(): void {
    this.close.emit();
  }
}