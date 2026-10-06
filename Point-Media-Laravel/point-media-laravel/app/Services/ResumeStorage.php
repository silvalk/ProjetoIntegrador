<?php

namespace App\Services;

use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;
use ZipArchive;

class ResumeStorage
{
    /** @return array{key: string, size: int} */
    public function store(array $curriculo, int $usuarioId): array
    {
        $bytes = base64_decode($curriculo['base64'], true);
        if ($bytes === false || strlen($bytes) < 1 || strlen($bytes) > 5242880 || strlen($bytes) !== $curriculo['size']) {
            throw ValidationException::withMessages(['resume' => 'O currículo está inválido ou excede o limite de 5 MB.']);
        }
        $extensao = Str::lower(pathinfo($curriculo['name'], PATHINFO_EXTENSION));
        $valido = match ($curriculo['mimeType']) {
            'application/pdf' => $extensao === 'pdf' && str_starts_with($bytes, '%PDF-'),
            'application/msword' => $extensao === 'doc' && str_starts_with($bytes, "\xD0\xCF\x11\xE0\xA1\xB1\x1A\xE1"),
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document' => $extensao === 'docx' && $this->isWordDocument($bytes),
            default => false,
        };
        if (! $valido) {
            throw ValidationException::withMessages(['resume' => 'Envie um arquivo PDF, DOC ou DOCX válido.']);
        }
        $chave = 'resumes/'.$usuarioId.'/'.Str::uuid().'.'.$extensao;
        Storage::disk(config('pointmedia.resume_disk'))->put($chave, $bytes);

        return ['key' => $chave, 'size' => strlen($bytes)];
    }

    private function isWordDocument(string $bytes): bool
    {
        $arquivoTemporario = tmpfile();
        if ($arquivoTemporario === false) {
            return false;
        }
        try {
            fwrite($arquivoTemporario, $bytes);
            $zip = new ZipArchive;
            if ($zip->open(stream_get_meta_data($arquivoTemporario)['uri']) !== true) {
                return false;
            }
            try {
                return $zip->locateName('[Content_Types].xml') !== false && $zip->locateName('word/document.xml') !== false;
            } finally {
                $zip->close();
            }
        } finally {
            fclose($arquivoTemporario);
        }
    }
}
