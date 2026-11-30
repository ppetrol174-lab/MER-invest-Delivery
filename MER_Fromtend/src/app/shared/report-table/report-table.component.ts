

import { Component, input, signal, computed } from '@angular/core';
import { IconsComponent } from '../icons/icons.component';

export interface Column {
  key: string;
  label: string;
  sortable?: boolean;
}

@Component({
  selector: 'app-report-table',
  standalone: true,
  imports: [IconsComponent],
  templateUrl: './report-table.component.html',
  styleUrl: './report-table.component.scss'
})


export class ReportTableComponent {
  readonly columns = input.required<Column[]>();
  readonly data = input.required<any[]>();
  readonly loading = input(false);
  readonly emptyMessage = input('لا توجد بيانات');
  readonly pageSize = input(10);
  readonly showSearch = input(true);
  readonly showExport = input(true);
  readonly showSerial = input(true);
  readonly exportFileName = input('report');
  readonly rowActionHandlers = input<{
    onEdit?: (row: any) => void;
    onDelete?: (row: any) => void;
  } | null>(null);

  readonly searchQuery = signal('');
  readonly currentPage = signal(1);


  readonly filteredData = computed(() => {
    const query = this.searchQuery().trim().toLowerCase();
    const source = this.data();

    if (!query) {
      return source;
    }
    return source.filter((row) => {
      return Object.values(row).some((value) => {
        return String(value ?? '').toLowerCase().includes(query);
      });
    });
  });



  readonly paginatedData = computed(() => {
    const start = (this.currentPage() - 1) * this.pageSize();
    return this.filteredData().slice(start, start + this.pageSize());
  });

  readonly totalPages = computed(() => {
    return Math.max(1, Math.ceil(this.filteredData().length / this.pageSize()));
  });



  goToPage(page: number): void {
    if (page >= 1 && page <= this.totalPages()) {
      this.currentPage.set(page);
    }
  }

  onSearch(query: string): void {
    this.searchQuery.set(query);
    this.currentPage.set(1);
  }

  exportExcel(): void {
    const data = this.filteredData();
    if (!data || data.length === 0) {
      alert('لا توجد بيانات للتصدير');
      return;
    }

    const cols = this.columns();
    const keys = cols.map(c => c.key);
    const headers = cols.map(c => c.label);

    const delim = '\t';

    const escapeCell = (v: any) => {
      if (v === null || v === undefined) return '';
      let s = String(v);
      s = s.replace(/\t/g, ' ').replace(/\r?\n/g, ' ');
      s = s.replace(/"/g, '""');
      return `"${s}"`;
    };

    const rows = data.map(row => keys.map(k => escapeCell(row[k])).join(delim));
    const tsv = '\uFEFF' + headers.map(h => escapeCell(h)).join(delim) + '\r\n' + rows.join('\r\n');

    const blob = new Blob([tsv], { type: 'application/vnd.ms-excel;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${this.exportFileName()}.xls`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
  }

  exportPdf(): void {
    const data = this.filteredData();
    if (!data || data.length === 0) {
      alert('لا توجد بيانات للتصدير');
      return;
    }

    const cols = this.columns();
    const keys = cols.map(c => c.key);
    const headers = cols.map(c => c.label);

    const escapeHtml = (value: unknown): string => {
      if (value === null || value === undefined) {
        return '';
      }

      return String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');
    };

    const rows = data.map((row) => {
      return `<tr>${keys.map((key) => `<td>${escapeHtml(row[key])}</td>`).join('')}</tr>`;
    }).join('');

    const printWindow = window.open('', '_blank', 'width=900,height=700');
    if (!printWindow) {
      alert('تم حظر نافذة التصدير يرجى السماح بالنوافذ المنبثقة');
      return;
    }

    const html = `
      <!DOCTYPE html>
      <html lang="ar" dir="rtl">
        <head>
          <meta charset="UTF-8" />
          <title>${this.exportFileName()}</title>
          <style>
            @page {
              size: A4 landscape;
              margin: 12mm;
            }

            html, body {
              margin: 0;
              padding: 0;
              font-family: Arial, sans-serif;
              color: #111827;
              background: #fff;
            }

            body {
              padding: 12px;
            }

            h1 {
              text-align: center;
              margin: 0 0 12px;
              font-size: 22px;
            }

            .pdf-table-wrap {
              width: 100%;
              overflow: visible;
            }

            table {
              width: 100%;
              border-collapse: collapse;
              table-layout: auto;
              font-size: 11px;
              line-height: 1.2;
            }

            th, td {
              border: 1px solid #d1d5db;
              padding: 6px 8px;
              text-align: center;
              vertical-align: middle;
              white-space: nowrap;
              word-break: keep-all;
            }

            th {
              background: #f3f4f6;
              font-weight: 700;
            }

            tbody tr:nth-child(even) {
              background: #fafafa;
            }

            @media print {
              body {
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
              }
            }
          </style>
        </head>
        <body>
          <h1>${this.exportFileName()}</h1>
          <div class="pdf-table-wrap">
            <table>
              <thead>
                <tr>${headers.map((header) => `<th>${escapeHtml(header)}</th>`).join('')}</tr>
              </thead>
              <tbody>${rows}</tbody>
            </table>
          </div>
        </body>
      </html>
    `;

    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.focus();
    printWindow.print();
  }
}
