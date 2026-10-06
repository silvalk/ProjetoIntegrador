<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class PlatformSetting extends Model
{
    use HasFactory;

    protected $table = 'platformSettings';

    public const CREATED_AT = null;

    public const UPDATED_AT = 'updatedAt';

    protected $fillable = [
        'id', 'companyName', 'tagline', 'about', 'website', 'contactEmail',
        'contactPhone', 'address', 'privacyUrl',
        'applicationNotificationsEnabled', 'updatedByUserId',
    ];

    protected function casts(): array
    {
        return [
            'applicationNotificationsEnabled' => 'boolean',
            'updatedAt' => 'datetime',
        ];
    }

    public function updatedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'updatedByUserId');
    }
}
