

import { Component, OnInit, signal } from '@angular/core';


import { ReportTableComponent } from '../../../../shared/report-table/report-table.component';

import { ReportService } from '../../../../core/services/report.service';

interface Petrol95StationRow {

  facility_name: string;
}

@Component({


  selector: 'app-stations-95',

  standalone: true,
  imports: [ReportTableComponent],

  templateUrl: './stations-95.component.html',

  styleUrl: './stations-95.component.scss'

})

export class Stations95Component implements OnInit {
  readonly title = 'محطات التي تبيع بنزين 95';

  readonly data = signal<Petrol95StationRow[]>([]);
  readonly loading = signal(false);
  readonly errorMessage = signal('');
  readonly ben95Count = signal<number | null>(null);


  constructor(private reportService: ReportService) { }

  ngOnInit(): void {
    this.loading.set(true);
    this.errorMessage.set('');

    this.reportService.getPetrol95Stations().subscribe({
      next: (result) => {
        this.ben95Count.set(Array.isArray(result) ? result.length : 0);
        this.data.set(result);

        this.loading.set(false);
      },
      error: (err) => {

        this.loading.set(false);

        this.errorMessage.set(err?.error?.message || 'فشل تحميل البيانات من السيرفر');
        this.data.set([]);
        this.ben95Count.set(0);

      }
    });
  }
}
