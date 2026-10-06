<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\Relations\BelongsTo;
use Illuminate\Database\Eloquent\Relations\HasMany;

class Candidate extends Model
{
    use HasFactory;

    protected $table = 'candidates';

    protected $hidden = ['resumeKey'];

    public const CREATED_AT = 'createdAt';

    public const UPDATED_AT = 'updatedAt';

    protected $fillable = [
        'userId', 'fullName', 'email', 'phone', 'city', 'state',
        'professionalArea', 'yearsExperience', 'skills', 'portfolioUrl',
        'linkedinUrl', 'availability', 'education', 'courses', 'presentation',
        'resumeKey', 'resumeOriginalName', 'resumeMimeType', 'resumeSize',
    ];

    protected function casts(): array
    {
        return [
            'yearsExperience' => 'integer',
            'createdAt' => 'datetime',
            'updatedAt' => 'datetime',
        ];
    }

    public function user(): BelongsTo
    {
        return $this->belongsTo(User::class, 'userId');
    }

    public function applications(): HasMany
    {
        return $this->hasMany(Application::class, 'candidateId');
    }
}
