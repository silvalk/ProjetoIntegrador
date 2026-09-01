# Camada Laravel — Point Media

Este diretório prepara o acesso ao banco da plataforma por meio do Laravel e do Eloquent. A aplicação principal continua funcionando com React, Express e tRPC; o módulo Laravel é uma camada separada para a execução local com XAMPP e para uma migração gradual das rotas de dados. Nenhuma tabela é recriada quando ela já existe.

## Como configurar no Windows/XAMPP

Abra o arquivo `laravel-api/.env`, criado pelo Composer, e configure o mesmo banco MySQL usado pela aplicação:

```env
APP_NAME="Point Media API"
APP_ENV=local
APP_KEY=base64:gere-com-php-artisan-key-generate
APP_DEBUG=true
APP_URL=http://127.0.0.1:8000

DB_CONNECTION=mysql
DB_HOST=127.0.0.1
DB_PORT=3306
DB_DATABASE=plataforma_recrutamento
DB_USERNAME=root
DB_PASSWORD=
```

O arquivo `.env` não deve ser enviado para o Git nem compartilhado, pois pode conter a configuração de acesso ao banco. Se o MySQL do XAMPP usar senha, preencha `DB_PASSWORD` com ela.

## Executar migrations e dados de demonstração

No terminal, dentro de `laravel-api/`, execute:

```bash
composer install
php artisan key:generate
php artisan migrate
php artisan db:seed --class=PointMediaDemoSeeder
php artisan serve --host=127.0.0.1 --port=8000
```

A migration de usuários respeita o schema camelCase original. A migration de filas padrão fica vazia porque a tabela `jobs` já representa vagas. A migration de recrutamento cria `jobs`, `candidates`, `applications`, `applicationHistory` e `platformSettings` apenas quando elas ainda não existem.

O seeder usa `updateOrCreate` pelo `slug`, então pode ser executado novamente sem duplicar as sete oportunidades demonstrativas. Nenhum autor fictício é gravado: vagas de demonstração usam `createdByUserId = null`.

## Rotas disponíveis

| Método | Rota | Finalidade |
|---|---|---|
| GET | `/api/jobs` | Lista vagas publicadas; aceita `search` e `department` |
| GET | `/api/jobs/{slug}` | Exibe uma vaga publicada pelo slug |
| GET | `/up` | Health check do Laravel |

Exemplo para testar:

```bash
curl http://127.0.0.1:8000/api/jobs
curl "http://127.0.0.1:8000/api/jobs?department=Tecnologia"
curl http://127.0.0.1:8000/api/jobs/pessoa-desenvolvedora-front-end
```

## Onde estudar

`app/Models/` contém os modelos Eloquent e suas relações. `app/Http/Controllers/JobController.php` mostra consultas públicas com filtros condicionais e `firstOrFail`. `database/migrations/` explica como representar o banco existente sem apagar dados. `database/seeders/PointMediaDemoSeeder.php` mostra uma escrita idempotente no banco. `routes/api.php` conecta as URLs aos controllers.

A próxima etapa de uma migração completa seria mover uma regra por vez do `server/recruitment/db.ts` para um controller ou service Laravel e, somente depois, alterar o cliente React para chamar a nova API. A camada atual não remove nem desativa a API tRPC, portanto o domínio publicado continua estável durante o estudo.
