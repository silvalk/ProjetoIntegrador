<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Relations\HasOne;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Illuminate\Notifications\Notifiable;

class User extends Authenticatable
{
    use HasFactory, Notifiable;

    protected $fillable = ['name', 'email', 'password', 'role', 'last_signed_in_at'];

    protected $hidden = ['password', 'remember_token', 'photoKey', 'photoMimeType'];

    protected $appends = ['photoUrl'];

    public function getPhotoUrlAttribute(): ?string
    {
        return $this->photoKey
            ? '/api/users/'.$this->id.'/photo?v='.substr(hash('sha256', $this->photoKey), 0, 12)
            : null;
    }

    protected function casts(): array
    {
        return ['email_verified_at' => 'datetime', 'password' => 'hashed', 'last_signed_in_at' => 'datetime'];
    }

    public function candidate(): HasOne
    {
        return $this->hasOne(Candidate::class, 'userId');
    }
}
