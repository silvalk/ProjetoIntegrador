# Point Media — Plataforma de Recrutamento

Projeto com backend inteiramente em Laravel 13 e a interface React original. As telas, a organização visual, a paleta e os estilos foram preservados. A logo original agora é servida pelo próprio projeto. Os textos técnicos dos comentários e as mensagens de interface foram revisados para português; nomes de bibliotecas, APIs e identificadores necessários à compatibilidade seguem seus padrões.

As variáveis locais do backend e da interface usam nomes em português, como `requisicao`, `candidatura`, `vaga`, `usuario` e `carregando`. Os campos do banco, os contratos JSON e os identificadores das bibliotecas conservam seus nomes para manter a compatibilidade.

Os scripts `instalar.bat` e `iniciar.bat` usam automaticamente o PHP de `.local/php` quando ele existe; caso contrário, usam o PHP do PATH. A pasta `.local` contém ferramentas e cópias locais e fica ignorada pelo Git.

## Instalar no Windows

1. Instale **PHP 8.3 ou superior** e **Composer 2**. Confira no terminal: `php -v` e `composer --version`. PHP 8.2 não executa esta versão do Laravel.
2. Extraia o ZIP e abra a pasta `point-media-laravel` no VS Code. Não execute o projeto dentro do ZIP.
3. Execute `instalar.bat` e aguarde a instalação.
4. Execute `iniciar.bat` e abra **http://127.0.0.1:8000**.
5. Acesse **/acesso** para entrar.

O PHP precisa das extensões usuais do Laravel e de `pdo_sqlite`, `fileinfo` e `zip`. Para MySQL, habilite `pdo_mysql`. Se o terminal não reconhecer PHP ou Composer depois de instalá-los, feche e abra o terminal. Em instalações pelo XAMPP, confira a versão real de PHP; diversas versões incluem PHP 8.2, que precisa ser atualizado para este projeto.

**Não é necessário Node para executar a versão já compilada incluída no ZIP.** Node 22.12 ou superior e npm são necessários apenas para recompilar a interface ou trabalhar com Vite.

## Instalar pelo terminal

Na pasta do projeto:

```bash
composer install
php -r "file_exists('.env') || copy('.env.example', '.env');"
php artisan pointmedia:install
php artisan serve
```

No Linux/macOS, também é possível executar `bash instalar.sh` e depois `php artisan serve`.

O comando `pointmedia:install` gera a chave da aplicação se ela estiver vazia, cria o arquivo SQLite quando necessário, executa as migrations e os seeders. Pode ser executado novamente sem apagar registros, redefinir a senha de uma conta existente ou sobrescrever vagas já editadas. Não exige importação manual de SQL.

## Administrador

O arquivo `.env.example` já contém a configuração solicitada:

- **E-mail:** `lucas.admin1234@gmail.com`
- **Senha inicial:** `Ltf96166`

As migrations criam a estrutura de usuários; `AdminSeeder` cria a conta administrativa. A senha é salva com hash pelo Laravel. O cadastro público sempre cria candidatos e não permite escolher a permissão administrativa. O e-mail configurado em `ADMIN_EMAIL` fica reservado para a conta criada pelo seeder.

`ADMIN_NAME`, `ADMIN_EMAIL` e `ADMIN_PASSWORD` ficam no `.env`. Alterar `ADMIN_PASSWORD` depois de criar a conta não troca a senha existente. Isso evita redefinições ao executar novamente a instalação. Mantenha o ZIP privado porque a configuração inicial contém as credenciais solicitadas.

## Banco de dados

### SQLite — configuração inicial

O banco é criado automaticamente em `database/database.sqlite`. É suficiente para desenvolvimento e testes locais, sem configurar XAMPP ou servidor MySQL. Não preencha `DB_DATABASE` quando estiver usando a configuração inicial SQLite.

### MySQL

Use um **banco novo**, por exemplo `point_media_laravel`, e ajuste o `.env`:

```dotenv
DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=point_media_laravel
DB_USERNAME=root
DB_PASSWORD=
```

Crie esse banco no MySQL ou no phpMyAdmin. Em seguida:

```bash
php artisan config:clear
php artisan pointmedia:install
```

A aplicação usa Laravel para gerenciar tabelas, relacionamentos e índices. Não use `drizzle`, `DATABASE_URL` ou os scripts do backend anterior. Não execute `migrate:fresh` em um banco com dados que deseja preservar: esse comando apaga tabelas.

O ZIP original contém o esquema do banco, mas não um backup dos registros de produção. A instalação cria o administrador, as configurações iniciais e as mesmas sete vagas demonstrativas presentes no projeto original. Candidatos e candidaturas reais não foram inventados ou importados. Se você tiver registros de um banco antigo, será necessário um backup para convertê-los; não aponte estas migrations diretamente para aquele banco.

## Funcionalidades

- Login, cadastro e logout com sessão Laravel, proteção CSRF e limite de tentativas.
- Busca, filtros e detalhes das vagas publicadas.
- Administração de vagas em rascunho, publicadas, pausadas ou encerradas.
- Candidaturas com perfil profissional e currículo em PDF, DOC ou DOCX, até 5 MB.
- Prevenção de candidatura duplicada e de candidatura para vagas indisponíveis.
- Perfil do candidato e acompanhamento das próprias candidaturas.
- Triagem administrativa, atualização de etapas e histórico de notas internas.
- Painel com indicadores e contagem de candidaturas por vaga.
- Configurações da empresa e notificações de novas candidaturas.
- Currículos privados com endereços assinados que expiram em cinco minutos, exigindo sessão e permissão de acesso.

Os currículos ficam em `storage/app/private/resumes`. Cada envio usa um nome único, evitando substituir um currículo enviado para outra vaga. Os arquivos não são públicos e não dependem de serviços externos de armazenamento. Não é necessário executar `storage:link` para acessá-los.

## Perfil e banco de talentos

O candidato pode acessar `/perfil`, salvar seus dados profissionais, adicionar um currículo e trocar a foto sem se candidatar a uma vaga. O cadastro encaminha candidatos para essa página. Fotos aceitam JPG, PNG e WebP, até 2 MB e 4096 pixels por lado; currículos aceitam PDF, DOC e DOCX, até 5 MB.

O menu administrativo separa **Candidaturas** de **Banco de talentos** (`/admin/talentos`). O banco permite buscar por nome, e-mail, competência ou cidade, filtrar por área e currículo e consultar o perfil completo. Perfis anteriores também entram no banco; a migração aproveita o currículo da candidatura mais recente.

No perfil do talento, o administrador pode escolher **Vincular a uma vaga**, selecionar uma vaga publicada e adicionar uma nota interna. O processo começa na triagem, registra a origem administrativa e aparece no acompanhamento do candidato. Um talento só pode ser vinculado uma vez a cada vaga e precisa ter currículo cadastrado.

Cada vínculo guarda uma cópia do currículo daquele momento. Atualizar o currículo do perfil preserva os arquivos dos processos anteriores. Fotos e currículos ficam privados; seu acesso exige sessão do proprietário ou de um administrador. Downloads de currículos também exigem um endereço assinado com validade de cinco minutos.

Em outras instalações, aplique a migração e recompile a interface:

```bash
php artisan migrate
npm run build
```

## E-mails

A configuração inicial `MAIL_MAILER=log` **registra** as notificações em `storage/logs/laravel.log`, sem enviar e-mails reais. Para envio, configure um servidor SMTP no `.env`, altere `MAIL_MAILER` para `smtp` e preencha host, porta, usuário, senha e remetente conforme o provedor. Depois execute `php artisan config:clear`.

Quando ativadas nas configurações da plataforma, as notificações são destinadas aos administradores. Uma falha de envio não cancela a candidatura já salva. O envio usa a configuração de fila `sync`, sem exigir um segundo processo local.

## Desenvolvimento da interface

```bash
npm ci
npm run check
npm run build
```

As páginas continuam em `client/src/pages`, os componentes em `client/src/components` e a paleta em `client/src/index.css`. A comunicação com o Laravel fica em `client/src/lib/api.ts`. Não existe servidor Node, tRPC, Drizzle ou autenticação por um serviço externo neste projeto.

Para atualização automática durante a edição, execute `php artisan serve` em um terminal e `npm run dev` em outro. Acesse a aplicação pelo endereço do Laravel, não pela porta do Vite. A versão compilada fica em `public/build`.

## Organização

| Pasta/arquivo | Finalidade |
| --- | --- |
| `app/Http/Controllers` | Rotas HTTP de autenticação, vagas, candidaturas, painel e configurações. |
| `app/Http/Requests` | Validação dos formulários. |
| `app/Http/Middleware/EnsureAdmin.php` | Restrição das operações administrativas. |
| `app/Models` | Modelos Eloquent e relacionamentos. |
| `app/Services` | Validação/armazenamento de currículos e apresentação dos dados de candidaturas. |
| `app/Notifications` | Notificação de nova candidatura. |
| `database/migrations` | Estrutura completa do banco, com chaves estrangeiras. |
| `database/seeders` | Administrador, configurações e vagas iniciais. |
| `routes/api.php` | API REST servida pela mesma aplicação com sessão e CSRF. |
| `routes/web.php` | Interface React e download autorizado de currículos. |
| `resources/views/app.blade.php` | Página que carrega a interface pelo Laravel/Vite. |
| `.env.example` | Configuração inicial para instalação. |

A tabela `jobs` representa as vagas. A tabela de fila se chama `queue_jobs`, para evitar conflito entre os dois usos.

## Verificação

```bash
php artisan test
npm run check
npm run build
```

Os testes cobrem autenticação, permissões, banco inicial, vagas, candidaturas, arquivos inválidos, dados privados, download assinado, histórico e configurações. Foram realizadas requisições HTTP reais para verificar cookies, CSRF, login com o administrador configurado, painel e logout. A compilação da interface também foi validada.

## Hospedagem

O servidor precisa de PHP 8.3 ou superior. O diretório público da hospedagem deve apontar para `public`, e `storage` e `bootstrap/cache` precisam de permissão de escrita. Configure `APP_URL`, `APP_ENV=production`, `APP_DEBUG=false`, o banco e `SESSION_SECURE_COOKIE=true` quando usar HTTPS. O `.env` não deve ficar acessível pela web. Faça backup tanto do banco quanto dos currículos privados.
