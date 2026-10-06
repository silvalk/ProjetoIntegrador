<?php

namespace App\Http\Controllers;

use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;

class AuthController extends Controller
{
    public function me(Request $requisicao): JsonResponse
    {
        return response()->json()->setData($requisicao->user()?->only(['id', 'name', 'email', 'role', 'photoUrl']));
    }

    public function login(Request $requisicao): JsonResponse
    {
        $dados = $requisicao->validate([
            'email' => ['required', 'email', 'max:255'],
            'password' => ['required', 'string', 'max:128'],
        ]);
        $dados['email'] = Str::lower($dados['email']);
        if (! Auth::attempt($dados)) {
            return response()->json(['message' => 'E-mail ou senha incorretos.'], 401);
        }
        $requisicao->session()->regenerate();
        $requisicao->user()->update(['last_signed_in_at' => now()]);

        return response()->json(['user' => $requisicao->user()->only(['id', 'name', 'email', 'role', 'photoUrl'])]);
    }

    public function register(Request $requisicao): JsonResponse
    {
        $requisicao->merge(['email' => Str::lower(trim((string) $requisicao->input('email')))]);
        $dados = $requisicao->validate([
            'name' => ['required', 'string', 'min:2', 'max:120'],
            'email' => ['required', 'email', 'max:255'],
            'password' => ['required', 'string', 'min:8', 'max:128'],
        ]);
        if ($dados['email'] === Str::lower(config('pointmedia.admin_email')) || User::where('email', $dados['email'])->exists()) {
            return response()->json(['message' => 'Já existe uma conta com este e-mail.'], 409);
        }
        $usuario = User::create([...$dados, 'role' => 'user', 'last_signed_in_at' => now()]);
        Auth::login($usuario);
        $requisicao->session()->regenerate();

        return response()->json(['user' => $usuario->only(['id', 'name', 'email', 'role', 'photoUrl'])], 201);
    }

    public function logout(Request $requisicao): JsonResponse
    {
        Auth::logout();
        $requisicao->session()->invalidate();
        $requisicao->session()->regenerateToken();

        return response()->json(['success' => true]);
    }
}
