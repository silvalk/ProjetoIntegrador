# Execução local — Plataforma Point Media

## 1. Pré-requisitos

Instale **Node.js 22 ou superior**, o gerenciador **pnpm 10** e uma instância compatível com **MySQL 8 / TiDB**. O projeto usa React, Vite, Express, tRPC e Drizzle ORM.

## 2. Instalação

No diretório extraído, copie o modelo de ambiente e preencha as credenciais:

```bash
cp local-environment.template .env
pnpm install
```

> Nunca envie o arquivo `.env` ao repositório. Ele contém segredos de banco, autenticação e armazenamento.

## 3. Configuração necessária

| Variável | Finalidade | Obrigatória localmente |
|---|---|---|
| `DATABASE_URL` | Conexão MySQL/TiDB para vagas, candidaturas, configurações e histórico. | Sim |
| `JWT_SECRET` | Assinatura de sessão. Use valor longo, aleatório e exclusivo. | Sim |
| `VITE_APP_ID`, `OAUTH_SERVER_URL`, `VITE_OAUTH_PORTAL_URL` | Login por OAuth. | Para acesso autenticado |
| `OWNER_OPEN_ID` | Define o usuário proprietário como administrador no primeiro login. | Para administração inicial |
| `BUILT_IN_FORGE_API_URL`, `BUILT_IN_FORGE_API_KEY` | Upload seguro de currículos e notificações. | Para anexos e avisos |

O acesso local usa e-mail e senha e não requer OAuth. Depois de iniciar a aplicação, abra `/acesso` e crie a primeira conta: ela receberá o papel de administradora em um banco vazio. As demais contas serão candidatas.

O armazenamento de currículos e as notificações continuam dependendo das credenciais configuradas no ambiente. Para substituir esses recursos por fornecedores próprios, adapte `server/storage.ts` e os serviços correspondentes em `server/_core`.

## 4. Banco de dados

Com o banco criado e o `DATABASE_URL` preenchido, aplique as migrações versionadas:

```bash
pnpm drizzle-kit migrate
```

As estruturas de usuário, vagas, candidatos, candidaturas, histórico de etapas e configurações estão definidas em `drizzle/schema.ts`; as migrações ficam em `drizzle/`.

## 5. Desenvolvimento

```bash
pnpm dev
```

No Windows, use esse mesmo comando no terminal integrado do VS Code. Os scripts já incluem a camada de compatibilidade necessária para definir o ambiente de desenvolvimento.

Abra a URL exibida no terminal. O servidor executa o Express e a interface Vite no mesmo processo. Para validar antes de subir alterações:

```bash
pnpm check
pnpm test
pnpm build
```

## 6. Produção local

```bash
pnpm build
pnpm start
```

Não fixe portas no código; o servidor utiliza a porta disponibilizada pelo ambiente. Configure `NODE_ENV=production` e mantenha as mesmas variáveis essenciais do arquivo `.env`.

## 7. Primeiro uso operacional

Após configurar OAuth, entre com a conta cujo `openId` coincide com `OWNER_OPEN_ID`. Essa conta recebe o papel de administrador. Crie uma vaga, publique-a e então use uma conta de candidato distinta para validar a candidatura e o upload de currículo.

## Estrutura relevante

| Caminho | Conteúdo |
|---|---|
| `client/src/pages/` | Landing, acesso, candidatura, acompanhamento e páginas administrativas. |
| `client/src/components/` | Cabeçalhos, marca, layout público, layout administrativo e componentes reutilizáveis. |
| `server/recruitment/` | Contratos, regras de domínio, persistência, rotas tRPC e testes de recrutamento. |
| `drizzle/` | Esquema e migrações do banco. |
| `server/storage.ts` | Upload e links temporários de currículo. |
| `local-environment.template` | Modelo seguro para criar o arquivo `.env` local. |
| `LOCAL_SETUP.md` | Este guia. |
