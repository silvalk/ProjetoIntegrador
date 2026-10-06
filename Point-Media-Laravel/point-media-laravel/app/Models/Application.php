<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Application extends Model
{
    use HasFactory;

    public const STAGES = ['received' => 'Recebida', 'screening' => 'Triagem', 'interview' => 'Entrevista', 'offer' => 'Proposta', 'hired' => 'Contratação', 'rejected' => 'Encerrada', 'withdrawn' => 'Cancelada'];

    protected $hidden = ['resumeKey'];

    protected $table = 'applications';

    public const CREATED_AT = 'submittedAt';

    public const UPDATED_AT = 'updatedAt';

    protected $fillable = [
        'jobId', 'candidateId', 'status', 'currentStage', 'resumeKey',
        'resumeOriginalName', 'resumeMimeType', 'resumeSize', 'source', 'createdByUserId',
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
