<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * O seeder principal delega os dados de demonstração para uma classe específica.
     * Isso deixa claro o que é dado inicial do sistema e facilita sua manutenção.
     */
    public function run(): void
    {
        $this->call(PointMediaDemoSeeder::class);
    }
}
