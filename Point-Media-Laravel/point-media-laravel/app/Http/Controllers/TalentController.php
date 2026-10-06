<?php

namespace App\Http\Controllers;

use App\Models\Application;
use App\Models\Candidate;
use App\Models\Job;
use App\Models\User;
use App\Services\ApplicationPresenter;
use App\Services\CandidatePresenter;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Throwable;

class TalentController extends Controller
{
    public function index(Request $requisicao, CandidatePresenter $perfis): JsonResponse
    {
        $filtros = $requisicao->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'area' => ['nullable', 'string', 'max:120'],
            'hasResume' => ['nullable', 'boolean'],
            'page' => ['nullable', 'integer', 'min:1'],
        ]);
        $base = Candidate::whereHas('user', fn ($consulta) => $consulta->where('role', 'user'));
        $areas = (clone $base)->select('professionalArea')->distinct()->orderBy('professionalArea')->pluck('professionalArea');
        $consulta = $base->with('user')->withCount(['applications as applicationsCount'])
            ->when($filtros['area'] ?? null, fn ($consulta, $area) => $consulta->where('professionalArea', $area));
        if ($filtros['hasResume'] ?? false) {
            $consulta->whereNotNull('resumeKey');
        }
        if ($busca = trim($filtros['search'] ?? '')) {
            $consulta->where(function ($consulta) use ($busca) {
                foreach (['fullName', 'email', 'professionalArea', 'skills', 'city', 'state'] as $campo) {
                    $consulta->orWhere($campo, 'like', '%'.$busca.'%');
                }
            });
        }
        $pagina = $consulta->orderByDesc('updatedAt')->orderByDesc('id')->paginate(12);

        return response()->json([
            'data' => $pagina->getCollection()->map(fn ($candidato) => $perfis->summary($candidato)),
            'total' => $pagina->total(), 'currentPage' => $pagina->currentPage(),
            'lastPage' => $pagina->lastPage(), 'areas' => $areas,
        ]);
    }

    public function show(Candidate $candidato, CandidatePresenter $perfis, ApplicationPresenter $candidaturas): JsonResponse
    {
        $candidato->load('user')->loadCount(['applications as applicationsCount']);
        abort_unless($candidato->user->role === 'user', 404);

        return response()->json([
            'candidate' => $perfis->summary($candidato),
            'applications' => $candidato->applications()->with('job')->orderByDesc('submittedAt')->orderByDesc('id')
                ->get()->map(fn ($candidatura) => $candidaturas->summary($candidatura)),
        ]);
    }

    public function assign(Request $requisicao, Candidate $candidato, ApplicationPresenter $apresentador): JsonResponse
    {
        $dados = $requisicao->validate([
            'jobId' => ['required', 'integer', 'min:1'],
            'note' => ['nullable', 'string', 'max:1000'],
        ]);
        $chaveCopiada = null;
        $disco = Storage::disk(config('pointmedia.resume_disk'));
        try {
            $candidatura = DB::transaction(function () use ($requisicao, $candidato, $dados, $disco, &$chaveCopiada) {
                User::whereKey($candidato->userId)->where('role', 'user')->lockForUpdate()->firstOrFail();
                $candidato = Candidate::whereKey($candidato->id)->lockForUpdate()->firstOrFail();
                $vaga = Job::whereKey($dados['jobId'])->where('status', 'published')->lockForUpdate()->first();
                abort_unless($vaga, 422, 'Escolha uma vaga publicada para vincular este talento.');
                abort_if(Application::where('candidateId', $candidato->id)->where('jobId', $vaga->id)->exists(), 409, 'Este talento já está vinculado a essa vaga.');
                abort_unless($candidato->resumeKey && $disco->exists($candidato->resumeKey), 422, 'O candidato precisa adicionar um currículo ao perfil antes de ser vinculado a uma vaga.');

                // Cada processo conserva a versão do currículo usada neste vínculo.
                $chaveCopiada = 'resumes/'.$candidato->userId.'/'.Str::uuid().'.'.pathinfo($candidato->resumeKey, PATHINFO_EXTENSION);
                $disco->copy($candidato->resumeKey, $chaveCopiada);
                $candidatura = Application::create([
                    'candidateId' => $candidato->id, 'jobId' => $vaga->id,
                    'status' => 'screening', 'currentStage' => Application::STAGES['screening'],
                    'source' => 'admin', 'createdByUserId' => $requisicao->user()->id,
                    'resumeKey' => $chaveCopiada, 'resumeOriginalName' => $candidato->resumeOriginalName,
                    'resumeMimeType' => $candidato->resumeMimeType, 'resumeSize' => $candidato->resumeSize,
                ]);
                $candidatura->history()->create([
                    'status' => 'screening',
                    'note' => 'Vinculada à vaga pela equipe a partir do banco de talentos.'.(! empty($dados['note']) ? ' '.$dados['note'] : ''),
                    'changedByUserId' => $requisicao->user()->id,
                ]);

                return $candidatura;
            });
        } catch (Throwable $excecao) {
            if ($chaveCopiada) {
                $disco->delete($chaveCopiada);
            }
            throw $excecao;
        }

        return response()->json($apresentador->detail($candidatura), 201);
    }
}
