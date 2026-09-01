<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Application extends Model
{
    use HasFactory;

    protected $table = 'applications';

    public const CREATED_AT = 'submittedAt';
    public const UPDATED_AT = 'updatedAt';

    protected $fillable = [
        'jobId', 'candidateId', 'status', 'currentStage', 'resumeKey',
        'resumeOriginalName', 'resumeMimeType', 'resumeSize',
    ];

    protected function casts(): array
    {
        return [
            'resumeSize' => 'integer',
            'submittedAt' => 'datetime',
            'updatedAt' => 'datetime',
        ];
    }

    public function job(): BelongsTo
    {
        return $this->belongsTo(Job::class, 'jobId');
    }

    public function candidate(): BelongsTo
    {
        return $this->belongsTo(Candidate::class, 'candidateId');
    }

    public function history(): HasMany
    {
        return $this->hasMany(ApplicationHistory::class, 'applicationId');
    }
}
