
import { Component, inject, OnDestroy, signal } from '@angular/core';



import { ReportService } from '../../../core/services/report.service';

import { Subscription } from 'rxjs';

@Component({
  selector: 'app-reports-page',
  standalone: true,
  imports: [],
  templateUrl: './reports-page.component.html',
  styleUrl: './reports-page.component.scss'
})
export class ReportsPageComponent implements OnDestroy {

  private readonly reportService = inject(ReportService);

  private welcomeTimer?: number;
  private dashboardStatsSub?: Subscription;

  stats = [
    { label: 'عدد المحطات الحكومية', value: 0, color: 'primary' },
    { label: 'عدد المحطات الخاصة', value: 0, color: 'warning' },
    { label: 'عدد محطات طيبة', value: 0, color: 'pink' },

    { label: 'عدد المحطات التي تبيع بنزين 95', value: 0, color: 'primary' },
    { label: 'عدد محطات مركبات وزارة الدفاع', value: 0, color: 'warning' },
    { label: 'عدد محطات وقود وزارة الداخلية', value: 0, color: 'green' },
    { label: 'عدد الأجهزة المجانية', value: 0, color: 'blue' },

    { label: 'عدد الأجهزة المدفوعة', value: 0, color: 'green' },
    { label: 'عدد محطات الفعالة', value: 0, color: 'primary' }
  ];
  readonly showWelcome = signal(true);

  constructor() {
    this.welcomeTimer = window.setTimeout(() => {
      this.showWelcome.set(false);
    }, 5000);

    this.dashboardStatsSub = this.reportService.getDashboardStats().subscribe({
      next: (data: any) => {
        this.updateStat(
          'عدد المحطات الحكومية',
          Number(data.government_facilities) || 0
        );

        this.updateStat(
          'عدد المحطات الخاصة',
          Number(data.private_facilities) || 0
        );

        this.updateStat(
          'عدد محطات طيبة',
          Number(data.tayba_facilities) || 0
        );

        this.updateStat(
          'عدد المحطات التي تبيع بنزين 95',
          Number(data.benzene95_facilities) || 0
        );

        this.updateStat(
          'عدد محطات مركبات وزارة الدفاع',
          Number(data.defense_stations) || 0
        );

        this.updateStat(
          'عدد محطات وقود وزارة الداخلية',
          Number(data.interior_stations) || 0
        );

        this.updateStat(
          'عدد الأجهزة المجانية',
          Number(data.free_devices) || 0
        );

        this.updateStat(
          'عدد الأجهزة المدفوعة',
          Number(data.paid_devices) || 0
        );

        this.updateStat(
          'عدد محطات الفعالة',
          Number(data.active_facilities) || 0
        );
      },

      error: (error) => {
        console.error('Dashboard stats error:', error);
      }
    });
  }

  ngOnDestroy(): void {
    if (this.welcomeTimer) {
      window.clearTimeout(this.welcomeTimer);
    }

    if (this.dashboardStatsSub) {
      this.dashboardStatsSub.unsubscribe();
    }
  }



  private updateStat(label: string, value: number): void {
    const stat = (this.stats as any[]).find(
      item => item.label === label
    );

    if (stat) {
      stat.value = value;
    }
  }
}