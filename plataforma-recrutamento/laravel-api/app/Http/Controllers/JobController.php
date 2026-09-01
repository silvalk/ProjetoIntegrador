<?php

namespace App\Http\Controllers;

use App\Models\Job;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class JobController extends Controller
{
    /**
     * Lista somente vagas publicadas. Os filtros são opcionais para facilitar o estudo
     * de consultas condicionais com Eloquent.
     */
    public function index(Request $request): JsonResponse
    {
        $jobs = Job::query()
            ->where('status', 'published')
            ->when($request->filled('search'), function ($query) use ($request) {
                $term = '%' . $request->string('search')->toString() . '%';
                $query->where(function ($search) use ($term) {
                    $search->where('title', 'like', $term)
                        ->orWhere('department', 'like', $term)
                        ->orWhere('location', 'like', $term);
                });
            })
            ->when($request->filled('department'), fn ($query) => $query->where('department', $request->string('department')->toString()))
            ->orderByDesc('publishedAt')
            ->get();

        return response()->json($jobs);
    }

    /** Retorna uma vaga pública pelo slug, sem expor vagas em rascunho ou pausadas. */
    public function show(string $slug): JsonResponse
    {
        $job = Job::query()
            ->where('slug', $slug)
            ->where('status', 'published')
            ->firstOrFail();

        return response()->json($job);
    }
}
