

import { Component, OnInit, signal } from '@angular/core';


import { ReportTableComponent } from '../../../../shared/report-table/report-table.component';

import { ReportService } from '../../../../core/services/report.service';





interface InteriorStationRow {
  facility_name: string;
  facility_type: string;
  facility_owner: string;
  created_at: string;
  executor: string | null;
}





@Component({
  selector: 'app-stations-interior',
  standalone: true,
  imports: [ReportTableComponent],
  templateUrl: './stations-interior.component.html',
  styleUrl: './stations-interior.component.scss'
})


export class StationsInteriorComponent implements OnInit {
  readonly title = 'المحطات - مركبات داخلية';
  readonly data = signal<InteriorStationRow[]>([]);

  readonly loading = signal(false);
  readonly errorMessage = signal('');
  readonly interiorCount = signal<number | null>(null);

  constructor(private reportService: ReportService) { }

  ngOnInit(): void {
    this.loading.set(true);
    this.errorMessage.set('');
    this.reportService.getInteriorStations().subscribe({
      next: (result) => {
        this.data.set(result);
        this.interiorCount.set(Array.isArray(result) ? result.length : 0);
        this.loading.set(false);
      },
      error: (err) => {
        this.loading.set(false);
        this.errorMessage.set(err?.error?.message || 'فشل تحميل البيانات من السيرفر');
        this.data.set([]);
        this.interiorCount.set(0);

      }
    });
  }
}
