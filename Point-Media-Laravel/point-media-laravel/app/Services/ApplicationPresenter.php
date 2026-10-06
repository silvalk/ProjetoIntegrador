<?php

namespace App\Services;

use App\Models\Application;

class ApplicationPresenter
{
    public function summary(Application $candidatura): array
    {
        return [
            'id' => $candidatura->id, 'status' => $candidatura->status, 'source' => $candidatura->source,
            'currentStage' => $candidatura->currentStage, 'submittedAt' => $candidatura->submittedAt,
            'resumeOriginalName' => $candidatura->resumeOriginalName,
            'jobId' => $candidatura->jobId, 'jobTitle' => $candidatura->job->title,
            'jobDepartment' => $candidatura->job->department, 'jobLocation' => $candidatura->job->location,
        ];
    }

    public function adminRow(Application $candidatura): array
    {
        $candidato = $candidatura->candidate;

        return [
            'applicationId' => $candidatura->id, 'status' => $candidatura->status, 'source' => $candidatura->source,
            'currentStage' => $candidatura->currentStage, 'submittedAt' => $candidatura->submittedAt,
            'candidateId' => $candidato->id,
            ...$candidato->only(['fullName', 'email', 'city', 'state', 'professionalArea', 'yearsExperience', 'skills']),
            'jobId' => $candidatura->jobId, 'jobTitle' => $candidatura->job->title,
            'department' => $candidatura->job->department,
        ];
    }

    public function detail(Application $candidatura): array
    {
        $candidatura->loadMissing(['candidate', 'job', 'history' => fn ($consulta) => $consulta->orderByDesc('createdAt')->orderByDesc('id')]);

        return [
            ...$this->adminRow($candidatura),
            ...$candidatura->candidate->only(['phone', 'portfolioUrl', 'linkedinUrl', 'availability', 'education', 'courses', 'presentation']),
            'resumeOriginalName' => $candidatura->resumeOriginalName,
            'history' => $candidatura->history->map(fn ($item) => $item->only(['id', 'status', 'note', 'createdAt']))->all(),
        ];
    }
}
