
import { Component, signal } from '@angular/core';


import { ReportTableComponent } from '../../../../shared/report-table/report-table.component';

import { ReportFormComponent } from '../../../../shared/report-form/report-form.component';

import { ReportService } from '../../../../core/services/report.service';


@Component({

  selector: 'app-station-notes',
  standalone: true,
  imports: [ReportTableComponent, ReportFormComponent],
  templateUrl: './Stations.component.html',
  styleUrl: './Stations.component.scss'
})
export class StationNotesComponent {
  readonly title = 'تقرير الشهري للمحطات';
  readonly data = signal<any[]>([]);
  readonly loading = signal(false);

  formFields: any[] = [
    {
      name: 'from',
      label: 'من تاريخ',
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
    { key: 'رقم المحطة', label: 'رقم المحطة', sortable: true },
    { key: 'اسم المحطة', label: 'اسم المحطة', sortable: true },
    { key: 'مالك المحطة', label: 'مالك المحطة', sortable: true },

    { key: 'نوع الملاحظة', label: 'نوع الملاحظة', sortable: true },
    { key: 'تاريخ الإضافة', label: 'تاريخ الإضافة', sortable: true }
  ];

  constructor(private report: ReportService) { }

  load(params: Record<string, any> = {}): void {
    const from = String(params['from'] ?? '').trim();
    const to = String(params['to'] ?? '').trim();

    if (!from || !to || new Date(from) > new Date(to)) {
      this.data.set([]);
      return;
    }

    this.loading.set(true);

    this.report.getStationNotes(from, to).subscribe({
      next: rows => {
        this.data.set(Array.isArray(rows) ? rows : []);
        this.loading.set(false);
      },
      error: err => {
        console.error('StationNotes: request error', err);
        this.data.set([]);
        this.loading.set(false);
      }
    });
  }

  onSubmit(values: Record<string, any>): void {
    this.load(values);
  }
}