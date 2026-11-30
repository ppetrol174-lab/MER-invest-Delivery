
import { Component, signal } from '@angular/core';


import { ReportTableComponent } from '../../../../shared/report-table/report-table.component';

import { ReportFormComponent } from '../../../../shared/report-form/report-form.component';

import { ReportService } from '../../../../core/services/report.service';

@Component({
  selector: 'app-paid-devices-expiring',
  standalone: true,
  imports: [

    ReportTableComponent,
    ReportFormComponent
  ],
  templateUrl: './PaidDevicesExpiring.component.html',
  styleUrl: './PaidDevicesExpiring.component.scss'
})
export class PaidDevicesExpiringComponent {

  readonly title = 'تقرير انتهاء اشتراكات الأجهزة المدفوعة';

  readonly data = signal<any[]>([]);

  readonly loading = signal(false);

  formFields: any[] = [
    {
      name: 'from',
      label: 'من تاريخ ',
      type: 'date',
      placeholder: 'تاريخ البداية',
      required: true
    },
    {
      name: 'to',
      label: 'إلى تاريخ',
      type: 'date',
      placeholder: 'تاريخ النهاية',
      required: true
    }
  ];

  columns = [

    { key: 'رقم الجهاز', label: 'رقم الجهاز', sortable: true },

    { key: 'النوعية', label: 'النوعية', sortable: true },

    { key: 'تاريخ نهاية الاشتراك', label: 'تاريخ نهاية الاشتراك', sortable: true },


    { key: 'الحالة الحالية', label: 'الحالة الحالية', sortable: true }

  ];

  constructor(private report: ReportService) { }

  load(params: Record<string, any> = {}): void {
    const from = String(params['from'] ?? '').trim();
    const to = String(params['to'] ?? '').trim();

    if (!from || new Date(from) > new Date(to)) {
      this.data.set([]);
      return

        ;
    }

    this.loading.set(true);

    this.report.getPaidDevicesExpiring(from, to).subscribe({
      next: rows => {
        this.data.set(Array.isArray(rows) ? rows : []);
        this.loading.set(false);
      },
      error: err => {
        console.error('PaidDevicesExpiring: request error', err);
        this.data.set([]);
        this.loading.set(false);
      }
    });
  }

  onSubmit(values: Record<string, any>): void {
    this.load(values);
  }
}