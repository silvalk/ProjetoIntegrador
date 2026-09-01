<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Cria a tabela de usuários somente quando ela ainda não existir.
     * Assim, o Laravel pode assumir o banco local sem recriar a tabela do projeto hospedado.
     */
    public function up(): void
    {
        if (! Schema::hasTable('users')) {
            Schema::create('users', function (Blueprint $table) {
                $table->id();
                $table->string('openId', 64)->unique();
                $table->text('name')->nullable();
                $table->string('email', 320)->nullable()->unique();
                $table->string('passwordHash', 255)->nullable();
                $table->string('loginMethod', 64)->nullable();
                $table->enum('role', ['user', 'admin'])->default('user');
                $table->timestamp('createdAt')->useCurrent();
                $table->timestamp('updatedAt')->useCurrent()->useCurrentOnUpdate();
                $table->timestamp('lastSignedIn')->useCurrent();
            });
        }

        if (! Schema::hasTable('password_reset_tokens')) {
            Schema::create('password_reset_tokens', function (Blueprint $table) {
                $table->string('email')->primary();
                $table->string('token');
                $table->timestamp('created_at')->nullable();
            });
        }
    }

    public function down(): void
    {
        Schema::dropIfExists('password_reset_tokens');
        // A tabela users pode pertencer à aplicação principal; não a removemos automaticamente.
    }
};
