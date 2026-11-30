
import { Routes } from '@angular/router';

import { LoginComponent } from './features/auth/login/login.component';


import { MainLayoutComponent } from './features/layout/main-layout/main-layout.component';





import { ReportsPageComponent }
    from './features/reports/reports-page/reports-page.component';






import { StationsInteriorComponent }
    from './features/reports/stations/stations-interior/stations-interior.component';

import { StationsDefenseComponent }
    from './features/reports/stations/stations-defense/stations-defense.component';

import { TybaDailySalesComponent }
    from './features/reports/stations/tyba-daily-sales/tyba-daily-sales.component';

import { Stations95Component }
    from './features/reports/stations/stations-95/stations-95.component';





import { DeviceFuelSalesComponent }
    from './features/reports/sales/device-fuel-sales/device-fuel-sales.component';






import { ActiveByEntityComponent }
    from './features/reports/cards/active-by-entity/active-by-entity.component';

import { SalesByCardComponent }
    from './features/reports/cards/sales-by-card/sales-by-card.component';

import { AllCardsSalesPeriodComponent }
    from './features/reports/cards/all-cards-sales-period/all-cards-sales-period.component';








import { AccountComponent }
    from './features/account/account.component';






import { ThemeSettingsComponent }
    from './features/theme-settings/theme-settings.component';







import { AuthGuard }
    from './core/guards/auth.guard';



import { StationNotesComponent }
    from './features/reports/stations/Stations/Stations.component';


import { PaidDevicesExpiringComponent } from './features/reports/sales/paid-devices/PaidDevicesExpiring.component';

export const routes: Routes = [
    { path: 'login', component: LoginComponent },


    {
        path: '',
        component: MainLayoutComponent,
        canActivate: [AuthGuard],
        children: [
            { path: '', redirectTo: 'dashboard', pathMatch: 'full' },

            { path: 'dashboard', component: ReportsPageComponent },

            { path: 'reports/stations-interior', component: StationsInteriorComponent },

            { path: 'reports/stations-defense', component: StationsDefenseComponent },

            { path: 'reports/tyba-daily-sales', component: TybaDailySalesComponent },

            { path: 'reports/stations-95', component: Stations95Component },



            { path: 'reports/device-fuel-sales', component: DeviceFuelSalesComponent },




            { path: 'reports/cards/active-by-entity', component: ActiveByEntityComponent },

            { path: 'reports/cards/sales-by-card', component: SalesByCardComponent },

            { path: 'reports/cards/all-cards-sales-period', component: AllCardsSalesPeriodComponent },




            { path: 'account', component: AccountComponent },

            { path: 'theme', component: ThemeSettingsComponent },
            { path: 'reports/station-notes', component: StationNotesComponent },
            {
                path: 'reports/paid-devices-expiring',
                component: PaidDevicesExpiringComponent
            },
        ]
    },
    { path: '**', redirectTo: 'dashboard' }
];
