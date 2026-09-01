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
        $response = $this->getJson('/api/jobs');

        $response->assertOk()
            ->assertJsonCount(7)
            ->assertJsonFragment(['slug' => 'pessoa-desenvolvedora-front-end']);
    }

    public function test_filtra_vagas_por_departamento(): void
    {
        $response = $this->getJson('/api/jobs?department=Tecnologia');

        $response->assertOk();
        $this->assertCount(4, $response->json());
    }

    public function test_exibe_uma_vaga_pelo_slug(): void
    {
        $response = $this->getJson('/api/jobs/pessoa-product-designer');

        $response->assertOk()
            ->assertJsonPath('department', 'Design')
            ->assertJsonPath('status', 'published');
    }
}
