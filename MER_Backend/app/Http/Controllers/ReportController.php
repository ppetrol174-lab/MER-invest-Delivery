<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Support\Facades\DB;


class ReportController extends Controller
{


//1
     private function normalizeDateInput($value): ?string
    {
        if (empty($value)) {
            return null;
        }

        $value = trim((string) $value);

        if (preg_match('/^\d{4}-\d{2}-\d{2}$/', $value) === 1) {
            return $value;
        }

        if (preg_match('/^\d{4}\/\d{1,2}\/\d{1,2}$/', $value) === 1) {
            $date = \DateTime::createFromFormat('Y/m/d', $value);
            if ($date !== false) {
                return $date->format('Y-m-d');
            }
        }

        $formats = ['d/m/Y', 'd-m-Y', 'd.m.Y', 'm/d/Y', 'm-d-Y', 'm.d.Y', 'd/m/y', 'd-m-y', 'd.m.y'];
        foreach ($formats as $format) {
            $date = \DateTime::createFromFormat($format, $value);
            if ($date === false) {
                continue;
            }

            $errors = $date->getLastErrors();
            if ($errors === false || (is_array($errors) && array_sum($errors) === 0)) {
                return $date->format('Y-m-d');
            }
        }

        if (preg_match('/^(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?$/', $value, $m) === 1) {
            $day = (int) $m[1];
            $month = (int) $m[2];
            $year = isset($m[3]) && $m[3] !== '' ? (int) $m[3] : (int) date('Y');
            if ($year < 100) {
                $year += $year < 50 ? 2000 : 1900;
            }

            $date = \DateTime::createFromFormat('d/m/Y', sprintf('%02d/%02d/%04d', $day, $month, $year));
            if ($date !== false) {
                $errors = $date->getLastErrors();
                if ($errors === false || (is_array($errors) && array_sum($errors) === 0)) {
                    return $date->format('Y-m-d');
                }
            }
        }

        $parsed = strtotime($value);
        if ($parsed !== false) {
            return date('Y-m-d', $parsed);
        }

        return null;
    }





     //2

    public function interiorStations(Request $request)
    {

     $mysql = "SELECT DISTINCT
     f.name_ar AS facility_name,
     fd.facility_type,
     kv.key AS facility_owner,
     fgm.created_at,
     u.username AS executor
     FROM facility_group fg
     JOIN facility_group_mmbr fgm
      ON fg.id = fgm.fac_group_id
      JOIN facility f
      ON f.id = fgm.facility_id
     JOIN facility_details fd
     ON fd.facility_id = f.id
     LEFT JOIN key_value kv
     ON kv.id = fd.owner
     LEFT JOIN user u
     ON u.id = fgm.created_by
     WHERE fg.id = 306;";

        try {
            $mydata = DB::select($mysql);
            $count = count($mydata);

            return response()->json([
                'success' => true,
                'count' => $count,
                'data' => $mydata,
            ]);
       } catch (\Throwable $e) {
       \Log::error('Report error', [
        'exception' => $e,
    ]);

    return response()->json([
        'success' => false,
        'message' => 'حدث خطأ أثناء جلب البيانات.',
    ], 500);
  }
     }




   //3
   public function defenseStations(Request $request)
    {
        $mylistSql = "SELECT DISTINCT
        f.id,
        f.name_ar AS facility_name,
        fd.facility_type,
        kv.key AS facility_owner,
        fgm.created_at,
        fgm.created_by AS created_by,
        u.username AS executor
     FROM facility_group fg
     JOIN facility_group_mmbr fgm
         ON fg.id = fgm.fac_group_id
     JOIN facility f
         ON f.id = fgm.facility_id
     JOIN facility_details fd
         ON fd.facility_id = f.id
     LEFT JOIN key_value kv
         ON kv.id = fd.owner
    LEFT JOIN user u
         ON u.id = fgm.created_by
     WHERE fg.id = 305;";

        try {
            $data = DB::select($mylistSql);
            $total = count($data);

            $activeSql = "SELECT COUNT(DISTINCT f.id) AS active_defense_stations
     FROM facility_group fg
     JOIN facility_group_mmbr fgm
         ON fg.id = fgm.fac_group_id
     JOIN facility f
         ON f.id = fgm.facility_id
     WHERE fg.id = 305
       AND f.is_active = 1;";
            $activeRow = DB::select($activeSql);
            $active = intval($activeRow[0]->active_defense_stations ?? 0);

            return response()->json([
                'success' => true,
                'count' => $total,
                'total' => $total,
                'value' => $total,
                'defense_stations' => $total,
                'total_defense_stations' => $total,
                'active_defense_stations' => $active,
                'data' => $data,
            ]);
        } catch (\Throwable $e) {
        \Log::error('Report error', [
        'exception' => $e,
     ]);

    return response()->json([
        'success' => false,
        'message' => 'حدث خطأ أثناء جلب البيانات.',
      ], 500);
    }
    }




   //4

    public function taybaDailySales(Request $request)
    {
        $startDate = $this->normalizeDateInput($request->query('day', $request->query('date')));

        if (!$startDate) {
            return response()->json([
                'success' => false,
                'message' => 'تاريخ اليوم مطلوب',
            ], 422);
        }


        $mysql = "SELECT
        fs.day,
       f.name_ar AS facility_name,
       ci.name_ar AS city_name,
       p.product_name_ar AS product_name,
       fs.type AS card_type,
        kv.key AS facility_owner,
       SUM(fs.amount) AS total_amount,
        SUM(fs.price) AS total_value,
       SUM(fs.nrows) AS total_transactions
    FROM facility_sales fs
    LEFT JOIN facility f ON f.id = fs.facility_id
    LEFT JOIN facility_details fd ON fd.facility_id = f.id
    LEFT JOIN key_value kv ON kv.id = fd.owner
    LEFT JOIN city ci ON ci.id = fs.city_id
    LEFT JOIN products p ON p.id = fs.product_id
   WHERE fs.day = :start_date
   AND kv.key = 'Taiba'
   GROUP BY
    fs.day,
    f.id,
    f.name_ar,
    ci.name_ar,
    p.id,
    p.product_name_ar,
    fs.type,
    kv.key
   ORDER BY fs.day;";

        try {
            $data = DB::select($mysql, ['start_date' => $startDate]);

            return response()->json([
                'success' => true,
                'data' => $data,
            ]);
                  } catch (\Throwable $e) {
    \Log::error('Report error', [
        'exception' => $e,
    ]);

    return response()->json([
        'success' => false,
        'message' => 'حدث خطأ أثناء جلب البيانات.',
    ], 500);
}
    }



   //5
    public function governmentCardSalesByEntity(Request $request)
    {
        $startDate = $this->normalizeDateInput($request->query('start_date', $request->query('startDate', '')));
        $endDate = $this->normalizeDateInput($request->query('end_date', $request->query('endDate', '')));

        if (!$startDate || !$endDate) {
            return response()->json([
                 'success' => false,
                'message' => 'ادخل تاريخ البداية والنهاية',
            ], 422);
        }

        if ($startDate > $endDate) {
            return response()->json([
                'success' => false,
                  'message' => 'يجب أن يكون تاريخ البداية أصغر أو يساوي تاريخ النهاية',
            ], 422);
        }

        $mysql = "SELECT
    gm.name_ar AS ministry_name,
    ge.name_ar AS entity_name,
    COUNT(DISTINCT filtered.card_id) AS cards_count,
    COUNT(DISTINCT filtered.vehicle_id) AS vehicles_count,
    COUNT(filtered.id) AS sales_count,
    SUM(filtered.amount) AS total_quantity
  FROM (
    SELECT
        gcs.id,
        gcs.card_id,
        gcs.amount,
        gc.vehicle_id
    FROM gov_card_sales gcs
      INNER JOIN gov_card gc ON gc.id = gcs.card_id
    WHERE gcs.created_at >= :start_date
      AND gcs.created_at < DATE_ADD(:end_date, INTERVAL 1 DAY)
      AND gcs.status = 'active'
    ) AS filtered
     INNER JOIN gov_vehicle gv ON gv.id = filtered.vehicle_id
     INNER JOIN gov_entity ge ON ge.id = gv.gov_entity_id
     LEFT JOIN gov_ministries gm ON gm.id = ge.ministry_id
     GROUP BY gm.name_ar, ge.name_ar
    ORDER BY gm.name_ar ASC, total_quantity DESC;";

        try {
            $data = DB::select($mysql, [
                'start_date' => $startDate . ' 00:00:00',
                'end_date' => $endDate,
            ]);

            $rows = array_map(function ($row) {
                return [
                    'ministry_name' => $row->ministry_name ?? null,
                    'entity_name' => $row->entity_name ?? null,
                    'cards_count' => (int) ($row->cards_count ?? 0),
                    'vehicles_count' => (int) ($row->vehicles_count ?? 0),
                    'sales_count' => (int) ($row->sales_count ?? 0),
                    'total_quantity' => (float) ($row->total_quantity ?? 0),
                ];
            }, $data);

            return response()->json([
                'success' => true,
                'start_date' => $startDate,
                'end_date' => $endDate,
                'count' => count($rows),
                'data' => $rows,
            ]);
            } catch (\Throwable $e) {
      \Log::error('Report error', [
        'exception' => $e,
    ]);

    return response()->json([
        'success' => false,
        'message' => 'حدث خطأ أثناء جلب البيانات.',
    ], 500);
}
    }




//6
 public function governmentActiveCardsByEntity(Request $request)
    {
        $mysql = "SELECT
    COALESCE(ge.name_ar, ' اسم الجهة غير متوفر') AS entity_name,
    COUNT(DISTINCT gc.id) AS active_cards
FROM gov_card gc
   LEFT JOIN gov_vehicle gv
    ON gv.id = gc.vehicle_id
  LEFT JOIN gov_entity ge
    ON ge.id = gv.gov_entity_id
  WHERE gc.suspend_status = 'active'
  GROUP BY ge.name_ar
  ORDER BY active_cards DESC;";

        try {
            $data = DB::select($mysql);

            $rows = array_map(function ($row) {
                return [
                    'entity_name' => $row->entity_name ?? null,
                    'active_cards' => (int) ($row->active_cards ?? 0),
                ];
            }, $data);

            return response()->json([
                'success' => true,
                'count' => count($rows),
                'data' => $rows,
            ]);
                  } catch (\Throwable $e) {
    \Log::error('Report error', [
        'exception' => $e,
    ]);

    return response()->json([
        'success' => false,
        'message' => 'حدث خطأ أثناء جلب البيانات.',
    ], 500);
}
    }



    
    //7
    public function cardSales(Request $request)
    {
        $cardNumber = trim((string) ($request->query('cardNumber', $request->query('card_number', $request->query('rfid', '')))));
        $startDate = $this->normalizeDateInput($request->query('startDate', $request->query('from', '')));
        $endDate = $this->normalizeDateInput($request->query('endDate', $request->query('to', '')));

        if ($cardNumber === '' || !$startDate || !$endDate) {
            return response()->json([
                'success' => false,
                'message' => 'رقم البطاقة وتاريخ البدء وتاريخ الانتهاء حقول إلزامية.'
            ], 422);
        }

        $myquery = "
            SELECT
                gc.RFID AS cardNumber,
                gc.id AS cardId,
                gv.plate_number AS vehiclePlate,
                gv.type AS vehicleType,
                ge.name_ar AS entityName,
                COUNT(gcs.id) AS salesCount,
                SUM(gcs.amount) AS totalAmount,
                SUM(gcs.price) AS totalValue,
                MAX(gcs.created_at) AS lastSaleDate
            FROM gov_card gc
            LEFT JOIN gov_vehicle gv ON gv.id = gc.vehicle_id
            LEFT JOIN gov_entity ge ON ge.id = gv.gov_entity_id
            LEFT JOIN gov_card_sales gcs ON gcs.card_id = gc.id
                AND gcs.status = 'active'
                AND gcs.created_at >= :start_date
                AND gcs.created_at < DATE_ADD(:end_date, INTERVAL 1 DAY)
            WHERE gc.RFID = :card_number
               OR gc.id = :card_id_guess
            GROUP BY gc.id, gc.RFID, gv.plate_number, gv.type, ge.name_ar
            ORDER BY lastSaleDate DESC
        ";

        try {
            $numericCardId = is_numeric($cardNumber) ? (int) $cardNumber : 0;
            $data = DB::select($myquery, [
                'card_number' => $cardNumber,
                'card_id_guess' => $numericCardId,
                'start_date' => $startDate . ' 00:00:00',
                'end_date' => $endDate,
            ]);

            $rows = array_map(function ($row) {
                return [
                    'cardId' => $row->cardId ?? null,

                    'cardNumber' => $row->cardNumber ?? null,

                    'vehiclePlate' => $row->vehiclePlate ?? null,

                    'vehicleType' => $row->vehicleType ?? null,

                    'entityName' => $row->entityName ?? null,
                    'salesCount' => (int) ($row->salesCount ?? 0),

                    'totalAmount' => (float) ($row->totalAmount ?? 0),

                    'totalValue' => (float) ($row->totalValue ?? 0),

                    'lastSaleDate' => $row->lastSaleDate ?? null,
                ];
            }, $data);

            return response()->json([
                'success' => true,
                'data' => $rows,
                'count' => count($rows),
            ]);
                } catch (\Throwable $e) {
     \Log::error('Report error', [
        'exception' => $e,
    ]);

    return response()->json([
        'success' => false,
        'message' => 'حدث خطأ أثناء جلب البيانات.',
    ], 500);
}
    }



   //8

    public function petrol95Stations(Request $request)
    {
        $mysql = "SELECT DISTINCT
      f.id,
      f.name_ar AS facility_name
    FROM facility_details fd
     JOIN facility f
     ON f.id = fd.facility_id
     WHERE fd.sell_benzene95 = 1
     ORDER BY f.name_ar;";

        try {
            $data = DB::select($mysql);

            return response()->json([
                'success' => true,
                'data' => $data,
            ]);
                } catch (\Throwable $e) {
        \Log::error('Report error', [
        'exception' => $e,
      ]);

      return response()->json([
        'success' => false,
        'message' => 'حدث خطأ أثناء جلب البيانات.',
    ], 500);
    }
    }









   //9

public function deviceFuelSales(Request $request)
{
    $from = $this->normalizeDateInput(
        $request->query('from', $request->query('startDate', $request->query('start_date', '')))
    );
    $to = $this->normalizeDateInput(
        $request->query('to', $request->query('endDate', $request->query('end_date', '')))
    );


    $deviceSerial = trim((string) (
        $request->query(
            'device_serial',
            $request->query(
                'deviceSerial',
                $request->query('serial_no', '')
            )
        )
    ));

    if (!$from || !$to || $deviceSerial === '') {
        return response()->json([
            'success' => false,
            'message' => 'يرجى إدخال تاريخ البداية وتاريخ النهاية والرقم التسلسلي للجهاز',
        ], 422);
    }

    $to = date('Y-m-d', strtotime($to . ' +1 day'));

    $mysql = "
        SELECT
            d.serial_no AS device_serial,
            s.id AS session_id,
            p.product_name_ar AS product_name,
            SUM(gcs.amount) AS amount,
            s.login_date AS session_start,
            s.logout_date AS session_end
        FROM pos_user_session s

        JOIN devices d
            ON d.id = s.dev_id

        JOIN gov_card_sales gcs
            ON gcs.session_id = s.id
            AND gcs.status = 'active'

        LEFT JOIN products p
            ON p.id = gcs.product_id

        WHERE d.serial_no = :device_serial
          AND s.login_date >= :from
          AND s.login_date < :to

        GROUP BY
            d.serial_no,
            s.id,
            p.product_name_ar,
            s.login_date,
            s.logout_date

        ORDER BY
            s.login_date,
            p.product_name_ar
    ";

    try {
        $data = DB::select($mysql, [
            'device_serial' => $deviceSerial,
            'from' => $from,
            'to' => $to,
        ]);

        $rows = array_map(function ($row) {
            return [
                'device_serial' => $row->device_serial ?? null,
                'session_id' => $row->session_id ?? null,
                'product_name' => $row->product_name ?? null,
                'amount' => (float) ($row->amount ?? 0),
                'total_amount' => (float) ($row->amount ?? 0),
                'session_start' => $row->session_start ?? null,
                'session_end' => $row->session_end ?? null,
            ];
        }, $data);

        return response()->json([
            'success' => true,
            'from' => $from,
            'to' => $to,
            'device_serial' => $deviceSerial,
            'count' => count($rows),
            'total_amount' => array_sum(
                array_map(
                    fn ($row) => (float) ($row['amount'] ?? 0),
                    $rows
                )
            ),

            'data' => $rows,
        ]);

         } catch (\Throwable $e) {
    \Log::error('Report error', [
        'exception' => $e,
    ]);

    return response()->json([
        'success' => false,
        'message' => 'حدث خطأ أثناء جلب البيانات.',
    ], 500);
}


  }





   //10
    private function cardSalesExportRows(string $cardNumber, string $startDate, string $endDate): array
    {
        $Myquery = "
            SELECT
                gc.RFID AS cardNumber,
                gc.id AS cardId,
                gv.plate_number AS vehiclePlate,
                gv.type AS vehicleType,
                ge.name_ar AS entityName,
                COUNT(gcs.id) AS salesCount,
                SUM(gcs.amount) AS totalAmount,
                SUM(gcs.price) AS totalValue,
                MAX(gcs.created_at) AS lastSaleDate
            FROM gov_card gc
            LEFT JOIN gov_vehicle gv ON gv.id = gc.vehicle_id
            LEFT JOIN gov_entity ge ON ge.id = gv.gov_entity_id
            LEFT JOIN gov_card_sales gcs ON gcs.card_id = gc.id
                AND gcs.status = 'active'
                AND gcs.created_at >= :start_date
                AND gcs.created_at < DATE_ADD(:end_date, INTERVAL 1 DAY)
            WHERE gc.RFID = :card_number
               OR gc.id = :card_id_guess
            GROUP BY gc.id, gc.RFID, gv.plate_number, gv.type, ge.name_ar
            ORDER BY lastSaleDate DESC
        ";

        try {
            $cardIdGuess = is_numeric($cardNumber) ? (int) $cardNumber : 0;
            $data = DB::select($Myquery, [
                'card_number' => $cardNumber,
                'card_id_guess' => $cardIdGuess,
                'start_date' => $startDate . ' 00:00:00',
                'end_date' => $endDate,
            ]);

            if (!empty($data)) {

                return array_map(function ($row) {
                    return [

                        'cardId' => $row->cardId ?? null,
                        'cardNumber' => $row->cardNumber ?? null,
                        'vehiclePlate' => $row->vehiclePlate ?? null,
                        'vehicleType' => $row->vehicleType ?? null,
                      'entityName' => $row->entityName ?? null, 
                     'salesCount' => (int) ($row->salesCount ?? 0),
                        'totalAmount' => (float) ($row->totalAmount ?? 0),
                      'totalValue' => (float) ($row->totalValue ?? 0),  

                        'lastSaleDate' => $row->lastSaleDate ?? null,
                    ];
                }, $data);
            }
        } catch (\Throwable $e) {
        }

        return [
           
        ];
    }







  //11
    public function exportPdf(Request $request)
    {
     $reportType = strtolower(trim((string) $request->query('report_type', 'card-sales')));
     $cardNumber = trim((string) ($request->query('cardNumber', $request->query('card_number', $request->query('rfid', '')))));
     $startDate = $this->normalizeDateInput($request->query('startDate', $request->query('from', '')));
     $endDate = $this->normalizeDateInput($request->query('endDate', $request->query('to', '')));

        if ($reportType === 'card-sales') {
            if ($cardNumber === '' || !$startDate || !$endDate) {
                return response()->json([
                    'success' => false,
                    'message' => 'يرجى ادخال رقم البطاقة وتاريخ البدء وتاريخ الانتهاء حقول مطلوبة.',
                ], 422);
            }

            $rows = $this->cardSalesExportRows($cardNumber, $startDate, $endDate);
            $title = 'تقرير مبيعات البطاقات';
            $subtitle = 'البطاقة: ' . $cardNumber . ' | من ' . $startDate . ' إلى ' . $endDate;
            $totalValue = array_sum(array_map(fn ($row) => (float) ($row['totalValue'] ?? 0), $rows));

            $pdf = Pdf::loadView('reports.pdf', [
                'title' => $title,
                'subtitle' => $subtitle,
                'generatedAt' => now()->format('Y-m-d H:i:s'),
                'rows' => $rows,
                'totalRows' => count($rows),
                'totalValue' => $totalValue,
            ]);

         return $pdf->download('card-sales-report-' .
                               $cardNumber . 
                                 '-' . 
                                $startDate .
                                  '-' .
                                 $endDate .

                                 '.pdf');
         }

        return response()->json([

            'success' => false,

            'message' => 'نوع التقرير غير مدعوم',
         ], 422);
    }





   //12
 public function dashboardStats(Request $request)
{
    try {

       // paid
        $paidData = DB::selectOne("
            SELECT COUNT(*) AS total
            FROM devices
            WHERE type = 'paid_pos'
        ");

        $paidDevices = (int) ($paidData->total ?? 0);

        //free

        $freeData = DB::selectOne("
            SELECT COUNT(*) AS total
            FROM devices
            WHERE type = 'free_pos'
        ");

        $freeDevices = (int) ($freeData->total ?? 0);

        // Interior
        $interiorData = DB::selectOne("
            SELECT COUNT(DISTINCT f.id) AS total
            FROM facility_group fg
            JOIN facility_group_mmbr fgm
                ON fg.id = fgm.fac_group_id
            JOIN facility f
                ON f.id = fgm.facility_id
            JOIN facility_details fd
                ON fd.facility_id = f.id
            WHERE fg.id = 306
        ");

        $interiorStations = (int) ($interiorData->total ?? 0);


        // defense
        $defenseData = DB::selectOne("
            SELECT COUNT(DISTINCT f.id) AS total
            FROM facility_group fg
            JOIN facility_group_mmbr fgm
                ON fg.id = fgm.fac_group_id
            JOIN facility f
                ON f.id = fgm.facility_id
            JOIN facility_details fd
                ON fd.facility_id = f.id
            WHERE fg.id = 305
        ");

        $defenseStations = (int) ($defenseData->total ?? 0);


        // active
        $activeData = DB::selectOne("
            SELECT COUNT(*) AS total
            FROM facility
            WHERE is_active = 1
        ");

        $activeFacilities = (int) ($activeData->total ?? 0);

        // government
        $governmentData = DB::selectOne("
            SELECT COUNT(DISTINCT f.id) AS total
            FROM facility f
            JOIN facility_details fd
                ON fd.facility_id = f.id
            WHERE fd.owner=22
        ");

        $governmentFacilities = (int) ($governmentData->total ?? 0);


        // private
        $privateData = DB::selectOne("
            SELECT COUNT(DISTINCT f.id) AS total
            FROM facility f
            JOIN facility_details fd
                ON fd.facility_id = f.id
             WHERE fd.owner=23

        ");

        $privateFacilities = (int) ($privateData->total ?? 0);


         //tayba
        $taybaData = DB::selectOne("
            SELECT COUNT(DISTINCT f.id) AS total
            FROM facility f
            JOIN facility_details fd
                ON fd.facility_id = f.id
           WHERE fd.owner=248

        ");

        $taybaFacilities = (int) ($taybaData->total ?? 0);


        //benzene95

        $benzene95Data = DB::selectOne("
            SELECT COUNT(DISTINCT facility_id) AS total
            FROM facility_details
            WHERE sell_benzene95 = 1
        ");

        $benzene95Facilities = (int) ($benzene95Data->total ?? 0);

        return response()->json([
            'success' => true,

            'data' => [

                'paid_devices' => $paidDevices,

                 'free_devices' => $freeDevices,

                'interior_stations' => $interiorStations,

                  'defense_stations' => $defenseStations,

                'active_facilities' => $activeFacilities,

                'government_facilities' => $governmentFacilities,

                'private_facilities' => $privateFacilities,

                'tayba_facilities' => $taybaFacilities,

                'benzene95_facilities' => $benzene95Facilities,
            ],
        ]);
    } catch (\Throwable $e) {
    \Log::error('Report error', [
        'exception' => $e,
    ]);

    return response()->json([
        'success' => false,
        'message' => 'حدث خطأ أثناء جلب البيانات.',
    ], 500);
}
}




//13
public function stationNotes(Request $request)
{
    $from = $this->normalizeDateInput($request->query('from', ''));
    $to = $this->normalizeDateInput($request->query('to', ''));

    if (!$from || !$to) {
        return response()->json([
            'success' => false,
            'message' => 'يرجى إدخال تاريخ البداية وتاريخ النهاية',
        ], 422);
    }

    if (strtotime($from) > strtotime($to)) {
        return response()->json([
            'success' => false,
            'message' => 'تاريخ البداية يجب أن يسبق تاريخ النهاية',
        ], 422);
    }

    $toExclusive = date('Y-m-d', strtotime($to . ' +1 day'));

    $mysql = "
        SELECT
            h.facility_id AS 'رقم المحطة',
            f.name_ar AS 'اسم المحطة',
            COALESCE(owner.key_ar, 'غير محدد') AS 'مالك المحطة',
            COALESCE(kv.key_ar, 'غير محدد') AS 'نوع الملاحظة',
            h.created_at AS 'تاريخ الإضافة'
        FROM facility_history h
        JOIN facility f
            ON f.id = h.facility_id
        LEFT JOIN facility_details fd
            ON fd.facility_id = f.id
        LEFT JOIN key_value owner
            ON owner.id = fd.owner
        LEFT JOIN key_value kv
            ON kv.id = CAST(
                SUBSTRING_INDEX(
                    SUBSTRING_INDEX(h.new_value, '\"note_type\":\"', -1),
                    '\"', 1
                ) AS UNSIGNED
            )
        WHERE h.entity = 'facility'
          AND h.operation = 'Add facility note'
          AND h.created_at >= :from
          AND h.created_at < :to
        ORDER BY h.created_at DESC
    ";

    try {
        $rows = DB::select($mysql, [
            'from' => $from,
            'to' => $toExclusive,
        ]);

        return response()->json([
            'success' => true,
            'data' => $rows,
        ]);
    } catch (\Throwable $e) {
        \Log::error('Station notes report error', [
            'exception' => $e,
        ]);

        return response()->json([
            'success' => false,
            'message' => 'حدث خطأ أثناء جلب بيانات ملاحظات المحطات.',
        ], 500);
    }
}


//14
public function paidDevicesExpiring(Request $request)
{
    $from = $this->normalizeDateInput($request->query('from', ''));
    $to = $this->normalizeDateInput($request->query('to', ''));

    if (!$from || !$to) {
        return response()->json([
            'success' => false,
            'message' => 'يرجى إدخال تاريخ البداية وتاريخ النهاية',
        ], 422);
    }

    if (strtotime($from) > strtotime($to)) {
        return response()->json([
            'success' => false,
            'message' => 'تاريخ البداية يجب أن يسبق تاريخ النهاية',
        ], 422);
    }

    $toExclusive = date('Y-m-d', strtotime($to . ' +1 day'));

    $mysql = "
        SELECT
            serial_no AS 'رقم الجهاز',
            type AS 'النوعية',
            activate_end AS 'تاريخ نهاية الاشتراك',
            status AS 'الحالة الحالية'
        FROM devices
        WHERE type = 'paid_pos'
          AND status = 'Active'
          AND activate_end >= :from
          AND activate_end < :to
        ORDER BY activate_end ASC
    ";

    try {
        $rows = DB::select($mysql, [
            'from' => $from,
            'to' => $toExclusive,
        ]);

        return response()->json([
            'success' => true,
            'data' => $rows,
        ]);
    } catch (\Throwable $e) {
        \Log::error('Paid devices expiring report error', [
            'exception' => $e,
        ]);

        return response()->json([
            'success' => false,
            'message' => 'حدث خطأ أثناء جلب بيانات الأجهزة المدفوعة',
        ], 500);
    }
}




}













 