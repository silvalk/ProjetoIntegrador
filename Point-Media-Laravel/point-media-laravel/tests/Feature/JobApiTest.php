<?php

namespace Tests\Feature;

use Database\Seeders\PointMediaDemoSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class JobApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(PointMediaDemoSeeder::class);
    }

    public function test_lista_vagas_publicadas(): void
    {
        $resposta = $this->getJson('/api/jobs');

        $resposta->assertOk()
            ->assertJsonCount(7)
            ->assertJsonFragment(['slug' => 'pessoa-desenvolvedora-front-end']);
    }

    public function test_filtra_vagas_por_departamento(): void
    {
        $resposta = $this->getJson('/api/jobs?department=Tecnologia');

        $resposta->assertOk();
        $this->assertCount(4, $resposta->json());
    }

    public function test_exibe_uma_vaga_pelo_slug(): void
    {
        $resposta = $this->getJson('/api/jobs/pessoa-product-designer');

        $resposta->assertOk()
            ->assertJsonPath('department', 'Design')
            ->assertJsonPath('status', 'published');
    }
}
