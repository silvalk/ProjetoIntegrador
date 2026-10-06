<?php

use App\Http\Middleware\EnsureAdmin;
use Illuminate\Auth\AuthenticationException;
use Illuminate\Database\UniqueConstraintViolationException;
use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use Illuminate\Http\Request;
use Illuminate\Validation\ValidationException;
use Symfony\Component\HttpKernel\Exception\HttpException;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(web: __DIR__.'/../routes/web.php', commands: __DIR__.'/../routes/console.php', health: '/up')
    ->withMiddleware(function (Middleware $intermediarios): void {
        $intermediarios->alias(['admin' => EnsureAdmin::class]);
        $intermediarios->redirectGuestsTo('/acesso');
        $intermediarios->trimStrings(except: ['resume.base64']);
    })
    ->withExceptions(function (Exceptions $excecoes): void {
        $excecoes->shouldRenderJsonWhen(fn (Request $requisicao) => $requisicao->is('api/*') || $requisicao->expectsJson());
        $excecoes->render(function (AuthenticationException $excecao, Request $requisicao) {
            if ($requisicao->is('api/*')) {
                return response()->json(['message' => 'Faça login para continuar.'], 401);
            }
        });
        $excecoes->render(function (ValidationException $excecao, Request $requisicao) {
            if ($requisicao->is('api/*')) {
                return response()->json(['message' => collect($excecao->errors())->flatten()->first() ?? 'Verifique os campos informados.', 'errors' => $excecao->errors()], 422);
            }
        });
        $excecoes->render(function (HttpException $excecao, Request $requisicao) {
            if ($requisicao->is('api/*') && in_array($excecao->getStatusCode(), [403, 404, 419, 429], true)) {
                $mensagens = [403 => 'Você não tem permissão para esta operação.', 404 => 'Registro não encontrado.', 419 => 'Sua sessão expirou. Atualize a página e tente novamente.', 429 => 'Muitas tentativas. Aguarde um minuto e tente novamente.'];

                return response()->json(['message' => $mensagens[$excecao->getStatusCode()]], $excecao->getStatusCode(), $excecao->getHeaders());
            }
        });
        $excecoes->render(function (UniqueConstraintViolationException $excecao, Request $requisicao) {
            if ($requisicao->is('api/*')) {
                return response()->json(['message' => 'Este registro já existe.'], 409);
            }
        });
    })->create();
