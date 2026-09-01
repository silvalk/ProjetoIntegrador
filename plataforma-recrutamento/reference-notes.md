# Referências visuais e funcionais

## Landing page pública

| Elemento | Referência observada | Diretriz de implementação |
|---|---|---|
| Identidade | Marca compacta com monograma em quadrado coral e nome ao lado. | Utilizar marca textual provisória com monograma coral, de fácil substituição nas configurações. |
| Navegação | Cabeçalho branco, leve e minimalista; ações “Entrar” e “Enviar Currículo”. | Manter cabeçalho fixável e CTAs com hierarquia clara. |
| Hero | Grande título em duas linhas, com “Talentos” em coral; texto breve e duas ações. | Adotar tipografia forte, ampla área em branco e CTAs de candidatura e vagas. |
| Benefícios | Faixa em cinza muito claro com três cartões de borda discreta e ícones coral. | Reproduzir a estrutura em uma seção institucional responsiva. |
| Vagas | Linhas brancas compactas com ícone, título, metadados, tags e ação à direita. | Construir busca e listagem de vagas com filtros e links para detalhes/candidatura. |
| Encerramento | CTA amplo em fundo grafite e rodapé claro. | Preservar o contraste de um bloco final de conversão. |

## Acesso administrativo

| Elemento | Referência observada | Diretriz de implementação |
|---|---|---|
| Estrutura | Tela em duas colunas: painel institucional grafite e formulário branco. | Criar rota de acesso responsiva que reduz para uma coluna no celular. |
| Linguagem visual | Fundo muito escuro, texto branco/cinza e destaque coral. | Aplicar a mesma paleta na experiência pública e administrativa. |
| Formulário | Campos de e-mail e senha, lembrar-me, recuperação e botão coral. | Conectar a ação de entrada ao OAuth da plataforma; manter a aparência de painel administrativo. |
| Candidato | Link secundário de envio de currículo abaixo do acesso. | Direcionar para a lista de vagas e candidatura, sem expor recursos administrativos. |

## Painel administrativo e vagas

| Elemento | Referência observada | Diretriz de implementação |
|---|---|---|
| Navegação administrativa | Barra lateral grafite com marca, itens com ícones lineares, item ativo coral e perfil no rodapé. | Reutilizar a estrutura do componente de dashboard do projeto, adaptando ícones, marca e rotas administrativas protegidas. |
| Dashboard | Título e subtítulo, cartões de indicadores, gráfico/estado de distribuição e tabela recente. | Exibir indicadores reais derivados das vagas e candidaturas, além de estados vazios honestos quando não houver dados. |
| Gestão de vagas | Título com contagem, ação principal coral, abas por status, busca e tabela com dados operacionais. | Criar tela com filtros, busca, cadastro/edição e ações de publicar, pausar e encerrar. |
| Tabela | Linhas amplas, ícone contextual, metadados em cinza, badges de status e menu de ações. | Aplicar a mesma hierarquia a vagas e candidatos, preservando acessibilidade e adaptação móvel. |

## Indicadores e triagem

| Elemento | Referência observada | Diretriz de implementação |
|---|---|---|
| Indicadores | Quatro cartões no topo com totais, percentual e ícones de vaga, pessoas, tendência e IA. | Mostrar vagas abertas, candidaturas, candidaturas aprovadas e taxa de avanço, evitando métricas fictícias. |
| Tendência | Gráfico de linhas e distribuição por status no dashboard de referência. | Apresentar distribuição derivada do banco quando houver dados e estado vazio informativo quando a base estiver vazia. |
| Triagem | Lista pesquisável de candidatos à esquerda; detalhe completo e ações à direita. | Implementar busca, filtros por vaga/status e painel de detalhe da candidatura. |
| Perfil do candidato | Exibe cargo, experiência, status, compatibilidade, competências e percepções. | Exibir dados informados pelo candidato; não inventar pontuações ou análises automatizadas sem integração específica. |
| Decisão | Botões destacados de aprovar, rejeitar e ver currículo. | Oferecer atualização de etapa com histórico de mudança e acesso autorizado a um link seguro do currículo. |

## Fluxo do candidato

| Elemento | Referência observada | Diretriz de implementação |
|---|---|---|
| Cabeçalho | Seta de retorno, marca e ações “Enviar Currículo” e “Minhas Candidaturas”. | Oferecer navegação clara entre vagas, formulário e acompanhamento; no celular, preservar ações acessíveis. |
| Formulário | Cartões separados para informações pessoais, profissionais e currículo. | Organizar dados em seções, com validação de campos e mensagem de privacidade. |
| Dados profissionais | Área, tempo de experiência, competências e apresentação livre. | Persistir os dados na candidatura, vinculados à vaga específica. |
| Envio de currículo | Área pontilhada de arrastar/soltar; aceita PDF, DOC e DOCX; limite visível. | Validar extensão e tamanho no cliente e no servidor, transferir ao armazenamento privado e guardar a chave na candidatura. |
| Minhas candidaturas | Lista de cartões com vaga, departamento, data, etapa e status. | Mostrar somente candidaturas vinculadas ao usuário autenticado, com estados “em análise”, “avançou” e “não selecionado”. |
