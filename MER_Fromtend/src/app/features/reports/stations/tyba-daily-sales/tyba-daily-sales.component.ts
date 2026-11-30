

import { Component, OnInit, signal } from '@angular/core';


import { ReportFormComponent } from '../../../../shared/report-form/report-form.component';

import { ReportTableComponent } from '../../../../shared/report-table/report-table.component';

import { ReportService } from '../../../../core/services/report.service';

import { Subject, of } from 'rxjs';

import { switchMap, tap, catchError } from 'rxjs/operators';

@Component({
  selector: 'app-tyba-daily-sales',

  standalone: true,
  imports: [ReportFormComponent, ReportTableComponent],

  templateUrl: './tyba-daily-sales.component.html',

  styleUrl: './tyba-daily-sales.component.scss'

})
export class TybaDailySalesComponent implements OnInit {

  readonly title = 'مبيعات محطات طيبة خلال اليوم';

  readonly data = signal<any[]>([]);

  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  private request$ = new Subject<string>();

  formFields: any[] = [
    {
      name: 'saleDate',
      label: 'تاريخ البيع',
      type: 'date',
      placeholder: 'اختر تاريخ البيع',
      required: true
    },
  ];

  constructor(private reportService: ReportService) { }

  ngOnInit(): void {

    this.request$.pipe(

      tap((day) => {
        this.loading.set(true); this.error.set(null);

      }),

      switchMap((day) => this.reportService.getTybaDailySales(day).pipe(
        catchError((err) => {
          this.error.set('تعذر تحميل البيانات'); return of(null);
        })
      ))
    ).subscribe((result) => {
      if (result !== null) {
        this.data.set(result as any[]);
      } else {
      }
      this.loading.set(false);
    });
  }

  onSubmit(values: Record<string, any>): void {

    const day = values['saleDate'];

    if (!day) {

      return;

    }
    this.request$.next(day);
  }
}
