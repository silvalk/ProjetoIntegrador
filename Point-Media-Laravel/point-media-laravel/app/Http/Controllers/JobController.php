<?php

namespace App\Http\Controllers;

use App\Http\Requests\JobRequest;
use App\Models\Job;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class JobController extends Controller
{
    public function index(Request $requisicao): JsonResponse
    {
        $filtros = $requisicao->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'department' => ['nullable', 'string', 'max:100'],
            'workplaceType' => ['nullable', Rule::in(['remote', 'hybrid', 'onsite'])],
        ]);
        $vagas = Job::where('status', 'published')
            ->when($filtros['department'] ?? null, fn ($consulta, $valor) => $consulta->where('department', $valor))
            ->when($filtros['workplaceType'] ?? null, fn ($consulta, $valor) => $consulta->where('workplaceType', $valor))
            ->orderByDesc('publishedAt')->orderByDesc('id')->get();
        $busca = Str::lower($filtros['search'] ?? '');
        if ($busca !== '') {
            $vagas = $vagas->filter(fn (Job $vaga) => Str::contains(Str::lower("{$vaga->title} {$vaga->department} {$vaga->location} {$vaga->description}"), $busca))->values();
        }

        return response()->json($vagas);
    }

    public function show(string $slug): JsonResponse
    {
        return response()->json()->setData(Job::where('slug', $slug)->where('status', 'published')->first());
    }

    public function adminIndex(): JsonResponse
    {
        return response()->json(Job::withCount(['applications as applicationsCount'])->orderByDesc('updatedAt')->orderByDesc('id')->get());
    }

    public function adminShow(Job $vaga): JsonResponse
    {
        return response()->json($vaga);
    }

    public function store(JobRequest $requisicao): JsonResponse
    {
        $dados = $requisicao->validated();
        $vaga = Job::create([
            ...$dados,
            'slug' => Str::limit(Str::slug($dados['title']), 120, '').'-'.Str::lower((string) Str::ulid()),
            'createdByUserId' => $requisicao->user()->id,
            'publishedAt' => $dados['status'] === 'published' ? now() : null,
            'closedAt' => $dados['status'] === 'closed' ? now() : null,
        ]);

        return response()->json($vaga, 201);
    }

    public function update(JobRequest $requisicao, Job $vaga): JsonResponse
    {
        $dados = $requisicao->validated();
        $vaga->update([
            ...$dados,
            'publishedAt' => $dados['status'] === 'published' ? ($vaga->publishedAt ?? now()) : $vaga->publishedAt,
            'closedAt' => $dados['status'] === 'closed' ? now() : null,
        ]);

        return response()->json($vaga->fresh());
    }
}
