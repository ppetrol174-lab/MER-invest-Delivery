



import { Component, signal } from '@angular/core';
import { ReportFormComponent } from '../../../../shared/report-form/report-form.component';
import { ReportTableComponent } from '../../../../shared/report-table/report-table.component';
import { ReportService } from '../../../../core/services/report.service';
import { catchError, finalize } from 'rxjs/operators';
import { of } from 'rxjs';

@Component({
  selector: 'app-sales-by-card',
  standalone: true,
  imports: [ReportFormComponent, ReportTableComponent],
  templateUrl: './sales-by-card.component.html',
  styleUrl: './sales-by-card.component.scss'
})
export class SalesByCardComponent {
  readonly title = 'مبيعات حسب البطاقة';
  readonly data = signal<any[]>([]);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  formFields = [
    {
      name: 'cardNumber',
      label: 'رقم البطاقة',
      type: 'text',
      placeholder: 'أدخل رقم البطاقة',
      required: true
    },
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
    const raw = values && typeof values === 'object' ? values : {};
    const cardNumber = String(
      raw['cardNumber'] ?? raw['card_number'] ?? raw['rfid'] ?? raw['RFID'] ?? ''
    ).trim();
    const startDate = String(raw['startDate'] ?? raw['from'] ?? '').trim();

    const endDate = String(raw['endDate'] ?? raw['to'] ?? '').trim();

    if (!cardNumber || !startDate || !endDate) {

      this.loading.set(false);
      return;
    }

    this.loading.set(true);



    this.error.set(null);

    this.reportService.getCardSales(cardNumber, startDate, endDate)
      .pipe(
        catchError(() => {
          this.error.set('تعذر تحميل التقرير من السيرفر');
          this.data.set([]);
          return of(null);
        }),
        finalize(() => this.loading.set(false))
      )
      .subscribe(rows => {

        if (rows === null) {
          return;
        }

        const safeRows = Array.isArray(rows) ? rows : [];

        this.data.set(safeRows);

        this.error.set(null);
      });
  }
}
