<?php

namespace App\Http\Controllers;

use App\Http\Requests\SettingsRequest;
use App\Models\PlatformSetting;
use Illuminate\Http\JsonResponse;

class SettingsController extends Controller
{
    public function show(): JsonResponse
    {
        $configuracoes = PlatformSetting::find(1);
        $valores = array_replace(config('pointmedia.settings'), $configuracoes?->only(array_keys(config('pointmedia.settings'))) ?? []);

        return response()->json(array_map(fn ($valor) => $valor ?? '', $valores));
    }

    public function update(SettingsRequest $requisicao): JsonResponse
    {
        PlatformSetting::updateOrCreate(['id' => 1], [
            ...$requisicao->validated(), 'updatedByUserId' => $requisicao->user()->id,
        ]);

        return $this->show();
    }
}
