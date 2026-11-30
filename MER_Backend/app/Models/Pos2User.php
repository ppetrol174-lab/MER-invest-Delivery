<?php

namespace App\Models;

use Illuminate\Foundation\Auth\User as Authenticatable;

class Pos2User extends Authenticatable
{
    protected $table = 'user';

    public $timestamps = false;

    protected $hidden = [
        'password_hash',
        'auth_key',
        'pin_code',
        'password_reset_token',
        'otp',
    ];

    public function getAuthPassword(): string
    {
        return $this->password_hash;
    }
}