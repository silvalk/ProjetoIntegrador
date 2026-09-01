# Point Media — Plataforma de Recrutamento

Aplicação web para divulgação de vagas, candidaturas com currículo, acompanhamento do candidato e administração do processo seletivo.

## Recursos

- Página pública responsiva com busca e listagem de vagas.
- Login por OAuth para candidatos e administradores.
- Candidatura por vaga, upload de currículo e confirmação de envio.
- Painel administrativo protegido para vagas, triagem, histórico e configurações.
- Banco MySQL/TiDB para vagas, candidaturas, etapas e preferências.
- URLs temporárias e autorizadas para acesso a currículos.
- Notificações operacionais de novas candidaturas.

## Início rápido

```bash
cp local-environment.template .env
pnpm install
pnpm drizzle-kit migrate
pnpm dev
```

Antes de executar, preencha `DATABASE_URL`, `JWT_SECRET` e as credenciais de armazenamento no `.env`. Depois, abra `/acesso` e crie a primeira conta local; ela receberá acesso administrativo no banco vazio. No Windows, os scripts já funcionam diretamente no terminal integrado do VS Code.

Leia [LOCAL_SETUP.md](./LOCAL_SETUP.md) para a configuração completa de banco, ambiente e produção.

## Comandos

| Comando | Finalidade |
|---|---|
| `pnpm dev` | Inicia o ambiente de desenvolvimento. |
| `pnpm check` | Verifica a tipagem TypeScript. |
| `pnpm test` | Executa os testes automatizados. |
| `pnpm build` | Gera a versão de produção. |
| `pnpm start` | Inicia a versão compilada. |

## Estrutura

| Diretório | Conteúdo |
|---|---|
| `client/` | Interface React e páginas públicas e administrativas. |
| `server/` | Rotas, regras de recrutamento, autenticação e armazenamento. |
| `drizzle/` | Esquema e migrações do banco de dados. |
| `shared/` | Tipos e constantes compartilhados. |
