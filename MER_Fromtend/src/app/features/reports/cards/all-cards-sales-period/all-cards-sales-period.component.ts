

import { Component } from '@angular/core';


import { finalize } from 'rxjs/operators';

import { ReportFormComponent } from '../../../../shared/report-form/report-form.component';

import { ReportTableComponent } from '../../../../shared/report-table/report-table.component';

import { ReportService } from '../../../../core/services/report.service';

@Component({
  selector: 'app-all-cards-sales-period',
  standalone: true,
  imports: [ReportFormComponent, ReportTableComponent],
  templateUrl: './all-cards-sales-period.component.html',
  styleUrl: './all-cards-sales-period.component.scss'
})
export class AllCardsSalesPeriodComponent {
  readonly title = 'مبيعات البطاقات الحكومية لكل جهة';
  data: any[] = [];
  loading = false;
  error: string | null = null;

  formFields = [
    {
      name: 'startDate',
      label: 'تاريخ البداية',
      type: 'date',
      placeholder: 'اختر تاريخ البداية',
      required: true
    },
    {
      name: 'endDate',


      label: 'تاريخ النهاية',


      type: 'date',

      placeholder: 'اختر تاريخ النهاية',

      required: true
    },
  ];

  constructor(private reportService: ReportService) { }

  onSubmit(values: Record<string, any>): void {
    console.log('Submit values:', values);
    const raw = (values && typeof values === 'object') ? values : {};

    const startDate = raw['startDate'] ?? raw['start_date'] ?? raw['from'] ?? '';

    const endDate = raw['endDate'] ?? raw['end_date'] ?? raw['to'] ?? '';

    if (!startDate || !endDate) {
      this.data = [];
      this.loading = false;
      this.error = null;
      return;
    }

    this.loading = true;
    this.error = null;

    this.reportService.getGovernmentCardSalesByEntity(startDate, endDate)



      .pipe(finalize(() => this.loading = false))


      .subscribe({

        next: rows => {
          console.log('API rows:', rows);
          console.log('Before data:', this.data);

          this.data = rows;

          console.log('After data:', this.data);

          if (!rows.length) {
            this.error = 'لا توجد بيانات لهذا النطاق الزمني';
          }
        },


        error: () => {
          this.data = [];
          this.error = 'تعذر تحميل التقرير يرجى التحقق من التواريخ أو الاتصال بالخادم';
        }
      });
  }
}
