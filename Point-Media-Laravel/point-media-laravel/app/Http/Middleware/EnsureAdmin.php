<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureAdmin
{
    public function handle(Request $requisicao, Closure $proximo): Response
    {
        abort_unless($requisicao->user()?->role === 'admin', 403, 'Você não tem permissão para acessar o painel administrativo.');

        return $proximo($requisicao);
    }
}
