<?php

namespace Tests\Feature;

use App\Models\Application;
use App\Models\Candidate;
use App\Models\Job;
use App\Models\PlatformSetting;
use App\Models\User;
use App\Notifications\NewApplication;
use Database\Seeders\AdminSeeder;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Notification;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\URL;
use PHPUnit\Framework\Attributes\DataProvider;
use Tests\TestCase;

class RecruitmentTest extends TestCase
{
    use LazilyRefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        config(['pointmedia.admin_password' => 'SenhaAdmin123!']);
    }

    public function test_administrador_criado_com_senha_protegida_e_sem_duplicar_dados(): void
    {
        $this->seed(DatabaseSeeder::class);
        $administrador = User::where('email', 'lucas.admin1234@gmail.com')->firstOrFail();
        $administrador->update(['password' => 'OutraSenha123!']);
        Job::firstOrFail()->update(['status' => 'closed']);

        $this->seed(DatabaseSeeder::class);

        $this->assertDatabaseCount('users', 1);
        $this->assertDatabaseCount('jobs', 7);
        $this->assertSame('admin', $administrador->fresh()->role);
        $this->assertTrue(Hash::check('OutraSenha123!', $administrador->fresh()->password));
        $this->assertDatabaseHas('jobs', ['status' => 'closed']);
    }

    public function test_login_do_administrador_inicia_sessao(): void
    {
        $this->seed(AdminSeeder::class);

        $resposta = $this->postJson('/api/auth/login', ['email' => 'LUCAS.ADMIN1234@gmail.com', 'password' => 'SenhaAdmin123!']);

        $resposta->assertOk()->assertJsonPath('user.role', 'admin')->assertJsonMissingPath('user.password');
        $this->assertAuthenticatedAs(User::where('email', 'lucas.admin1234@gmail.com')->first());
    }

    public function test_senha_incorreta_retorna_401_sem_autenticar(): void
    {
        $this->seed(AdminSeeder::class);

        $this->postJson('/api/auth/login', ['email' => 'lucas.admin1234@gmail.com', 'password' => 'senha-errada'])
            ->assertUnauthorized()->assertJsonPath('message', 'E-mail ou senha incorretos.');

        $this->assertGuest();
    }

    public function test_cadastro_publico_ignora_permissao_admin_enviada(): void
    {
        $this->postJson('/api/auth/register', ['name' => 'Candidato Teste', 'email' => 'CANDIDATO@example.com', 'password' => 'SenhaSegura123!', 'role' => 'admin'])
            ->assertCreated()->assertJsonPath('user.role', 'user');

        $this->assertDatabaseHas('users', ['email' => 'candidato@example.com', 'role' => 'user']);
        $this->assertAuthenticated();
    }

    public function test_email_do_admin_reservado_retorna_409(): void
    {
        $this->postJson('/api/auth/register', ['name' => 'Tentativa', 'email' => 'lucas.admin1234@gmail.com', 'password' => 'SenhaSegura123!'])
            ->assertConflict();

        $this->assertDatabaseCount('users', 0);
    }

    public function test_logout_encerra_a_sessao(): void
    {
        $usuario = User::factory()->create();

        $this->actingAs($usuario)->postJson('/api/auth/logout')->assertOk()->assertJsonPath('success', true);

        $this->assertGuest();
    }

    public function test_visitante_nao_acessa_administracao(): void
    {
        $this->getJson('/api/admin/overview')->assertUnauthorized();
    }

    public function test_candidato_nao_acessa_administracao(): void
    {
        $this->actingAs(User::factory()->create())->getJson('/api/admin/jobs')->assertForbidden();
    }

    public function test_publico_ve_somente_vagas_publicadas_e_pode_filtrar(): void
    {
        $vaga = Job::factory()->create(['title' => 'Pessoa Analista de Dados', 'department' => 'Dados']);
        Job::factory()->create(['status' => 'draft']);
        Job::factory()->create(['department' => 'Design']);

        $this->getJson('/api/jobs?search=dados&department=Dados&workplaceType=remote')
            ->assertOk()->assertJsonCount(1)->assertJsonPath('0.id', $vaga->id);
    }

    public function test_vaga_nao_publicada_nao_e_exposta_por_slug(): void
    {
        $vaga = Job::factory()->create(['status' => 'paused']);

        $this->getJson('/api/jobs/'.$vaga->slug)->assertOk()->assertContent('null');
    }

    public function test_admin_cria_vaga_publicada(): void
    {
        $usuario = User::factory()->create(['role' => 'admin']);
        $dados = Job::factory()->make()->only(['title', 'department', 'location', 'workplaceType', 'employmentType', 'level', 'salaryRange', 'description', 'requirements', 'benefits', 'status']);

        $resposta = $this->actingAs($usuario)->postJson('/api/admin/jobs', $dados);

        $resposta->assertCreated()->assertJsonPath('status', 'published');
        $this->assertDatabaseHas('jobs', ['id' => $resposta->json('id'), 'createdByUserId' => $usuario->id]);
        $this->assertNotNull($resposta->json('publishedAt'));
    }

    public function test_admin_fecha_vaga_sem_alterar_slug(): void
    {
        $vaga = Job::factory()->create();
        $dados = $vaga->only(['title', 'department', 'location', 'workplaceType', 'employmentType', 'level', 'salaryRange', 'description', 'requirements', 'benefits']);
        $dados['status'] = 'closed';

        $this->actingAs(User::factory()->create(['role' => 'admin']))->putJson('/api/admin/jobs/'.$vaga->id, $dados)
            ->assertOk()->assertJsonPath('slug', $vaga->slug);

        $this->assertDatabaseHas('jobs', ['id' => $vaga->id, 'status' => 'closed']);
        $this->assertNotNull($vaga->fresh()->closedAt);
    }

    public function test_admin_nao_cria_vaga_incompleta(): void
    {
        $this->actingAs(User::factory()->create(['role' => 'admin']))->postJson('/api/admin/jobs', [])
            ->assertUnprocessable()->assertJsonValidationErrors(['title', 'department', 'description'])->assertJsonPath('errors.title.0', 'O campo título é obrigatório.');

        $this->assertDatabaseCount('jobs', 0);
    }

    public function test_candidatura_guarda_arquivo_privado_perfil_historico_e_notificacao(): void
    {
        Storage::fake('local');
        Notification::fake();
        $administrador = User::factory()->create(['role' => 'admin']);
        $usuario = User::factory()->create();
        $vaga = Job::factory()->create();

        $resposta = $this->actingAs($usuario)->postJson('/api/applications', $this->payload($vaga));

        $resposta->assertCreated()->assertJsonPath('application.status', 'received')->assertJsonMissingPath('application.resumeKey');
        $candidatura = Application::firstOrFail();
        $this->assertDatabaseHas('candidates', ['userId' => $usuario->id, 'fullName' => 'Candidato Teste']);
        $this->assertDatabaseHas('applicationHistory', ['applicationId' => $candidatura->id, 'status' => 'received']);
        Storage::disk('local')->assertExists($candidatura->resumeKey);
        Notification::assertSentTo($administrador, NewApplication::class);
    }

    public function test_candidatura_duplicada_retorna_409_sem_modificar_perfil(): void
    {
        Storage::fake('local');
        Notification::fake();
        [$proprietario, $candidatura] = $this->application();
        $dados = $this->payload($candidatura->job);
        $dados['fullName'] = 'Não alterar o perfil';

        $this->actingAs($proprietario)->postJson('/api/applications', $dados)->assertConflict();

        $this->assertDatabaseCount('applications', 1);
        $this->assertDatabaseMissing('candidates', ['fullName' => 'Não alterar o perfil']);
        $this->assertCount(1, Storage::disk('local')->allFiles());
        Notification::assertNothingSent();
    }

    public function test_candidatura_para_vaga_fechada_retorna_404(): void
    {
        Storage::fake('local');
        Notification::fake();
        $vaga = Job::factory()->create(['status' => 'closed']);

        $this->actingAs(User::factory()->create())->postJson('/api/applications', $this->payload($vaga))->assertNotFound();

        $this->assertDatabaseCount('applications', 0);
        $this->assertCount(0, Storage::disk('local')->allFiles());
        Notification::assertNothingSent();
    }

    public static function curriculosInvalidos(): array
    {
        return [
            'base64 inválido' => [['base64' => '**inválido**']],
            'tipo falsificado' => [['base64' => base64_encode('arquivo sem formato PDF'), 'size' => 23]],
            'tamanho divergente' => [['size' => 999]],
            'arquivo muito grande' => [['size' => 5242881]],
            'extensão executável' => [['name' => 'curriculo.php']],
        ];
    }

    #[DataProvider('curriculosInvalidos')]
    public function test_curriculo_invalido_retorna_422_sem_persistir(array $alteracoes): void
    {
        Storage::fake('local');
        Notification::fake();
        $vaga = Job::factory()->create();
        $dados = $this->payload($vaga);
        $dados['resume'] = array_replace($dados['resume'], $alteracoes);

        $this->actingAs(User::factory()->create())->postJson('/api/applications', $dados)->assertUnprocessable();

        $this->assertDatabaseCount('applications', 0);
        $this->assertDatabaseCount('candidates', 0);
        $this->assertCount(0, Storage::disk('local')->allFiles());
        Notification::assertNothingSent();
    }

    public function test_minhas_candidaturas_nao_expoem_outros_candidatos(): void
    {
        Storage::fake('local');
        [$proprietario, $candidatura] = $this->application();
        $this->application();

        $this->actingAs($proprietario)->getJson('/api/applications/mine')
            ->assertOk()->assertJsonCount(1)->assertJsonPath('0.id', $candidatura->id);
    }

    public function test_perfil_retorna_os_dados_do_candidato(): void
    {
        Storage::fake('local');
        [$proprietario, $candidatura] = $this->application();

        $this->actingAs($proprietario)->getJson('/api/applications/profile')->assertOk()
            ->assertJsonPath('candidate.userId', $proprietario->id)->assertJsonPath('applications.0.id', $candidatura->id);
    }

    public function test_outro_candidato_nao_obtem_url_do_curriculo(): void
    {
        Storage::fake('local');
        [, $candidatura] = $this->application();

        $this->actingAs(User::factory()->create())->getJson('/api/applications/'.$candidatura->id.'/resume')->assertNotFound();
    }

    public function test_proprietario_obtem_url_temporaria(): void
    {
        Storage::fake('local');
        [$proprietario, $candidatura] = $this->application();

        $resposta = $this->actingAs($proprietario)->getJson('/api/applications/'.$candidatura->id.'/resume')->assertOk();

        $this->assertStringContainsString('signature=', $resposta->json('url'));
        $this->assertStringContainsString('expires=', $resposta->json('url'));
    }

    public function test_download_exige_assinatura_mesmo_para_proprietario(): void
    {
        Storage::fake('local');
        [$proprietario, $candidatura] = $this->application();

        $this->actingAs($proprietario)->get('/curriculos/'.$candidatura->id.'/download')->assertForbidden();
    }

    public function test_download_assinado_entrega_curriculo_ao_proprietario(): void
    {
        Storage::fake('local');
        [$proprietario, $candidatura] = $this->application();
        $url = URL::temporarySignedRoute('resume.download', now()->addMinutes(5), ['candidatura' => $candidatura->id], absolute: false);

        $this->actingAs($proprietario)->get($url)->assertDownload('curriculo.pdf')->assertHeader('X-Content-Type-Options', 'nosniff');
    }

    public function test_download_assinado_nao_libera_arquivo_para_outro_candidato(): void
    {
        Storage::fake('local');
        [, $candidatura] = $this->application();
        $url = URL::temporarySignedRoute('resume.download', now()->addMinutes(5), ['candidatura' => $candidatura->id], absolute: false);

        $this->actingAs(User::factory()->create())->get($url)->assertNotFound();
    }

    public function test_admin_atualiza_etapa_e_registra_historico(): void
    {
        Storage::fake('local');
        [, $candidatura] = $this->application();
        $administrador = User::factory()->create(['role' => 'admin']);

        $this->actingAs($administrador)->patchJson('/api/admin/applications/'.$candidatura->id.'/status', ['status' => 'interview', 'note' => 'Entrevista agendada.'])
            ->assertOk()->assertJsonPath('currentStage', 'Entrevista')->assertJsonPath('history.0.note', 'Entrevista agendada.');

        $this->assertDatabaseHas('applications', ['id' => $candidatura->id, 'status' => 'interview']);
        $this->assertDatabaseHas('applicationHistory', ['applicationId' => $candidatura->id, 'changedByUserId' => $administrador->id, 'status' => 'interview']);
    }

    public function test_candidato_nao_atualiza_etapa(): void
    {
        Storage::fake('local');
        [$proprietario, $candidatura] = $this->application();

        $this->actingAs($proprietario)->patchJson('/api/admin/applications/'.$candidatura->id.'/status', ['status' => 'hired'])->assertForbidden();

        $this->assertDatabaseHas('applications', ['id' => $candidatura->id, 'status' => 'received']);
        $this->assertDatabaseCount('applicationHistory', 1);
    }

    public function test_admin_filtra_candidatos_e_consulta_detalhes(): void
    {
        Storage::fake('local');
        [, $candidatura] = $this->application();
        $administrador = User::factory()->create(['role' => 'admin']);

        $this->actingAs($administrador)->getJson('/api/admin/applications?search=Candidato&status=received&jobId='.$candidatura->jobId)
            ->assertOk()->assertJsonCount(1)->assertJsonPath('0.applicationId', $candidatura->id);
    }

    public function test_dashboard_conta_candidaturas_e_vagas(): void
    {
        Storage::fake('local');
        $this->application();
        Job::factory()->create(['status' => 'closed']);

        $this->actingAs(User::factory()->create(['role' => 'admin']))->getJson('/api/admin/overview')->assertOk()
            ->assertJsonPath('openJobs', 1)->assertJsonPath('totalApplications', 1)->assertJsonPath('activeCandidates', 1)->assertJsonPath('statusCounts.received', 1);
    }

    public function test_admin_salva_configuracoes_sem_alterar_autor_por_payload(): void
    {
        $administrador = User::factory()->create(['role' => 'admin']);
        $dados = [...config('pointmedia.settings'), 'companyName' => 'Minha Empresa', 'updatedByUserId' => 999];

        $this->actingAs($administrador)->putJson('/api/admin/settings', $dados)->assertOk()->assertJsonPath('companyName', 'Minha Empresa');

        $this->assertDatabaseHas('platformSettings', ['id' => 1, 'updatedByUserId' => $administrador->id]);
    }

    public function test_notificacao_desativada_nao_dispara_email(): void
    {
        Storage::fake('local');
        Notification::fake();
        User::factory()->create(['role' => 'admin']);
        PlatformSetting::create(['id' => 1, ...config('pointmedia.settings'), 'applicationNotificationsEnabled' => false]);

        $this->actingAs(User::factory()->create())->postJson('/api/applications', $this->payload(Job::factory()->create()))
            ->assertCreated()->assertJsonPath('notified', false);

        Notification::assertNothingSent();
    }

    public function test_rota_api_desconhecida_retorna_json_404(): void
    {
        $this->get('/api/rota-inexistente')->assertNotFound()->assertJsonPath('message', 'Rota não encontrada.');
    }

    private function payload(Job $vaga): array
    {
        $pdf = "%PDF-1.4\n1 0 obj << /Type /Catalog >> endobj\n%%EOF\n";

        return [
            'jobId' => $vaga->id, 'fullName' => 'Candidato Teste', 'email' => 'candidato@example.com',
            'phone' => '(15) 99999-9999', 'city' => 'Tatuí', 'state' => 'SP', 'professionalArea' => 'Tecnologia',
            'yearsExperience' => 2, 'skills' => 'PHP, Laravel', 'portfolioUrl' => '', 'linkedinUrl' => '',
            'availability' => 'Imediata', 'education' => 'Análise e Desenvolvimento de Sistemas', 'courses' => '',
            'presentation' => 'Tenho experiência com desenvolvimento de aplicações e interesse nesta oportunidade.',
            'resume' => ['name' => 'curriculo.pdf', 'mimeType' => 'application/pdf', 'size' => strlen($pdf), 'base64' => base64_encode($pdf)],
        ];
    }

    /** @return array{User, Application} */
    private function application(): array
    {
        $proprietario = User::factory()->create();
        $vaga = Job::factory()->create();
        $dados = $this->payload($vaga);
        $candidato = Candidate::create(['userId' => $proprietario->id, ...collect($dados)->except(['jobId', 'resume'])->all()]);
        $chave = 'resumes/'.$proprietario->id.'/curriculo.pdf';
        Storage::disk('local')->put($chave, base64_decode($dados['resume']['base64']));
        $candidatura = Application::create([
            'jobId' => $vaga->id, 'candidateId' => $candidato->id, 'status' => 'received', 'currentStage' => 'Recebida',
            'resumeKey' => $chave, 'resumeOriginalName' => 'curriculo.pdf', 'resumeMimeType' => 'application/pdf', 'resumeSize' => $dados['resume']['size'],
        ]);
        $candidatura->history()->create(['status' => 'received', 'note' => 'Candidatura enviada pelo candidato.', 'changedByUserId' => $proprietario->id]);

        return [$proprietario, $candidatura];
    }
}
