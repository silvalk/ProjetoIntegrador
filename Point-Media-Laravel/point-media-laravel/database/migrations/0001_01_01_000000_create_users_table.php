<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('users', function (Blueprint $tabela) {
            $tabela->id();
            $tabela->string('name', 120);
            $tabela->string('email')->unique();
            $tabela->timestamp('email_verified_at')->nullable();
            $tabela->string('password');
            $tabela->enum('role', ['user', 'admin'])->default('user');
            $tabela->timestamp('last_signed_in_at')->nullable();
            $tabela->rememberToken();
            $tabela->timestamps();
        });
        Schema::create('password_reset_tokens', function (Blueprint $tabela) {
            $tabela->string('email')->primary();
            $tabela->string('token');
            $tabela->timestamp('created_at')->nullable();
        });
        Schema::create('sessions', function (Blueprint $tabela) {
            $tabela->string('id')->primary();
            $tabela->foreignId('user_id')->nullable()->index();
            $tabela->string('ip_address', 45)->nullable();
            $tabela->text('user_agent')->nullable();
            $tabela->longText('payload');
            $tabela->integer('last_activity')->index();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('sessions');
        Schema::dropIfExists('password_reset_tokens');
        Schema::dropIfExists('users');
    }
};
