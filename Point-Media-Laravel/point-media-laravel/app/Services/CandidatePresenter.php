<?php

namespace App\Services;

use App\Models\Candidate;

class CandidatePresenter
{
    public function summary(Candidate $candidato): array
    {
        $candidato->loadMissing('user');

        return [
            ...$candidato->attributesToArray(),
            'photoUrl' => $candidato->user->photoUrl,
        ];
    }
}
