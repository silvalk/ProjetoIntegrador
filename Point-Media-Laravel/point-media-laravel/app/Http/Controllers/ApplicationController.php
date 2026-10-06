<?php

namespace App\Http\Controllers;

use App\Http\Requests\ApplicationRequest;
use App\Models\Application;
use App\Models\Candidate;
use App\Models\Job;
use App\Models\PlatformSetting;
use App\Models\User;
use App\Notifications\NewApplication;
use App\Services\ApplicationPresenter;
use App\Services\ResumeStorage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\URL;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Throwable;

class ApplicationController extends Controller
{
    public function store(ApplicationRequest $requisicao, ResumeStorage $curriculos): JsonResponse
    {
        $dados = $requisicao->validated();
        $chaveArmazenada = null;
        try {
            $candidatura = DB::transaction(function () use ($requisicao, $dados, $curriculos, &$chaveArmazenada) {
                User::whereKey($requisicao->user()->id)->lockForUpdate()->firstOrFail();
                $vaga = Job::whereKey($dados['jobId'])->where('status', 'published')->first();
                abort_unless($vaga, 404, 'Esta vaga não está disponível para candidatura.');
                $candidato = Candidate::where('userId', $requisicao->user()->id)->first();
                if ($candidato && Application::where('jobId', $vaga->id)->where('candidateId', $candidato->id)->exists()) {
                    abort(409, 'Você já se candidatou a esta vaga.');
                }
                $arquivoArmazenado = $curriculos->store($dados['resume'], $requisicao->user()->id);
                $chaveArmazenada = $arquivoArmazenado['key'];
                $candidato = Candidate::updateOrCreate(['userId' => $requisicao->user()->id], [
                    ...collect($dados)->except(['jobId', 'resume'])->all(),
                    'resumeKey' => $chaveArmazenada,
                    'resumeOriginalName' => basename(str_replace('\\', '/', $dados['resume']['name'])),
                    'resumeMimeType' => $dados['resume']['mimeType'], 'resumeSize' => $arquivoArmazenado['size'],
                ]);
                $candidatura = Application::create([
                    'jobId' => $vaga->id, 'candidateId' => $candidato->id,
                    'status' => 'received', 'currentStage' => 'Recebida',
                    'resumeKey' => $chaveArmazenada, 'resumeOriginalName' => basename(str_replace('\\', '/', $dados['resume']['name'])),
                    'resumeMimeType' => $dados['resume']['mimeType'], 'resumeSize' => $arquivoArmazenado['size'],
                ]);
                $candidatura->history()->create([
                    'status' => 'received', 'note' => 'Candidatura enviada pelo candidato.',
                    'changedByUserId' => $requisicao->user()->id,
                ]);

                return $candidatura;
            });
        } catch (Throwable $excecao) {
            if ($chaveArmazenada) {
                Storage::disk(config('pointmedia.resume_disk'))->delete($chaveArmazenada);
            }
            throw $excecao;
        }
        $notificado = false;
        $configuracoes = PlatformSetting::find(1);
        if ($configuracoes?->applicationNotificationsEnabled ?? config('pointmedia.settings.applicationNotificationsEnabled')) {
            try {
                $candidatura->load(['candidate', 'job']);
                $administradores = User::where('role', 'admin')->get();
                if ($administradores->isNotEmpty()) {
                    Notification::send($administradores, new NewApplication($candidatura));
                    $notificado = true;
                }
            } catch (Throwable $excecao) {
                report($excecao);
            }
        }

        return response()->json(['application' => $candidatura->withoutRelations(), 'notified' => $notificado], 201);
    }

    public function mine(Request $requisicao, ApplicationPresenter $apresentador): JsonResponse
    {
        $candidaturas = Application::with('job')->whereHas('candidate', fn ($consulta) => $consulta->where('userId', $requisicao->user()->id))
            ->orderByDesc('submittedAt')->orderByDesc('id')->get();

        return response()->json($candidaturas->map(fn ($candidatura) => $apresentador->summary($candidatura)));
    }

    public function profile(Request $requisicao, ApplicationPresenter $apresentador): JsonResponse
    {
        $candidato = Candidate::where('userId', $requisicao->user()->id)->first();
        if (! $candidato) {
            return response()->json()->setData(null);
        }
        $candidaturas = $candidato->applications()->with('job')->orderByDesc('submittedAt')->orderByDesc('id')->get();

        return response()->json(['candidate' => $candidato, 'applications' => $candidaturas->map(fn ($candidatura) => $apresentador->summary($candidatura))]);
    }

    public function adminIndex(Request $requisicao, ApplicationPresenter $apresentador): JsonResponse
    {
        $filtros = $requisicao->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'status' => ['nullable', Rule::in(array_keys(Application::STAGES))],
            'jobId' => ['nullable', 'integer', 'min:1'],
        ]);
        $candidaturas = Application::with(['candidate', 'job'])
            ->when($filtros['status'] ?? null, fn ($consulta, $valor) => $consulta->where('status', $valor))
            ->when($filtros['jobId'] ?? null, fn ($consulta, $valor) => $consulta->where('jobId', $valor))
            ->orderByDesc('submittedAt')->orderByDesc('id')->get();
        $busca = Str::lower($filtros['search'] ?? '');
        if ($busca !== '') {
            $candidaturas = $candidaturas->filter(function ($candidatura) use ($busca) {
                $candidato = $candidatura->candidate;

                return Str::contains(Str::lower("{$candidato->fullName} {$candidato->email} {$candidato->professionalArea} {$candidato->skills}"), $busca);
            })->values();
        }

        return response()->json($candidaturas->map(fn ($candidatura) => $apresentador->adminRow($candidatura)));
    }

    public function show(Application $candidatura, ApplicationPresenter $apresentador): JsonResponse
    {
        return response()->json($apresentador->detail($candidatura));
    }

    public function updateStatus(Request $requisicao, Application $candidatura, ApplicationPresenter $apresentador): JsonResponse
    {
        $dados = $requisicao->validate([
            'status' => ['required', Rule::in(array_keys(Application::STAGES))],
            'note' => ['nullable', 'string', 'max:1000'],
        ]);
        DB::transaction(function () use ($candidatura, $requisicao, $dados) {
            $candidatura = Application::whereKey($candidatura->id)->lockForUpdate()->firstOrFail();
            $etapa = Application::STAGES[$dados['status']];
            $candidatura->update(['status' => $dados['status'], 'currentStage' => $etapa]);
            $candidatura->history()->create([
                'status' => $dados['status'], 'note' => ($dados['note'] ?? '') ?: 'Status atualizado para '.$etapa.'.',
                'changedByUserId' => $requisicao->user()->id,
            ]);
        });

        return response()->json($apresentador->detail($candidatura->fresh()));
    }

    public function resumeUrl(Request $requisicao, Application $candidatura): JsonResponse
    {
        $this->authorizeResume($requisicao, $candidatura);

        return response()->json([
            'url' => URL::temporarySignedRoute('resume.download', now()->addMinutes(5), ['candidatura' => $candidatura->id], absolute: false),
            'name' => $candidatura->resumeOriginalName,
        ]);
    }

    public function download(Request $requisicao, Application $candidatura): BinaryFileResponse
    {
        $this->authorizeResume($requisicao, $candidatura);
        $disco = Storage::disk(config('pointmedia.resume_disk'));
        abort_unless($disco->exists($candidatura->resumeKey), 404, 'Currículo não encontrado.');

        return response()->download($disco->path($candidatura->resumeKey), $candidatura->resumeOriginalName, [
            'Content-Type' => $candidatura->resumeMimeType,
            'X-Content-Type-Options' => 'nosniff',
            'Cache-Control' => 'private, no-store',
        ]);
    }

    private function authorizeResume(Request $requisicao, Application $candidatura): void
    {
        abort_unless($requisicao->user()->role === 'admin' || $candidatura->candidate->userId === $requisicao->user()->id, 404, 'Candidatura não encontrada.');
    }
}
