<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\ReportController;
use App\Http\Controllers\AuthController;
use Illuminate\Session\Middleware\StartSession;

Route::post('/login', [AuthController::class, 'login'])
->middleware([StartSession::class, 'throttle:3,1']);
Route::post('/logout', [AuthController::class, 'logout'])
    ->middleware([StartSession::class, 'auth']);



    
Route::middleware([
    StartSession::class,
    'auth',
    \App\Http\Middleware\EnsureDepartmentPasswordVerified::class
])->group(function () {


Route::get('/user', function (Request $request) {
    return response()->json([
        'user' => $request->user()
    ]);
});


Route::get('/reports/interior-stations', [ReportController::class, 'interiorStations']);

Route::get('/reports/defense-stations', [ReportController::class, 'defenseStations']);


Route::get('/reports/tayba-daily-sales', [ReportController::class, 'taybaDailySales']);

Route::get('/reports/government-card-sales-by-entity', [ReportController::class, 'governmentCardSalesByEntity']);

Route::get('/reports/government-active-cards-by-entity', [ReportController::class, 'governmentActiveCardsByEntity']);

Route::get('/reports/card-sales', [ReportController::class, 'cardSales']);

Route::get('/reports/petrol95-stations', [ReportController::class, 'petrol95Stations']);

Route::get('/reports/device-fuel-sales', [ReportController::class, 'deviceFuelSales']);


Route::get('/reports/device-fuel-sales-report', [ReportController::class, 'deviceFuelSalesReport']);


Route::get('/reports/dashboard-stats', [ReportController::class, 'dashboardStats']);


Route::get('/reports/station-notes', [ReportController::class, 'stationNotes']);

Route::get('/reports/paid-devices-expiring', [ReportController::class, 'paidDevicesExpiring']);
});