# Guia de estudos — Plataforma de Recrutamento Point Media

Este material explica como a aplicação foi construída, como iniciar o projeto, qual é a responsabilidade de cada pasta importante e onde procurar quando for necessário corrigir ou ampliar uma funcionalidade. O objetivo não é decorar arquivos: é entender o **caminho que uma ação percorre** desde o clique do usuário até o banco de dados e de volta para a tela.

> **Regra prática:** antes de alterar um recurso, encontre primeiro a página que o mostra, depois a rota tRPC que atende a página, depois a função de banco chamada por essa rota. Essa sequência reduz muito o risco de modificar apenas metade de uma funcionalidade.

---

## 1. Visão geral da arquitetura

A plataforma é uma aplicação web de página única, com um servidor Node.js próprio. O navegador executa a interface React; o servidor Express expõe uma API tipada com tRPC; e o MySQL persiste usuários, vagas, candidaturas, histórico e configurações.

```mermaid
flowchart LR
  U["Usuário no navegador"] --> R["React + Wouter"]
  R --> Q["React Query + cliente tRPC"]
  Q --> A["API tRPC em /api/trpc"]
  A --> E["Express"]
  E --> T["tRPC: validação e permissões"]
  T --> D["Camada de domínio e banco"]
  D --> M[(MySQL)]
  T --> S["Armazenamento de currículos"]
  T --> N["Notificação de nova candidatura"]
```

| Camada | Responsabilidade | Onde estudar primeiro |
|---|---|---|
| Interface | Páginas, botões, formulários, responsividade e rotas | `client/src/pages/` e `client/src/components/` |
| Estado e API | Consultas, cache e chamadas tipadas ao servidor | `client/src/main.tsx` e `client/src/lib/trpc.ts` |
| Servidor | Autenticação, permissões, validação e endpoints | `server/routers.ts` e `server/recruitment/router.ts` |
| Dados | Tabelas, migrações e consultas ao MySQL | `drizzle/schema.ts` e `server/recruitment/db.ts` |
| Segurança | Sessão, hash de senha, acesso a currículos e permissões | `server/localAuth.ts`, `server/_core/` e `server/storage.ts` |

---

## 2. Tecnologias utilizadas

| Tecnologia | Para que serve no projeto | Onde aparece |
|---|---|---|
| **TypeScript** | Tipagem no cliente e no servidor; evita muitos erros antes de rodar | Projeto inteiro, arquivos `.ts` e `.tsx` |
| **React 19** | Constrói a interface como componentes reutilizáveis | `client/src/` |
| **Wouter** | Faz o roteamento da interface sem o peso de um framework maior | `client/src/App.tsx` |
| **Tailwind CSS 4** | Estilização com classes utilitárias | Classes nos componentes e `client/src/index.css` |
| **shadcn/Radix UI** | Componentes de interface acessíveis, como diálogo, menu, select e sidebar | `client/src/components/ui/` |
| **Lucide React** | Ícones da interface | Imports como `BriefcaseBusiness`, `LockKeyhole` e `Users` |
| **Express 4** | Servidor HTTP que recebe chamadas do navegador | `server/_core/index.ts` |
| **tRPC 11** | API tipada entre React e servidor, sem criar contratos REST manuais | `server/routers.ts`, `client/src/lib/trpc.ts` |
| **TanStack React Query** | Cache, loading, erros e atualização automática das chamadas de API | `client/src/main.tsx` e hooks `trpc.*.useQuery()` |
| **Zod** | Valida dados recebidos pelo servidor | `server/recruitment/contracts.ts` e `server/routers.ts` |
| **Drizzle ORM** | Define o esquema e faz consultas ao banco | `drizzle/` e `server/*/db.ts` |
| **MySQL / mysql2** | Banco de dados relacional da plataforma | Variável `DATABASE_URL` e `drizzle/schema.ts` |
| **JWT / jose** | Cria e valida a sessão guardada em cookie | `server/_core/sdk.ts` |
| **Node `crypto`** | Faz hash de senha com `scrypt` e comparação segura | `server/localAuth.ts` |
| **Vitest** | Testes automatizados | Arquivos `*.test.ts` |
| **Vite + esbuild** | Desenvolvimento rápido e build de produção | `vite.config.ts` e scripts do `package.json` |
| **pnpm** | Gerenciador de dependências | `pnpm-lock.yaml` e comandos do terminal |

---

## 3. Começando pelo terminal

### 3.1 Comandos que você precisa conhecer

Execute estes comandos no terminal do VS Code, dentro da pasta do projeto.

```bash
# Instala as bibliotecas do projeto.
pnpm install

# Cria e atualiza as tabelas do banco usando as migrações existentes.
pnpm drizzle-kit migrate

# Inicia servidor e interface em modo de desenvolvimento.
pnpm dev

# Verifica erros de TypeScript sem iniciar o servidor.
pnpm check

# Executa todos os testes automatizados.
pnpm test

# Gera a versão de produção na pasta dist/.
pnpm build
```

O arquivo `run-local.sh` já reúne os três passos mais comuns: instalar dependências, aplicar migrações e iniciar a aplicação. No Windows com Git Bash, ele pode ser executado com:

```bash
chmod +x run-local.sh
./run-local.sh
```

### 3.2 Arquivo `.env`

O `.env` não vai no pacote porque ele guarda segredos. Crie-o a partir do modelo:

```bash
cp local-environment.template .env
```

O mínimo para começar é configurar o banco e a chave da sessão:

```env
DATABASE_URL=mysql://root:@127.0.0.1:3306/plataforma_recrutamento
JWT_SECRET=coloque-uma-frase-longa-e-aleatoria-aqui
VITE_APP_ID=point-media-local
```

> Para desenvolvimento local com XAMPP, normalmente o usuário é `root` e a senha é vazia. Se você definiu uma senha no MySQL, coloque-a na URL. Caracteres especiais na senha precisam ser codificados na URL.

---

## 4. Mapa de pastas, pasta por pasta

### 4.1 Raiz do projeto

| Caminho | Para que serve | Quando mexer |
|---|---|---|
| `package.json` | Dependências e comandos (`pnpm dev`, `pnpm test`, `pnpm build`) | Ao instalar uma biblioteca ou criar comando novo |
| `pnpm-lock.yaml` | Versões exatas das bibliotecas instaladas | Não edite manualmente; o pnpm atualiza |
| `tsconfig.json` | Regras do TypeScript e atalhos de importação, como `@/` | Ao mudar aliases ou regras de compilação |
| `vite.config.ts` | Configuração do Vite e build do cliente | Ao alterar comportamento do front-end no desenvolvimento/build |
| `drizzle.config.ts` | Diz ao Drizzle onde está o esquema e como conectar no banco | Ao mudar a configuração do banco ou local das migrações |
| `run-local.sh` | Atalho para instalar, migrar e iniciar localmente | Ao mudar o processo de instalação |
| `local-environment.template` | Modelo seguro de `.env` | Ao criar nova variável de ambiente |
| `LOCAL_SETUP.md` | Manual de instalação local | Ao mudar pré-requisitos ou comandos |
| `README.md` | Resumo do projeto | Ao mudar recursos principais |
| `GUIA_DE_ESTUDOS.md` | Este guia | Para consulta e evolução didática |
| `todo.md` | Histórico de funcionalidades e correções implementadas | Para acompanhar o que foi feito e pendências futuras |

### 4.2 `client/` — tudo que roda no navegador

```text
client/
├── index.html
├── public/
└── src/
    ├── App.tsx
    ├── main.tsx
    ├── index.css
    ├── pages/
    ├── components/
    ├── lib/
    ├── contexts/
    └── _core/hooks/
```

#### `client/index.html`

É o HTML mínimo que carrega a aplicação React. Você raramente altera esse arquivo; as mudanças visuais costumam ficar em `client/src/`.

#### `client/src/main.tsx`

É o ponto de partida do front-end. Ele faz quatro coisas importantes:

1. Cria o `QueryClient`, que administra cache de consultas.
2. Configura o cliente tRPC para chamar `/api/trpc`.
3. Envia cookies automaticamente com `credentials: "include"`.
4. Redireciona erros de acesso não autorizado para `/acesso`, guardando a rota original em `sessionStorage`.

Quando um usuário abre uma página protegida sem sessão, este arquivo é uma das primeiras partes a revisar.

#### `client/src/App.tsx`

Centraliza as rotas visíveis do sistema.

| URL | Página | Finalidade |
|---|---|---|
| `/` | `Home.tsx` | Landing page e lista pública de vagas |
| `/acesso` | `Access.tsx` | Cadastro e login local |
| `/vagas/:slug` | `JobDetail.tsx` | Detalhe de uma vaga |
| `/vagas/:slug/candidatar` | `ApplyJob.tsx` | Formulário da candidatura |
| `/candidaturas` | `MyApplications.tsx` | Acompanhamento do candidato |
| `/admin` | `AdminDashboard.tsx` | Dashboard administrativo |
| `/admin/vagas` | `AdminJobs.tsx` | Gestão de vagas |
| `/admin/candidatos` | `AdminCandidates.tsx` | Triagem de candidatos |
| `/admin/configuracoes` | `AdminSettings.tsx` | Configurações da plataforma |

> Se uma URL abre a tela 404, confira primeiro se a rota foi registrada em `App.tsx` e se a ordem das rotas dinâmicas está correta. Por exemplo, `/vagas/:slug/candidatar` precisa aparecer antes de `/vagas/:slug`.

#### `client/src/pages/`

É a pasta de telas completas. Uma página combina componentes visuais e chamadas tRPC.

| Arquivo | O que estudar nele |
|---|---|
| `Home.tsx` | Busca e filtros de vagas públicas; uso de `useQuery` e estados loading/erro/vazio |
| `JobDetail.tsx` | Leitura de parâmetro `slug` da URL e detalhe de oportunidade |
| `Access.tsx` | Login e cadastro com `localLogin` e `localRegister` |
| `ApplyJob.tsx` | Formulário, conversão do currículo para base64, validação de tamanho/tipo e envio da candidatura |
| `MyApplications.tsx` | Consulta de candidaturas pertencentes ao usuário logado |
| `admin/AdminDashboard.tsx` | Indicadores administrativos |
| `admin/AdminJobs.tsx` | Criar, editar, publicar, pausar e encerrar vagas |
| `admin/AdminCandidates.tsx` | Filtros, detalhe de candidatura e atualização de status |
| `admin/AdminSettings.tsx` | Dados da empresa e preferências de notificação |

#### `client/src/components/`

Guarda pedaços reutilizáveis da interface.

| Componente | Responsabilidade |
|---|---|
| `Brand.tsx` | Marca textual e ícone da empresa |
| `PublicHeader.tsx` | Menu da landing e atalhos para login/candidatura |
| `PublicFooter.tsx` | Rodapé público |
| `DashboardLayout.tsx` | Barra lateral, proteção visual do painel e menu do administrador |
| `AdminPageHeader.tsx` | Cabeçalho repetido das páginas administrativas |
| `JobRow.tsx` | Linha/cartão de vaga reutilizado na lista pública |
| `ErrorBoundary.tsx` | Evita que um erro de renderização derrube toda a tela |
| `components/ui/` | Componentes prontos de baixo nível: botão, input, select, dialog, tabela, sidebar etc. |

Você normalmente cria um componente novo quando um trecho visual aparece em duas ou mais páginas. Se só será usado uma vez, pode permanecer dentro da página.

#### `client/src/lib/`

| Arquivo | Responsabilidade |
|---|---|
| `trpc.ts` | Cria o hook tipado do tRPC; não coloque regras de negócio aqui |
| `recruitment.ts` | Funções de apresentação, como formatação de data e rótulos de status |
| `utils.ts` | Utilitários genéricos, como combinação de classes CSS |

#### `client/src/_core/hooks/useAuth.ts`

É o hook que diz se existe usuário logado. A tela chama `useAuth()` e recebe `user`, `loading`, `isAuthenticated` e `logout`. Ele consulta o procedimento `auth.me` no servidor.

---

### 4.3 `server/` — tudo que roda no Node.js

```text
server/
├── _core/
├── recruitment/
├── db.ts
├── routers.ts
├── storage.ts
└── localAuth.ts
```

#### `server/_core/`

Essa pasta contém a infraestrutura do servidor. Em geral, altere com cuidado porque ela é compartilhada por muitas funcionalidades.

| Arquivo | Finalidade |
|---|---|
| `index.ts` | Inicia Express, registra tRPC, storage e Vite/arquivos de produção |
| `trpc.ts` | Define `publicProcedure`, `protectedProcedure` e `adminProcedure` |
| `context.ts` | Identifica o usuário da requisição antes de cada chamada tRPC |
| `cookies.ts` | Define flags seguras do cookie de sessão; em HTTP local usa `SameSite=Lax` |
| `sdk.ts` | Assina e valida o JWT da sessão guardado no cookie |
| `env.ts` | Lê as variáveis de ambiente em um único lugar |
| `storageProxy.ts` | Expõe arquivos permitidos pelo armazenamento seguro |
| `notification.ts` | Integra o aviso de nova candidatura |
| `vite.ts` | Conecta o Vite ao Express no modo de desenvolvimento |
| `oauth.ts` | Callback legado de OAuth; o login local não depende dele |

**Permissões importantes em `trpc.ts`:**

```text
publicProcedure      → qualquer visitante pode usar
protectedProcedure   → exige sessão válida
adminProcedure       → exige sessão válida com role = admin
```

Se uma funcionalidade deve ser exclusiva do administrador, use `adminProcedure`. Não confie apenas em esconder o botão no front-end.

#### `server/routers.ts`

É a porta de entrada lógica da API. Ele agrupa procedimentos em dois blocos:

```text
auth.*          → cadastro, login, usuário atual e logout
recruitment.*   → vagas, candidaturas, administração e configurações
```

O login local funciona assim:

1. `auth.localRegister` recebe nome, e-mail e senha.
2. O Zod valida os dados.
3. `hashLocalPassword()` protege a senha com `scrypt`.
4. `createLocalUser()` salva o usuário no banco.
5. O servidor cria um JWT de sessão.
6. O JWT é salvo em cookie `httpOnly`.
7. Nas próximas chamadas, `context.ts` reconhece o usuário pelo cookie.

#### `server/localAuth.ts`

Contém apenas segurança de senha. Nunca salve ou compare senha pura no banco. O arquivo cria um salt aleatório, gera o hash com `scrypt` e compara hashes usando `timingSafeEqual`.

#### `server/db.ts`

É a camada de banco relacionada a usuários e autenticação. Atualmente possui:

| Função | Uso |
|---|---|
| `getDb()` | Cria a conexão Drizzle usando `DATABASE_URL` |
| `upsertUser()` | Cria/atualiza um usuário conhecido |
| `getUserByOpenId()` | Busca usuário pela chave interna de sessão |
| `getUserByEmail()` | Busca usuário para login local |
| `createLocalUser()` | Cria a conta; a primeira conta do banco recebe papel `admin` |

#### `server/recruitment/`

Essa é a pasta mais importante para regras de negócio da plataforma.

| Arquivo | Responsabilidade |
|---|---|
| `contracts.ts` | Schemas Zod de vagas, candidatura, filtros, configurações e status |
| `router.ts` | Procedimentos tRPC públicos, do candidato e administrativos |
| `db.ts` | Consultas e gravações relacionadas a vagas, candidatos e candidaturas |
| `domain.ts` | Regras puras: publicação, encerramento, etapa e histórico |
| `*.test.ts` | Testes de contratos, permissões, regras do domínio, notificações e rotas |

#### `server/recruitment/router.ts`: mapa das APIs

| Procedimento | Permissão | O que faz |
|---|---|---|
| `recruitment.public.settings` | Pública | Lê informações institucionais |
| `recruitment.public.jobs` | Pública | Lista vagas publicadas com filtros |
| `recruitment.public.jobBySlug` | Pública | Lê uma vaga específica |
| `recruitment.applications.submit` | Logado | Envia currículo e cria candidatura |
| `recruitment.applications.mine` | Logado | Lista candidaturas do próprio usuário |
| `recruitment.applications.resumeUrl` | Dono | Obtém link temporário do próprio currículo |
| `recruitment.admin.overview` | Admin | Lê métricas do dashboard |
| `recruitment.admin.jobs.*` | Admin | Cria, edita e lista vagas |
| `recruitment.admin.applications.*` | Admin | Filtra, detalha e atualiza candidaturas |
| `recruitment.admin.settings.*` | Admin | Lê e salva configurações |

---

### 4.4 `drizzle/` — banco e migrações

| Arquivo/pasta | Para que serve |
|---|---|
| `schema.ts` | Fonte de verdade TypeScript das tabelas |
| `0000_*.sql`, `0001_*.sql`, `0002_*.sql` | Histórico de alterações aplicáveis ao banco |
| `meta/` | Metadados do Drizzle para comparar versões do schema |
| `relations.ts` | Arquivo reservado para relações declarativas, caso queira expandir o ORM |

### Como alterar o banco com segurança

1. Altere `drizzle/schema.ts`.
2. Gere uma migração:

   ```bash
   pnpm drizzle-kit generate
   ```

3. Leia o novo arquivo SQL criado em `drizzle/`.
4. Confirme se não há `DROP TABLE` ou alteração que apague dados sem querer.
5. Aplique a migração:

   ```bash
   pnpm drizzle-kit migrate
   ```

> **Nunca edite uma migração já aplicada em produção.** Para corrigir algo, crie uma nova migração.

---

## Acesso administrativo na versão hospedada

A versão publicada está disponível em `https://recruitapp-hoarpfzu.manus.space`. Para acessar a administração, entre primeiro em `/acesso` com uma conta cujo campo `role` seja `admin` e, depois, abra `/admin` ou use o botão **Painel** no cabeçalho. A rota administrativa é protegida no servidor por `adminProcedure`; visitantes e usuários comuns recebem a mensagem **Acesso restrito** e podem retornar ao site público. A verificação visual publicada realizada sem uma sessão administrativa disponível confirmou esse bloqueio. A validação reproduzível da permissão está nos testes `server/recruitment/access.test.ts` e `server/recruitment/router.business.test.ts`: eles comprovam que visitante/usuário comum são rejeitados e que um contexto com `role: "admin"` consegue executar operações administrativas simuladas. Como nenhuma credencial foi solicitada ou usada nesta revisão, o acesso com sessão administrativa real no domínio não foi reexecutado; essa é uma limitação explícita da validação, não uma liberação da proteção.

## 5. Entendendo as tabelas do banco

| Tabela | O que guarda | Ligações principais |
|---|---|---|
| `users` | Contas, e-mail, hash de senha, papel e última entrada | Pode virar candidato; administradores criam vagas e alteram status |
| `jobs` | Vagas e seu ciclo de publicação | Criada por um usuário; recebe candidaturas |
| `candidates` | Perfil profissional de uma pessoa candidata | Tem um `userId` único |
| `applications` | Ligação entre candidato, vaga e currículo | Uma candidatura por candidato por vaga |
| `applicationHistory` | Histórico de mudanças de etapa/status | Uma entrada a cada atualização administrativa |
| `platformSettings` | Dados institucionais e configuração de notificações | Uma configuração global da plataforma |

### Ciclo de uma vaga

```text
Rascunho → Publicada → Pausada ou Encerrada
```

Os valores internos usados no banco são `draft`, `published`, `paused` e `closed`. Ao publicar, a regra de domínio registra `publishedAt`; ao encerrar, registra `closedAt`.

### Ciclo de uma candidatura

```text
Recebida → Em triagem → Entrevista → Proposta → Contratado
                                  └──────────→ Recusado
```

Os valores internos aceitos são `received`, `screening`, `interview`, `offer`, `hired`, `rejected` e `withdrawn`.

---

## 6. Fluxos completos que você deve entender

### 6.1 Cadastro e login local

```mermaid
sequenceDiagram
  participant B as Navegador
  participant A as Access.tsx
  participant R as server/routers.ts
  participant DB as MySQL
  participant C as Cookie de sessão

  B->>A: Preenche cadastro ou login
  A->>R: auth.localRegister ou auth.localLogin
  R->>DB: Busca/cria usuário
  R->>R: Gera/verifica hash de senha
  R->>C: Define JWT httpOnly
  R-->>A: Retorna usuário e papel
  A->>B: Vai para /admin ou /candidaturas
```

**Ponto importante:** em um banco vazio, a primeira conta criada recebe `role = admin`. Crie primeiro sua conta administrativa e depois, se quiser testar candidaturas, crie outra conta com outro e-mail.

### 6.2 Publicação de vaga

1. O administrador abre `/admin/vagas`.
2. `AdminJobs.tsx` envia os dados pelo procedimento `recruitment.admin.jobs.create` ou `update`.
3. `server/recruitment/contracts.ts` valida campos obrigatórios.
4. `server/recruitment/domain.ts` calcula o comportamento de publicação/encerramento.
5. `server/recruitment/db.ts` persiste na tabela `jobs`.
6. A tela invalida/refaz a consulta e mostra o resultado atualizado.

### 6.3 Envio de candidatura e currículo

1. A pessoa abre uma vaga e entra em `/vagas/:slug/candidatar`.
2. `ApplyJob.tsx` valida extensão e tamanho do arquivo.
3. O arquivo é convertido em base64 para transmissão pela API.
4. O servidor valida novamente tamanho e formato: o navegador nunca é a única barreira.
5. `storagePut()` envia o arquivo ao armazenamento configurado.
6. A aplicação salva a chave do arquivo, não os bytes do currículo, no banco.
7. Uma notificação é disparada se estiver habilitada.

### 6.4 Download de currículo

O currículo não deve ser público. A rota de download verifica primeiro se a pessoa é dona da candidatura ou se é administradora. Só depois ela cria um link temporário com `storageGetSignedUrl()`.

---

## 7. Como corrigir problemas comuns

| Sintoma | Causa provável | O que verificar |
|---|---|---|
| `pnpm: command not found` | pnpm não instalado | Rode `npm install -g pnpm` e reabra o terminal |
| `getaddrinfo ENOTFOUND HOST` | `.env` ainda usa `HOST` de exemplo | Configure `DATABASE_URL` com `127.0.0.1` e o nome do banco |
| `NODE_ENV não é reconhecido` | Script Windows antigo | O projeto já usa `cross-env`; baixe o pacote atualizado e rode `pnpm install` |
| Login abre site externo | Pacote antigo ou `.env`/código desatualizado | Use a versão com login local e acesse `/acesso` |
| Não consigo entrar no painel | Conta tem papel `user` | Em banco novo, recrie o banco e cadastre primeiro a conta administrativa; em banco existente, altere `role` para `admin` com cuidado |
| Tela não mostra vaga | Vaga não está `published` | Entre no painel, abra a vaga e publique |
| Erro ao salvar currículo | Armazenamento não configurado | Revise credenciais de storage em `.env` e `server/storage.ts` |
| Alterei o schema e deu erro | Migração não foi criada/aplicada | Rode `pnpm drizzle-kit generate` e depois `pnpm drizzle-kit migrate` |
| Página branca ou erro no navegador | Erro de interface ou API | Veja o terminal do `pnpm dev`, depois abra o console do navegador com `F12` |

### Checklist de depuração

Sempre siga esta ordem antes de fazer uma alteração grande:

```bash
pnpm check
pnpm test
pnpm build
```

Se a mudança envolver banco, acrescente:

```bash
pnpm drizzle-kit generate
pnpm drizzle-kit migrate
```

Se a mudança envolver interface, confirme no navegador em dois tamanhos: desktop e tela de celular.

---

## 8. Onde mudar cada coisa

| Você quer mudar... | Arquivos mais prováveis |
|---|---|
| Nome, textos e marca | `client/src/components/Brand.tsx`, `Home.tsx`, `AdminSettings.tsx`, `VITE_APP_TITLE` |
| Menu público | `client/src/components/PublicHeader.tsx` |
| Menu administrativo | `client/src/components/DashboardLayout.tsx` |
| Aparência global | `client/src/index.css` |
| Nova página | Crie em `client/src/pages/` e registre em `client/src/App.tsx` |
| Nova API | Adicione em `server/routers.ts` ou `server/recruitment/router.ts` |
| Nova tabela/campo | `drizzle/schema.ts`, depois gere migração |
| Regras de vaga/status | `server/recruitment/domain.ts` |
| Consulta ao banco | `server/recruitment/db.ts` |
| Regras de formulário | `server/recruitment/contracts.ts` |
| Login/senha/sessão | `server/routers.ts`, `server/localAuth.ts`, `server/_core/cookies.ts` |
| Arquivos/currículos | `server/storage.ts` e `server/_core/storageProxy.ts` |
| Teste de uma regra | Crie ou atualize `server/**/*.test.ts` |

---

## 9. Roteiro sugerido de estudos

| Dia | Meta | Arquivos para abrir |
|---|---|---|
| 1 | Rodar o projeto e entender as rotas | `package.json`, `App.tsx`, `Home.tsx` |
| 2 | Entender interface e componentes | `PublicHeader.tsx`, `Brand.tsx`, `DashboardLayout.tsx`, `index.css` |
| 3 | Entender login local | `Access.tsx`, `server/routers.ts`, `server/localAuth.ts`, `cookies.ts` |
| 4 | Entender banco e migrações | `drizzle/schema.ts`, `server/db.ts`, arquivos SQL em `drizzle/` |
| 5 | Entender vagas e candidatura | `ApplyJob.tsx`, `server/recruitment/contracts.ts`, `router.ts`, `db.ts` |
| 6 | Entender administração | `AdminJobs.tsx`, `AdminCandidates.tsx`, `AdminSettings.tsx` |
| 7 | Criar uma melhoria pequena e testar | Escolha uma das sugestões abaixo |

### Exercícios seguros para aprender

1. **Alterar um texto da landing page:** mude um título em `Home.tsx`, veja no navegador e volte se não gostar.
2. **Criar um campo visual em configurações:** adicione um campo ao formulário, sem salvar ainda, para entender estado e inputs.
3. **Adicionar filtro de localização nas vagas:** comece no formulário da home, depois ajuste o schema Zod, depois a consulta em `server/recruitment/db.ts`.
4. **Adicionar um status novo de candidatura:** esse é um exercício avançado porque exige schema, contratos, domínio, telas e testes.

---

## 10. Boas práticas para não quebrar o projeto

1. **Não altere `node_modules/`.** Essas bibliotecas são recriadas por `pnpm install`.
2. **Não coloque senha ou chave no Git.** Mantenha segredos só em `.env`.
3. **Não salve currículo como BLOB no MySQL.** Armazene apenas a chave/URL do arquivo; o projeto já segue esse padrão.
4. **Não proteja uma função apenas escondendo botão.** A permissão deve existir no servidor com `protectedProcedure` ou `adminProcedure`.
5. **Não mude a tabela sem migração.** O TypeScript pode compilar, mas o MySQL continuará com a estrutura antiga.
6. **Não edite `pnpm-lock.yaml` à mão.** Use o pnpm para atualizar dependências.
7. **Escreva teste quando alterar regra de negócio.** Exemplos existentes estão em `server/recruitment/*.test.ts`.
8. **Faça uma alteração por vez.** Rode `pnpm check` e teste a tela antes da próxima mudança.

---

## 11. Próximo nível: melhorias que fazem sentido

| Melhoria | Onde começar |
|---|---|
| Recuperação de senha | Novo token no banco, procedimento tRPC e tela em `pages/` |
| Exclusão de vaga | `AdminJobs.tsx`, `recruitment/router.ts`, `recruitment/db.ts` e teste |
| E-mail real de notificação | Adaptar `server/_core/notification.ts` para seu provedor de e-mail |
| Upload direto ao S3 | Evoluir `server/storage.ts` com URL pré-assinada e progresso no cliente |
| Painel de perfil do candidato | Nova rota, tabela/campos se necessário e página em `client/src/pages/` |
| Logs de auditoria | Nova tabela para registrar ações de administradores |
| Permissões adicionais | Estender o enum de `role`, atualizar `adminProcedure` e testes |

---

## 12. Resumo para consultar rapidamente

```text
Tela com problema?            → client/src/pages/
Componente repetido?          → client/src/components/
Rota não abre?                → client/src/App.tsx
API não responde?             → server/routers.ts ou server/recruitment/router.ts
Regra de negócio errada?      → server/recruitment/domain.ts
Consulta/gravação errada?     → server/recruitment/db.ts
Tabela/campo não existe?      → drizzle/schema.ts + migração
Login não funciona?           → Access.tsx + server/routers.ts + localAuth.ts
Sessão cai no localhost?      → server/_core/cookies.ts
Currículo falha?              → server/storage.ts + configuração de ambiente
Quer conferir segurança?      → testes em server/**/*.test.ts
```

Ao estudar, abra dois arquivos ao mesmo tempo: uma página de `client/src/pages/` e o procedimento correspondente em `server/recruitment/router.ts`. Depois siga a chamada até `server/recruitment/db.ts`. Essa é a forma mais eficiente de entender o projeto de ponta a ponta.

## Identidade visual Point Media e paleta

A marca visual agora utiliza a logo Point Media hospedada no armazenamento persistente do projeto, substituindo o ícone isolado com a letra “P” no cabeçalho público e no painel administrativo. A interface usa a seguinte paleta: rosa vibrante `#E83F8F`, rosa escuro `#C62F73` como variação de interação, azul `#6338EE`, verde-lima `#B6DB00`, lima claro `#EAF6AD`, azul profundo `#274DEA` e preto `#000000`. O valor do rosa enviado originalmente estava incompleto (`#E?`), por isso foi adotado `#E83F8F`, próximo ao rosa presente na logo.

Os tokens globais ficam em `client/src/index.css`. Para estudar a manutenção visual, procure os nomes `--brand-pink`, `--brand-blue`, `--brand-lime`, `--brand-lime-light`, `--brand-deep-blue` e `--brand-black`. A origem da logo fica centralizada em `client/src/components/Brand.tsx`, evitando duplicar o endereço do asset em cada tela.

## Camada Laravel para o banco

A pasta `laravel-api/` contém uma aplicação Laravel separada, com modelos Eloquent, migrations compatíveis com as tabelas camelCase existentes, seeder idempotente de vagas e as rotas `GET /api/jobs` e `GET /api/jobs/{slug}`. Ela foi mantida separada da API tRPC para que o site publicado continue estável enquanto o estudo e a migração acontecem por etapas.

A camada foi validada com PHP 8.3, drivers `pdo_mysql` e `pdo_sqlite`, `php artisan migrate:fresh --seed --force`, `php artisan test` e requisições reais ao servidor Laravel. A suíte Laravel passou com 5 testes e 10 asserções; a suíte principal passou com 29 testes. Para usar o MySQL do XAMPP, configure o arquivo local `laravel-api/.env` com `DB_CONNECTION=mysql`, `DB_HOST=127.0.0.1`, `DB_PORT=3306`, `DB_DATABASE=plataforma_recrutamento`, `DB_USERNAME=root` e a senha correspondente, sem enviar esse arquivo ao Git.

### Comentários didáticos no código

Os comentários marcados com `[ESTUDO]` foram adicionados somente em decisões que exigem mais contexto: normalização de slugs, bootstrap idempotente das vagas demonstrativas e filtragem de oportunidades. No módulo Laravel, os comentários explicam a compatibilidade das migrations, o motivo de não usar a tabela de filas padrão e o funcionamento do `updateOrCreate`.

### Revisão de linguagem da interface

Foi feita uma revisão dos textos visíveis nas telas principais. Na home, a apresentação passou a usar frases mais diretas, como “Encontre oportunidades para criar histórias de marca” e “Projetos que encontram as pessoas certas”. Na tela de acesso, “Acesse sua área” foi ajustado para “Entre na sua área”, com instruções separadas para entrar e criar conta. No formulário, “Sua história para” passou a ser “Apresente sua trajetória para”, e as orientações sobre currículo e uso de dados ficaram mais objetivas. No perfil, os rótulos agora falam diretamente com a pessoa candidata, como “Meu perfil profissional”, “Resumo do seu perfil”, “Currículo anexado” e “Etapa atual”. No painel, “Dashboard” foi substituído por “Visão geral” e “Toggle navigation” por “Alternar navegação”. A auditoria final considerou as telas públicas, candidatura, perfil e administração, deixando a vitrine técnica de componentes fora da experiência real do usuário.
