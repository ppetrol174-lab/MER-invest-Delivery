<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureDepartmentPasswordVerified
{
    public function handle(Request $request, Closure $next): Response
    {
        if (!$request->session()->get('department_password_verified')) {
            return response()->json([
                'message' => 'غير مسموح لك الدخول'
            ], 403);
        }

        return $next($request);
    }
}