
import { Component, signal } from '@angular/core';


import { ReportTableComponent } from '../../../../shared/report-table/report-table.component';

import { ReportFormComponent } from '../../../../shared/report-form/report-form.component';

import { ReportService } from '../../../../core/services/report.service';

@Component({

  selector: 'app-device-fuel-sales',

  standalone: true,

  imports: [ReportTableComponent, ReportFormComponent],

  templateUrl: './device-fuel-sales.component.html',

  styleUrl: './device-fuel-sales.component.scss'

})






export class DeviceFuelSalesComponent {

  readonly title = 'كمية مبيعات جهاز من الوقود';
  readonly data = signal<any[]>([]);
  readonly loading = signal(false);

  formFields: any[] = [

    {
      name: 'device_serial',
      label: 'رقم الجهاز',
      type: 'text',
      placeholder: 'أدخل رقم الجهاز',
      required: true
    },

    {
      name: 'from', label: 'من تاريخ',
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
    },
  ];

  columns = [
    { key: 'session_start', label: 'تاريخ البداية', sortable: true },

    { key: 'session_end', label: 'تاريخ النهاية', sortable: true },

    { key: 'device_serial', label: 'اسم الجهاز', sortable: true },

    { key: 'product_name', label: 'اسم المادة', sortable: true },

    { key: 'quantity', label: 'الكمية', sortable: true },
  ];

  constructor(private report: ReportService) { }



  load(params: Record<string, any> = {}): void {

    this.loading.set(true);

    const from = String(params['from'] ?? '').trim() || undefined;

    const to = String(params['to'] ?? '').trim() || undefined;

    const device_serial = String(params['device_serial'] ?? '').trim() || undefined;

    console.log('DeviceFuelSales: load called with params=', params);
    if (!device_serial) {

      console.warn('DeviceFuelSales: device_serial is required, aborting load');
      this.data.set([]);

      this.loading.set(false);

      return;
    }

    if (!from || !to) {
      console.warn('DeviceFuelSales: تاريخ  البدء والانتهاء  مطلوب ');
      this.data.set([]);

      this.loading.set(false);

      return;
    }

    if (new Date(from) > new Date(to)) {
      console.warn('DeviceFuelSales: تاريخ  البدء والانتهاء  مطلوب ');
      this.data.set([]);
      this.loading.set(false);
      return;
    }

    console.log('DeviceFuelSales: Calling the API using ', { from, to, device_serial });

    this.report.getDeviceFuelSales(from, to, device_serial).subscribe({
      next: d => {

        const rows = Array.isArray(d) ? d : [];

        console.log('DeviceFuelSales: received', rows);

        this.data.set(rows);

        this.loading.set(false);
      },
      error: (err) => {
        console.error('DeviceFuelSales: request error', err);

        this.data.set([]);

        this.loading.set(false);
      }
    });
  }

  onSubmit(values: Record<string, any>): void {
    this.load(values);

  }
}
