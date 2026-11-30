



import { Component, OnInit, signal } from '@angular/core';


import { ReportTableComponent } from '../../../../shared/report-table/report-table.component';


import { ReportService } from '../../../../core/services/report.service';



interface DefenseStationRow {
  facility_name: string;
  facility_type: string;
  facility_owner: string;
  created_at: string;
  executor: string | null;
}







@Component({

  selector: 'app-stations-defense',

  standalone: true,
  imports: [ReportTableComponent],

  templateUrl: './stations-defense.component.html',

  styleUrl: './stations-defense.component.scss'
})



export class StationsDefenseComponent implements OnInit {

  readonly title = 'المحطات - مركبات دفاع';

  readonly data = signal<DefenseStationRow[]>([]);
  readonly loading = signal(false);

  readonly errorMessage = signal('');

  readonly defenseCount = signal<number | null>(null);

  constructor(private reportService: ReportService) { }

  ngOnInit(): void {



    this.loading.set(true);

    this.errorMessage.set('');

    this.reportService.getDefenseStations().subscribe({

      next: (result) => {

        this.data.set(result);

        this.defenseCount.set(Array.isArray(result) ? result.length : 0);

        this.loading.set(false);

      },
      error: (err) => {

        this.loading.set(false);

        this.errorMessage.set(err?.error?.message || 'فشل تحميل البيانات من السرفر');

        this.data.set([]);

        this.defenseCount.set(0);

      }
    });
  }
}
