<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;

class ApplicationHistory extends Model
{
    use HasFactory;

    protected $table = 'applicationHistory';

    public const CREATED_AT = 'createdAt';

    public const UPDATED_AT = null;

    protected $fillable = ['applicationId', 'status', 'note', 'changedByUserId'];

    protected function casts(): array
    {
        return ['createdAt' => 'datetime'];
    }

    public function application(): BelongsTo
    {
        return $this->belongsTo(Application::class, 'applicationId');
    }

    public function changedBy(): BelongsTo
    {
        return $this->belongsTo(User::class, 'changedByUserId');
    }
}
