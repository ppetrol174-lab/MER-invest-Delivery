

import { Component, OnInit, signal } from '@angular/core';
import { ReportTableComponent } from '../../../../shared/report-table/report-table.component';
import { ReportService } from '../../../../core/services/report.service';




interface ActiveByEntityRow {
  entity_name: string;
  active_cards: number;
}


@Component({
  selector: 'app-active-by-entity',
  standalone: true,
  imports: [ReportTableComponent],
  templateUrl: './active-by-entity.component.html',
  styleUrl: './active-by-entity.component.scss'
})





export class ActiveByEntityComponent implements OnInit {
  readonly title = 'عدد البطاقات الحكومية الفعالة حسب الجهة';

  readonly data = signal<ActiveByEntityRow[]>([]);
  readonly loading = signal(false);
  readonly errorMessage = signal('');
  readonly activeCardsCount = signal<number | null>(null);


  constructor(private reportService: ReportService) { }

  ngOnInit(): void {
    this.loading.set(true);
    this.errorMessage.set('');

    this.reportService.getGovernmentActiveCardsByEntity().subscribe({


      next: (result) => {




        this.activeCardsCount.set(
          Array.isArray(result)
            ? result.reduce((total, row) => total + Number(row.active_cards || 0), 0)
            : 0
        );





        this.data.set(result);

        this.loading.set(false);
      },
      error: (err) => {

        this.loading.set(false);

        this.errorMessage.set(err?.error?.message || 'فشل تحميل البيانات من السيرفر');
        this.data.set([]);
        this.activeCardsCount.set(0);

      }
    });
  }
}
