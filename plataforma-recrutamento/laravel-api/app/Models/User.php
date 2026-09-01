<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    use HasFactory, Notifiable;

    protected $table = 'users';

    public const CREATED_AT = 'createdAt';
    public const UPDATED_AT = 'updatedAt';

    protected $fillable = [
        'openId',
        'name',
        'email',
        'passwordHash',
        'loginMethod',
        'role',
        'lastSignedIn',
    ];

    protected $hidden = ['passwordHash'];

    protected function casts(): array
    {
        return [
            'createdAt' => 'datetime',
            'updatedAt' => 'datetime',
            'lastSignedIn' => 'datetime',
        ];
    }

    /** O Laravel precisa saber que a senha está em passwordHash, não em password. */
    public function getAuthPassword(): string
    {
        return (string) $this->passwordHash;
    }
}
