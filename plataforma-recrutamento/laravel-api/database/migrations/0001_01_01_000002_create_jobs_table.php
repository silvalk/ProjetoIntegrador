<?php

use Illuminate\Database\Migrations\Migration;

return new class extends Migration
{
    /**
     * A tabela `jobs` deste projeto representa vagas de recrutamento.
     * Por isso, a migration padrão de fila do Laravel fica intencionalmente vazia.
     * Se filas forem necessárias no futuro, use outro nome, como `queue_jobs`.
     */
    public function up(): void
    {
        // Não criar a tabela padrão de filas: ela conflitaria com as vagas Point Media.
    }

    public function down(): void
    {
        // Não há tabela de fila criada por esta migration.
    }
};
