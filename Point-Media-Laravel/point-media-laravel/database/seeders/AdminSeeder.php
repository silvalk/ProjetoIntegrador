<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;
use RuntimeException;

class AdminSeeder extends Seeder
{
    public function run(): void
    {
        $email = Str::lower(config('pointmedia.admin_email'));
        $usuarioExistente = User::where('email', $email)->first();
        if ($usuarioExistente) {
            if ($usuarioExistente->role !== 'admin') {
                throw new RuntimeException('O e-mail do administrador já pertence a um candidato. Configure outro ADMIN_EMAIL.');
            }

            return;
        }
        $senha = config('pointmedia.admin_password');
        if (! is_string($senha) || strlen($senha) < 8) {
            throw new RuntimeException('Preencha ADMIN_PASSWORD no .env com pelo menos 8 caracteres.');
        }
        User::create([
            'name' => config('pointmedia.admin_name'), 'email' => $email,
            'password' => $senha, 'role' => 'admin',
        ]);
    }
}
