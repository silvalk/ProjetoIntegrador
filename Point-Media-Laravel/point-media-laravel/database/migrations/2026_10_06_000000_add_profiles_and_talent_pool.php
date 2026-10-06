<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('users', function (Blueprint $tabela) {
            $tabela->string('photoKey', 500)->nullable();
            $tabela->string('photoMimeType', 50)->nullable();
        });
        Schema::table('candidates', function (Blueprint $tabela) {
            $tabela->string('resumeKey', 500)->nullable();
            $tabela->string('resumeOriginalName', 180)->nullable();
            $tabela->string('resumeMimeType', 150)->nullable();
            $tabela->unsignedInteger('resumeSize')->nullable();
            $tabela->index('professionalArea');
        });
        Schema::table('applications', function (Blueprint $tabela) {
            $tabela->string('source', 20)->default('candidate');
            $tabela->foreignId('createdByUserId')->nullable()->constrained('users')->nullOnDelete();
        });

        // Aproveita o currículo mais recente dos perfis já cadastrados.
        DB::table('candidates')->orderBy('id')->chunkById(100, function ($candidatos) {
            foreach ($candidatos as $candidato) {
                $candidatura = DB::table('applications')->where('candidateId', $candidato->id)
                    ->orderByDesc('submittedAt')->orderByDesc('id')->first();
                if ($candidatura) {
                    DB::table('candidates')->where('id', $candidato->id)->update([
                        'resumeKey' => $candidatura->resumeKey,
                        'resumeOriginalName' => $candidatura->resumeOriginalName,
                        'resumeMimeType' => $candidatura->resumeMimeType,
                        'resumeSize' => $candidatura->resumeSize,
                    ]);
                }
            }
        });
    }

    public function down(): void
    {
        Schema::table('applications', function (Blueprint $tabela) {
            $tabela->dropConstrainedForeignId('createdByUserId');
            $tabela->dropColumn('source');
        });
        Schema::table('candidates', function (Blueprint $tabela) {
            $tabela->dropIndex(['professionalArea']);
            $tabela->dropColumn(['resumeKey', 'resumeOriginalName', 'resumeMimeType', 'resumeSize']);
        });
        Schema::table('users', fn (Blueprint $tabela) => $tabela->dropColumn(['photoKey', 'photoMimeType']));
    }
};
