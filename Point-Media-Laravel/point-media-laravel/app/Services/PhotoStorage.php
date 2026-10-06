<?php

namespace App\Services;

use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class PhotoStorage
{
    /** @return array{key: string, mimeType: string} */
    public function store(array $foto, int $usuarioId): array
    {
        $conteudo = base64_decode($foto['base64'], true);
        $imagem = $conteudo !== false ? @getimagesizefromstring($conteudo) : false;
        $formatos = ['image/jpeg' => 'jpg', 'image/png' => 'png', 'image/webp' => 'webp'];
        if ($conteudo === false || strlen($conteudo) !== $foto['size'] || strlen($conteudo) > 2097152
            || ! $imagem || ! isset($formatos[$imagem['mime']]) || $imagem['mime'] !== $foto['mimeType']
            || $imagem[0] > 4096 || $imagem[1] > 4096) {
            throw ValidationException::withMessages(['photo' => 'Envie uma foto JPG, PNG ou WebP válida, de até 2 MB e 4096 pixels por lado.']);
        }
        $chave = 'profile-photos/'.$usuarioId.'/'.Str::uuid().'.'.$formatos[$imagem['mime']];
        Storage::disk('local')->put($chave, $conteudo);

        return ['key' => $chave, 'mimeType' => $imagem['mime']];
    }
}
