<?php

namespace Tests\Feature;

use App\Models\Application;
use App\Models\Candidate;
use App\Models\Job;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\URL;
use Tests\TestCase;

class TalentPoolTest extends TestCase
{
    use LazilyRefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        Storage::fake('local');
    }

    public function test_perfil_e_curriculo_entram_no_banco_sem_candidatura(): void
    {
        [$usuario, $candidato] = $this->criarPerfil();
        $this->assertDatabaseCount('applications', 0);
        $this->assertDatabaseCount('candidates', 1);
        Storage::disk('local')->assertExists($candidato->resumeKey);

        $this->actingAs(User::factory()->create(['role' => 'admin']))
            ->getJson('/api/admin/talents')->assertOk()->assertJsonPath('total', 1)
            ->assertJsonPath('data.0.fullName', 'Ana Talento')->assertJsonPath('data.0.applicationsCount', 0)
            ->assertJsonMissingPath('data.0.resumeKey');

        $this->getJson('/api/admin/talents/'.$candidato->id)->assertOk()
            ->assertJsonPath('candidate.userId', $usuario->id)->assertJsonCount(0, 'applications');
    }

    public function test_perfil_pode_ser_salvo_sem_curriculo_e_atualizado_sem_duplicar(): void
    {
        [$usuario, $candidato] = $this->criarPerfil(false);
        $dados = $this->dadosPerfil();
        $dados['fullName'] = 'Ana Atualizada';

        $this->actingAs($usuario)->putJson('/api/profile', $dados)->assertOk()
            ->assertJsonPath('candidate.fullName', 'Ana Atualizada')->assertJsonPath('candidate.resumeOriginalName', null);
        $this->assertDatabaseCount('candidates', 1);
        $this->assertDatabaseCount('applications', 0);
        $this->assertSame('Ana Atualizada', $usuario->fresh()->name);
        $this->getJson('/api/profile/resume')->assertNotFound();
    }

    public function test_perfil_nao_permite_modificar_outro_usuario_ou_injetar_chaves(): void
    {
        $usuario = User::factory()->create();
        $outro = User::factory()->create();
        $dados = [...$this->dadosPerfil(), 'userId' => $outro->id, 'resumeKey' => 'arquivo-de-outro', 'role' => 'admin'];

        $this->actingAs($usuario)->putJson('/api/profile', $dados)->assertOk()
            ->assertJsonPath('candidate.userId', $usuario->id)->assertJsonPath('user.role', 'user')
            ->assertJsonMissingPath('candidate.resumeKey');
        $this->assertNull(Candidate::firstOrFail()->resumeKey);
        $this->assertDatabaseMissing('candidates', ['userId' => $outro->id]);
    }

    public function test_perfil_incompleto_ou_curriculo_falsificado_nao_persiste(): void
    {
        $this->actingAs(User::factory()->create())->putJson('/api/profile', [])
            ->assertUnprocessable()->assertJsonValidationErrors(['fullName', 'presentation']);
        $dados = [...$this->dadosPerfil(), 'resume' => [
            'name' => 'curriculo.pdf', 'mimeType' => 'application/pdf', 'size' => 6, 'base64' => base64_encode('falso!'),
        ]];
        $this->putJson('/api/profile', $dados)->assertUnprocessable();
        $this->assertDatabaseCount('candidates', 0);
        $this->assertCount(0, Storage::disk('local')->allFiles());
    }

    public function test_busca_filtro_por_area_curriculo_e_paginacao(): void
    {
        [, $candidato] = $this->criarPerfil();
        for ($indice = 0; $indice < 13; $indice++) {
            Candidate::create([
                'userId' => User::factory()->create()->id,
                ...$this->dadosPerfil(), 'fullName' => 'Pessoa '.$indice, 'professionalArea' => 'Tecnologia',
            ]);
        }
        $this->actingAs(User::factory()->create(['role' => 'admin']))->getJson('/api/admin/talents?page=1')
            ->assertOk()->assertJsonPath('total', 14)->assertJsonCount(12, 'data')->assertJsonPath('lastPage', 2);
        $this->getJson('/api/admin/talents?page=2')->assertOk()->assertJsonCount(2, 'data');
        $this->getJson('/api/admin/talents?area=Design&search=Figma&hasResume=1')
            ->assertOk()->assertJsonPath('total', 1)->assertJsonPath('data.0.id', $candidato->id);
    }

    public function test_banco_e_vinculo_exigem_administrador(): void
    {
        [$usuario, $candidato] = $this->criarPerfil();
        $vaga = Job::factory()->create();
        $this->actingAs($usuario)->getJson('/api/admin/talents')->assertForbidden();
        $this->getJson('/api/admin/talents/'.$candidato->id)->assertForbidden();
        $this->getJson('/api/admin/talents/'.$candidato->id.'/resume')->assertForbidden();
        $this->postJson('/api/admin/talents/'.$candidato->id.'/assign', ['jobId' => $vaga->id])->assertForbidden();
        $this->assertDatabaseCount('applications', 0);
    }

    public function test_foto_pode_ser_adicionada_antes_do_perfil_e_tem_acesso_restrito(): void
    {
        $usuario = User::factory()->create();
        $resposta = $this->actingAs($usuario)->putJson('/api/profile/photo', ['photo' => $this->foto()]);
        $resposta->assertOk()->assertJsonMissingPath('user.photoKey');
        $endereco = $resposta->json('user.photoUrl');
        $this->assertNotNull($endereco);
        $this->assertDatabaseCount('candidates', 0);
        $this->get($endereco)->assertOk()->assertHeader('Content-Type', 'image/png')
            ->assertHeader('X-Content-Type-Options', 'nosniff');

        $this->actingAs(User::factory()->create())->get($endereco)->assertNotFound();
        $this->actingAs(User::factory()->create(['role' => 'admin']))->get($endereco)->assertOk();
        $this->actingAs($usuario->fresh())->getJson('/api/profile')->assertOk()->assertJsonPath('user.photoUrl', $endereco);
    }

    public function test_substituir_e_remover_foto_limpa_arquivos_antigos(): void
    {
        $usuario = User::factory()->create();
        $this->actingAs($usuario)->putJson('/api/profile/photo', ['photo' => $this->foto()])->assertOk();
        $antiga = $usuario->fresh()->photoKey;
        $this->putJson('/api/profile/photo', ['photo' => $this->foto()])->assertOk();
        Storage::disk('local')->assertMissing($antiga);
        $atual = $usuario->fresh()->photoKey;
        Storage::disk('local')->assertExists($atual);

        $this->deleteJson('/api/profile/photo')->assertOk()->assertJsonPath('user.photoUrl', null);
        Storage::disk('local')->assertMissing($atual);
        $this->assertCount(0, Storage::disk('local')->allFiles());
    }

    public function test_foto_invalida_ou_muito_grande_nao_e_armazenada(): void
    {
        $this->actingAs(User::factory()->create());
        $foto = $this->foto();
        $this->putJson('/api/profile/photo', ['photo' => [...$foto, 'base64' => 'invalido***']])->assertUnprocessable();
        $this->putJson('/api/profile/photo', ['photo' => [...$foto, 'size' => 2097153]])->assertUnprocessable();
        $this->putJson('/api/profile/photo', ['photo' => [...$foto, 'mimeType' => 'image/jpeg']])->assertUnprocessable();
        $this->assertCount(0, Storage::disk('local')->allFiles());
    }

    public function test_vinculo_registra_origem_historico_e_copia_do_curriculo(): void
    {
        [$usuario, $candidato] = $this->criarPerfil();
        $administrador = User::factory()->create(['role' => 'admin']);
        $vaga = Job::factory()->create();
        $this->actingAs($administrador)->postJson('/api/admin/talents/'.$candidato->id.'/assign', [
            'jobId' => $vaga->id, 'note' => 'Repertório alinhado à equipe.',
        ])->assertCreated()->assertJsonPath('source', 'admin')->assertJsonPath('status', 'screening');
        $candidatura = Application::firstOrFail();
        $this->assertSame($administrador->id, $candidatura->createdByUserId);
        $this->assertNotSame($candidato->resumeKey, $candidatura->resumeKey);
        $this->assertSame(Storage::disk('local')->get($candidato->resumeKey), Storage::disk('local')->get($candidatura->resumeKey));
        $this->assertDatabaseHas('applicationHistory', [
            'applicationId' => $candidatura->id, 'status' => 'screening', 'changedByUserId' => $administrador->id,
        ]);
        $this->actingAs($usuario)->getJson('/api/applications/mine')->assertOk()
            ->assertJsonPath('0.source', 'admin')->assertJsonPath('0.jobId', $vaga->id);
    }

    public function test_vinculo_duplicado_ou_vaga_fechada_nao_cria_nova_candidatura(): void
    {
        [, $candidato] = $this->criarPerfil();
        $publicada = Job::factory()->create();
        $fechada = Job::factory()->create(['status' => 'closed']);
        $this->actingAs(User::factory()->create(['role' => 'admin']))
            ->postJson('/api/admin/talents/'.$candidato->id.'/assign', ['jobId' => $publicada->id])->assertCreated();
        $arquivosAntes = Storage::disk('local')->allFiles();

        $this->postJson('/api/admin/talents/'.$candidato->id.'/assign', ['jobId' => $publicada->id])->assertConflict();
        $this->postJson('/api/admin/talents/'.$candidato->id.'/assign', ['jobId' => $fechada->id])->assertUnprocessable();
        $this->assertDatabaseCount('applications', 1);
        $this->assertSame($arquivosAntes, Storage::disk('local')->allFiles());
    }

    public function test_vinculo_sem_curriculo_retorna_mensagem_acionavel(): void
    {
        [, $candidato] = $this->criarPerfil(false);
        $this->actingAs(User::factory()->create(['role' => 'admin']))
            ->postJson('/api/admin/talents/'.$candidato->id.'/assign', ['jobId' => Job::factory()->create()->id])
            ->assertUnprocessable()->assertJsonPath('message', 'O candidato precisa adicionar um currículo ao perfil antes de ser vinculado a uma vaga.');
        $this->assertDatabaseCount('applications', 0);
    }

    public function test_atualizar_curriculo_preserva_versao_da_vaga_e_remove_curriculo_substituido(): void
    {
        [$usuario, $candidato] = $this->criarPerfil();
        $antiga = $candidato->resumeKey;
        $this->actingAs(User::factory()->create(['role' => 'admin']))
            ->postJson('/api/admin/talents/'.$candidato->id.'/assign', ['jobId' => Job::factory()->create()->id])->assertCreated();
        $candidatura = Application::firstOrFail();
        $conteudoAnterior = Storage::disk('local')->get($candidatura->resumeKey);

        $this->actingAs($usuario)->putJson('/api/profile', [
            ...$this->dadosPerfil(), 'resume' => $this->curriculo('%PDF-1.4 nova versao'),
        ])->assertOk();
        Storage::disk('local')->assertMissing($antiga);
        Storage::disk('local')->assertExists($candidatura->resumeKey);
        $this->assertSame($conteudoAnterior, Storage::disk('local')->get($candidatura->resumeKey));
        $this->assertNotSame($conteudoAnterior, Storage::disk('local')->get($candidato->fresh()->resumeKey));
    }

    public function test_curriculo_do_banco_exige_assinatura_e_proprietario_ou_admin(): void
    {
        [$usuario, $candidato] = $this->criarPerfil();
        $this->actingAs($usuario)->get('/talentos/'.$candidato->id.'/curriculo')->assertForbidden();
        $url = URL::temporarySignedRoute('talent.resume', now()->addMinutes(5), ['candidato' => $candidato->id], absolute: false);
        $this->get($url)->assertDownload('curriculo.pdf');
        $this->actingAs(User::factory()->create())->get($url)->assertNotFound();
        $this->actingAs(User::factory()->create(['role' => 'admin']))->get($url)->assertDownload('curriculo.pdf');
    }

    public function test_curriculo_enviado_a_vaga_tambem_completa_o_banco_de_talentos(): void
    {
        $usuario = User::factory()->create();
        $this->actingAs($usuario)->postJson('/api/applications', [
            ...$this->dadosPerfil(), 'resume' => $this->curriculo(), 'jobId' => Job::factory()->create()->id,
        ])->assertCreated();
        $candidato = Candidate::firstOrFail();
        $candidatura = Application::firstOrFail();
        $this->assertSame($candidato->resumeKey, $candidatura->resumeKey);

        $this->putJson('/api/profile', [...$this->dadosPerfil(), 'resume' => $this->curriculo('%PDF-1.4 atualizado')])->assertOk();
        Storage::disk('local')->assertExists($candidatura->resumeKey);
    }

    private function criarPerfil(bool $comCurriculo = true): array
    {
        $usuario = User::factory()->create();
        $dados = $this->dadosPerfil();
        if ($comCurriculo) {
            $dados['resume'] = $this->curriculo();
        }
        $this->actingAs($usuario)->putJson('/api/profile', $dados)->assertOk()->assertJsonMissingPath('candidate.resumeKey');

        return [$usuario, Candidate::where('userId', $usuario->id)->firstOrFail()];
    }

    private function dadosPerfil(): array
    {
        return [
            'fullName' => 'Ana Talento', 'email' => 'ana@example.com', 'phone' => '(15) 99999-9999',
            'city' => 'Tatuí', 'state' => 'SP', 'professionalArea' => 'Design', 'yearsExperience' => 3,
            'skills' => 'Figma, Direção de arte', 'portfolioUrl' => '', 'linkedinUrl' => '',
            'availability' => 'Imediata', 'education' => 'Design', 'courses' => '',
            'presentation' => 'Trabalho com projetos de identidade visual e experiências digitais.',
        ];
    }

    private function curriculo(string $conteudo = '%PDF-1.4 curriculo de teste'): array
    {
        return ['name' => 'curriculo.pdf', 'mimeType' => 'application/pdf', 'size' => strlen($conteudo), 'base64' => base64_encode($conteudo)];
    }

    private function foto(): array
    {
        $base64 = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+/l1cAAAAASUVORK5CYII=';
        return ['name' => 'foto.png', 'mimeType' => 'image/png', 'size' => strlen(base64_decode($base64)), 'base64' => $base64];
    }
}
