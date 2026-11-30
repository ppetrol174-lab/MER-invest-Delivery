import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { environment } from '../../../environments/environment';


interface ApiResponse<T> {
  success: boolean;
  data: T;
}

@Injectable({ providedIn: 'root' })
export class ReportService {
  private base = environment.apiUrl;
  constructor(private http: HttpClient) { }






  getTybaDailySales(day?: string): Observable<any[]> {
    const q = day ? `?day=${encodeURIComponent(day)}` : '';

    return this.http
      .get<any>(`${this.base}/api/reports/tayba-daily-sales${q}`)
      .pipe(
        map(res => {
          if (Array.isArray(res)) return res;
          if (res && Array.isArray(res.data)) return res.data;
          return [];
        })
      );
  }







  getStationNotes(from: string, to: string): Observable<any[]> {
    const params = new URLSearchParams({
      from,
      to
    });

    return this.http
      .get<ApiResponse<any[]>>(
        `${this.base}/api/reports/station-notes?${params.toString()}`
      )
      .pipe(
        map(res => Array.isArray(res?.data) ? res.data : [])
      );
  }







  getPetrol95Stations(): Observable<{ facility_name: string }[]> {
    return this.http
      .get<ApiResponse<{ facility_name: string }[]>>(
        `${this.base}/api/reports/petrol95-stations`
      )
      .pipe(
        map(res => res.data)
      );
  }





  getDeviceFuelSales(
    from?: string,
    to?: string,
    device_serial?: string
  ): Observable<any[]> {
    const params: string[] = [];

    if (from) {
      params.push(`from=${encodeURIComponent(from)}`);
    }

    if (to) {
      params.push(`to=${encodeURIComponent(to)}`);
    }

    if (device_serial) {
      params.push(`device_serial=${encodeURIComponent(device_serial)}`);
    }

    const q = params.length ? `?${params.join('&')}` : '';

    return this.http
      .get<ApiResponse<any[]>>(
        `${this.base}/api/reports/device-fuel-sales${q}`
      )
      .pipe(
        map(res => {
          const rows = Array.isArray(res?.data) ? res.data : [];

          return rows.map((row: any) => ({
            ...row,
            session_start: row.session_start ?? row.start_date ?? '',
            session_end: row.session_end ?? row.end_date ?? '',
            device_serial: row.device_serial ?? '',
            product_name: row.product_name ?? '',
            quantity: Number(row.amount ?? row.total_amount ?? row.quantity ?? 0),
          }));
        })
      );
  }







  getPaidDevicesExpiring(from: string, to: string): Observable<any[]> {
    const params = new URLSearchParams({ from, to });

    return this.http
      .get<ApiResponse<any[]>>(
        `${this.base}/api/reports/paid-devices-expiring?${params.toString()}`
      )
      .pipe(map(res => Array.isArray(res?.data) ? res.data : []));
  }







  getGovernmentActiveCardsByEntity(): Observable<any[]> {
    return this.http
      .get<ApiResponse<any[]>>(
        `${this.base}/api/reports/government-active-cards-by-entity`
      )
      .pipe(
        map(res => Array.isArray(res.data) ? res.data : [])
      );
  }





  getCardSales(cardNumber: string, startDate: string, endDate: string): Observable<any[]> {
    const params = new URLSearchParams({
      cardNumber,
      startDate,
      endDate,
    });

    return this.http
      .get<ApiResponse<any[]>>(`${this.base}/api/reports/card-sales?${params.toString()}`)
      .pipe(
        map(res => Array.isArray(res.data) ? res.data : [])
      );
  }







  getGovernmentCardSalesByEntity(startDate: string, endDate: string): Observable<any[]> {
    const params = new URLSearchParams({
      start_date: startDate,
      end_date: endDate,
    });

    return this.http
      .get<ApiResponse<any[]>>(`${this.base}/api/reports/government-card-sales-by-entity?${params.toString()}`)
      .pipe(
        map(res => Array.isArray(res.data) ? res.data : [])
      );
  }












  //dashboard stats
  getGovernmentFacilitiesCount(): Observable<number> {
    return this.http
      .get<ApiResponse<{ government_facilities: number }[]>>(
        `${this.base}/api/reports/government-facilities-count`
      )
      .pipe(
        map(res => {
          const row =
            Array.isArray(res.data) && res.data.length
              ? res.data[0]
              : null;

          return row && typeof row.government_facilities === 'number'
            ? row.government_facilities
            : Number(row?.government_facilities) || 0;
        })
      );
  }






  getPrivateFacilitiesCount(): Observable<number> {
    return this.http
      .get<ApiResponse<{ private_facilities: number }[]>>(
        `${this.base}/api/reports/private-facilities-count`
      )
      .pipe(
        map(res => {
          const row =
            Array.isArray(res.data) && res.data.length
              ? res.data[0]
              : null;

          return row && typeof row.private_facilities === 'number'
            ? row.private_facilities
            : Number(row?.private_facilities) || 0;
        })
      );
  }





  getTaybaFacilitiesCount(): Observable<number> {
    return this.http
      .get<ApiResponse<{ tayba_facilities: number }[]>>(
        `${this.base}/api/reports/tayba-facilities-count`
      )
      .pipe(
        map(res => {
          const row =
            Array.isArray(res.data) && res.data.length
              ? res.data[0]
              : null;

          return row && typeof row.tayba_facilities === 'number'
            ? row.tayba_facilities
            : Number(row?.tayba_facilities) || 0;
        })
      );
  }





  getInteriorStations(): Observable<any[]> {
    return this.http
      .get<ApiResponse<any[]>>(
        `${this.base}/api/reports/interior-stations`
      )
      .pipe(
        map(res => res.data)
      );
  }




  getDefenseStations(): Observable<any[]> {
    return this.http
      .get<ApiResponse<any[]>>(
        `${this.base}/api/reports/defense-stations`
      )
      .pipe(
        map(res => res.data)
      );
  }









  getBenzene95FacilitiesCount(): Observable<number> {
    return this.http
      .get<{ total_facilities: number }>(
        `${this.base}/api/reports/benzene95-facilities-count`
      )
      .pipe(
        map(res => Number(res?.total_facilities ?? 0))
      );
  }






  getPaidDevicesCount(): Observable<number> {
    return this.http
      .get<ApiResponse<{ paid_devices: number }[]>>(
        `${this.base}/api/reports/paid-devices-count`
      )
      .pipe(
        map(res => {
          const row =
            Array.isArray(res.data) && res.data.length
              ? res.data[0]
              : null;

          return row && typeof row.paid_devices === 'number'
            ? row.paid_devices
            : Number(row?.paid_devices) || 0;
        })
      );
  }

  getFreeDevicesCount(): Observable<number> {
    return this.http
      .get<ApiResponse<{ free_devices: number }[]>>(
        `${this.base}/api/reports/free-devices-count`
      )
      .pipe(
        map(res => {
          const row =
            Array.isArray(res.data) && res.data.length
              ? res.data[0]
              : null;

          return row && typeof row.free_devices === 'number'
            ? row.free_devices
            : Number(row?.free_devices) || 0;
        })
      );
  }

  getActiveFacilitiesCount(): Observable<number> {
    return this.http
      .get<ApiResponse<{ active_facilities: number }[]>>(
        `${this.base}/api/reports/active-facilities-count`
      )
      .pipe(
        map(res => {
          const row =
            Array.isArray(res.data) && res.data.length
              ? res.data[0]
              : null;

          return row && typeof row.active_facilities === 'number'
            ? row.active_facilities
            : Number(row?.active_facilities) || 0;
        })
      );
  }




  getDashboardStats(): Observable<any> {
    return this.http
      .get<any>(
        `${this.base}/api/reports/dashboard-stats`
      )
      .pipe(
        map(res => res.data)
      );
  }





















}
