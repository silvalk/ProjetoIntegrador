<?php

namespace App\Http\Controllers;

use App\Http\Requests\PhotoRequest;
use App\Http\Requests\ProfileRequest;
use App\Models\Application;
use App\Models\Candidate;
use App\Models\User;
use App\Services\ApplicationPresenter;
use App\Services\CandidatePresenter;
use App\Services\PhotoStorage;
use App\Services\ResumeStorage;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\URL;
use Symfony\Component\HttpFoundation\BinaryFileResponse;
use Throwable;

class ProfileController extends Controller
{
    public function show(Request $requisicao, CandidatePresenter $perfis, ApplicationPresenter $candidaturas): JsonResponse
    {
        $candidato = Candidate::with('user')->where('userId', $requisicao->user()->id)->first();

        return response()->json([
            'user' => $requisicao->user()->only(['id', 'name', 'email', 'role', 'photoUrl']),
            'candidate' => $candidato ? $perfis->summary($candidato) : null,
            'applications' => $candidato
                ? $candidato->applications()->with('job')->orderByDesc('submittedAt')->orderByDesc('id')
                    ->get()->map(fn ($candidatura) => $candidaturas->summary($candidatura))
                : [],
        ]);
    }

    public function update(ProfileRequest $requisicao, ResumeStorage $curriculos, CandidatePresenter $perfis, ApplicationPresenter $candidaturas): JsonResponse
    {
        $dados = $requisicao->validated();
        $novaChave = null;
        $chaveAnterior = null;
        try {
            DB::transaction(function () use ($requisicao, $curriculos, $dados, &$novaChave, &$chaveAnterior) {
                $usuario = User::whereKey($requisicao->user()->id)->lockForUpdate()->firstOrFail();
                $candidato = Candidate::where('userId', $usuario->id)->first();
                $chaveAnterior = $candidato?->resumeKey;
                $perfil = collect($dados)->except('resume')->all();
                if (isset($dados['resume'])) {
                    $arquivo = $curriculos->store($dados['resume'], $usuario->id);
                    $novaChave = $arquivo['key'];
                    $perfil = [...$perfil,
                        'resumeKey' => $novaChave,
                        'resumeOriginalName' => basename(str_replace('\\', '/', $dados['resume']['name'])),
                        'resumeMimeType' => $dados['resume']['mimeType'], 'resumeSize' => $arquivo['size'],
                    ];
                }
                Candidate::updateOrCreate(['userId' => $usuario->id], $perfil);
                $usuario->update(['name' => $dados['fullName']]);
                $requisicao->setUserResolver(fn () => $usuario);
            });
        } catch (Throwable $excecao) {
            if ($novaChave) {
                Storage::disk(config('pointmedia.resume_disk'))->delete($novaChave);
            }
            throw $excecao;
        }
        // Currículos usados em candidaturas anteriores continuam preservados.
        if ($novaChave && $chaveAnterior && ! Application::where('resumeKey', $chaveAnterior)->exists()) {
            Storage::disk(config('pointmedia.resume_disk'))->delete($chaveAnterior);
        }

        return $this->show($requisicao, $perfis, $candidaturas);
    }

    public function uploadPhoto(PhotoRequest $requisicao, PhotoStorage $fotos): JsonResponse
    {
        $chave = null;
        $chaveAnterior = null;
        try {
            DB::transaction(function () use ($requisicao, $fotos, &$chave, &$chaveAnterior) {
                $usuario = User::whereKey($requisicao->user()->id)->lockForUpdate()->firstOrFail();
                $chaveAnterior = $usuario->photoKey;
                $foto = $fotos->store($requisicao->validated('photo'), $usuario->id);
                $chave = $foto['key'];
                $usuario->forceFill(['photoKey' => $chave, 'photoMimeType' => $foto['mimeType']])->save();
            });
        } catch (Throwable $excecao) {
            if ($chave) {
                Storage::disk('local')->delete($chave);
            }
            throw $excecao;
        }
        if ($chaveAnterior) {
            Storage::disk('local')->delete($chaveAnterior);
        }

        return response()->json(['user' => $requisicao->user()->fresh()->only(['id', 'name', 'email', 'role', 'photoUrl'])]);
    }

    public function removePhoto(Request $requisicao): JsonResponse
    {
        $chave = DB::transaction(function () use ($requisicao) {
            $usuario = User::whereKey($requisicao->user()->id)->lockForUpdate()->firstOrFail();
            $chave = $usuario->photoKey;
            $usuario->forceFill(['photoKey' => null, 'photoMimeType' => null])->save();

            return $chave;
        });
        if ($chave) {
            Storage::disk('local')->delete($chave);
        }

        return response()->json(['user' => $requisicao->user()->fresh()->only(['id', 'name', 'email', 'role', 'photoUrl'])]);
    }

    public function photo(Request $requisicao, User $usuario): BinaryFileResponse
    {
        abort_unless($requisicao->user()->id === $usuario->id || $requisicao->user()->role === 'admin', 404);
        $disco = Storage::disk('local');
        abort_unless($usuario->photoKey && $disco->exists($usuario->photoKey), 404);

        return response()->file($disco->path($usuario->photoKey), [
            'Content-Type' => $usuario->photoMimeType, 'X-Content-Type-Options' => 'nosniff',
            'Cache-Control' => 'private, max-age=3600',
        ]);
    }

    public function ownResume(Request $requisicao): JsonResponse
    {
        $candidato = Candidate::where('userId', $requisicao->user()->id)->firstOrFail();

        return $this->resumeUrl($requisicao, $candidato);
    }

    public function resumeUrl(Request $requisicao, Candidate $candidato): JsonResponse
    {
        $this->authorizeResume($requisicao, $candidato);
        abort_unless($candidato->resumeKey && Storage::disk(config('pointmedia.resume_disk'))->exists($candidato->resumeKey), 404, 'Este perfil ainda não tem currículo.');

        return response()->json([
            'url' => URL::temporarySignedRoute('talent.resume', now()->addMinutes(5), ['candidato' => $candidato->id], absolute: false),
            'name' => $candidato->resumeOriginalName,
        ]);
    }

    public function download(Request $requisicao, Candidate $candidato): BinaryFileResponse
    {
        $this->authorizeResume($requisicao, $candidato);
        $disco = Storage::disk(config('pointmedia.resume_disk'));
        abort_unless($candidato->resumeKey && $disco->exists($candidato->resumeKey), 404);

        return response()->download($disco->path($candidato->resumeKey), $candidato->resumeOriginalName, [
            'Content-Type' => $candidato->resumeMimeType, 'X-Content-Type-Options' => 'nosniff',
            'Cache-Control' => 'private, no-store',
        ]);
    }

    private function authorizeResume(Request $requisicao, Candidate $candidato): void
    {
        abort_unless($requisicao->user()->role === 'admin' || $candidato->userId === $requisicao->user()->id, 404);
    }
}
