


import { HttpInterceptorFn } from '@angular/common/http';
import { environment } from '../../../environments/environment';

export const authInterceptor: HttpInterceptorFn = (req, next) => {


    if (req.url.startsWith(`${environment.apiUrl}/api/`)) {
        const match = document.cookie
            .split('; ')
            .find(row => row.startsWith('XSRF-TOKEN='));

        const token = match

            ? decodeURIComponent(match.substring('XSRF-TOKEN='.length))
            : null;

        req = req.clone({
            withCredentials: true,
            ...(token ? { setHeaders: { 'X-XSRF-TOKEN': token } } : {})
        });
    }

    return next(req);
};