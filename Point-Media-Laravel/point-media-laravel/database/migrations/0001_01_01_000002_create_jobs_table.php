<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('queue_jobs', function (Blueprint $tabela) {
            $tabela->id();
            $tabela->string('queue')->index();
            $tabela->longText('payload');
            $tabela->unsignedTinyInteger('attempts');
            $tabela->unsignedInteger('reserved_at')->nullable();
            $tabela->unsignedInteger('available_at');
            $tabela->unsignedInteger('created_at');
        });
        Schema::create('failed_jobs', function (Blueprint $tabela) {
            $tabela->id();
            $tabela->string('uuid')->unique();
            $tabela->text('connection');
            $tabela->text('queue');
            $tabela->longText('payload');
            $tabela->longText('exception');
            $tabela->timestamp('failed_at')->useCurrent();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('failed_jobs');
        Schema::dropIfExists('queue_jobs');
    }
};
