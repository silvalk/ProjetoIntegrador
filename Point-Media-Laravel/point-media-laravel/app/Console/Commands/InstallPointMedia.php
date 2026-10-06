<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use Illuminate\Support\Facades\File;

class InstallPointMedia extends Command
{
    protected $signature = 'pointmedia:install';

    protected $description = 'Prepara o banco e cria o administrador e as vagas iniciais, sem apagar registros.';

    public function handle(): int
    {
        if (! config('app.key')) {
            if ($this->call('key:generate', ['--force' => true]) !== self::SUCCESS) {
                return self::FAILURE;
            }
        }
        if (config('database.default') === 'sqlite') {
            $caminho = config('database.connections.sqlite.database');
            if ($caminho !== ':memory:' && ! File::exists($caminho)) {
                File::ensureDirectoryExists(dirname($caminho));
                File::put($caminho, '');
            }
        }
        if ($this->call('migrate', ['--force' => true]) !== self::SUCCESS) {
            return self::FAILURE;
        }
        if ($this->call('db:seed', ['--force' => true]) !== self::SUCCESS) {
            return self::FAILURE;
        }
        $this->info('Instalação concluída. O administrador configurado no .env já pode acessar /acesso.');

        return self::SUCCESS;
    }
}
