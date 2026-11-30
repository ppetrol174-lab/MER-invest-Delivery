<?php

namespace App\Http\Controllers;

use App\Models\Pos2User;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;

class AuthController extends Controller
{
    public function login(Request $request)
    {
        $credentials = $request->validate([
            'username' => ['required', 'string', 'max:255'],
            'password' => ['required', 'string'],
            'department_password' => ['required', 'string'],
        ]);

        $user = Pos2User::where(
            'username',
            $credentials['username']
        )->first();

        if (!$user || !Hash::check(
            $credentials['password'],
            $user->getAuthPassword()
        )) {
            return response()->json([
                'message' => 'بيانات  غير صحيحة'
            ], 401);
        }

        $hash = config('services.investment_password_hash');

        if (!$hash || !Hash::check(
            $credentials['department_password'],
            $hash
        )) {
            return response()->json([
                'message' => 'غير مسموح الدخول '
            ], 401);
        }

        Auth::login($user);

        $request->session()->regenerate();

        $request->session()->put(
            'department_password_verified',
            true
        );

        return response()->json([
            'user' => [
                'id' => $user->id,
                'username' => $user->username,
                'firstName' => $user->first_name,
                'lastName' => $user->last_name,
                'status' => $user->status,
                'permission' => $user->permission,
            ],
        ]);
    }

    public function logout(Request $request)
    {
        Auth::logout();

        $request->session()->invalidate();
        $request->session()->regenerateToken();

        return response()->json([
            'message' => 'تم تسجيل الخروج بنجاح'
        ]);
    }
}