<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Job extends Model
{
    use HasFactory;

    protected $table = 'jobs';

    public const CREATED_AT = 'createdAt';

    public const UPDATED_AT = 'updatedAt';

    protected $fillable = [
        'slug', 'title', 'department', 'location', 'workplaceType',
        'employmentType', 'level', 'salaryRange', 'description',
        'requirements', 'benefits', 'status', 'publishedAt', 'closedAt',
        'createdByUserId',
    ];

    protected function casts(): array
    {
        return [
            'publishedAt' => 'datetime',
            'closedAt' => 'datetime',
            'createdAt' => 'datetime',
            'updatedAt' => 'datetime',
        ];
    }

    public function creator(): BelongsTo
    {
        return $this->belongsTo(User::class, 'createdByUserId');
    }

    public function applications(): HasMany
    {
        return $this->hasMany(Application::class, 'jobId');
    }
}
