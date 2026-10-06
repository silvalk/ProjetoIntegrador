<?php

namespace App\Http\Controllers;

use App\Models\Application;
use App\Models\Job;
use Illuminate\Http\JsonResponse;

class AdminController extends Controller
{
    public function overview(): JsonResponse
    {
        $contagemPorStatus = Application::query()->selectRaw('status, COUNT(*) as total')->groupBy('status')->pluck('total', 'status')->map(fn ($total) => (int) $total)->all();

        return response()->json([
            'openJobs' => Job::where('status', 'published')->count(),
            'totalApplications' => array_sum($contagemPorStatus),
            'activeCandidates' => array_sum(array_intersect_key($contagemPorStatus, array_flip(['received', 'screening', 'interview', 'offer']))),
            'hiredCandidates' => $contagemPorStatus['hired'] ?? 0,
            'statusCounts' => (object) $contagemPorStatus,
            'recentJobs' => Job::withCount(['applications as applicationsCount'])->orderByDesc('updatedAt')->orderByDesc('id')->limit(5)->get(),
        ]);
    }
}
