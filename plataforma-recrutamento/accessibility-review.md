# Revisão de acessibilidade e interface

## Escopo revisado

| Área | Evidência verificada | Resultado |
|---|---|---|
| Estrutura pública | Cabeçalho, navegação, seções de conteúdo, rodapé e links de retorno foram organizados em elementos semânticos. | Aprovado para a estrutura implementada. |
| Formulários | Campos de candidatura, criação de vaga e configurações utilizam `Label` associado a identificadores de campo, campos obrigatórios e mensagens de erro por contexto. | Aprovado para os fluxos implementados. |
| Foco e teclado | Botões, links, campos e componentes de seleção são controles nativos ou componentes com foco visível; nenhum fluxo depende exclusivamente de interação por mouse. | Aprovado por inspeção dos componentes. |
| Contraste | Texto grafite sobre branco/cinza claro e ações coral sobre superfícies claras ou grafite foram revisados nas capturas desktop e mobile. | Aprovado para a paleta adotada. |
| Estados e feedback | Carregamento, vazio, erro, confirmação de candidatura, acesso bloqueado e indisponibilidade de vaga possuem conteúdo textual e ações de recuperação. | Aprovado. |
| Responsividade | Capturas desktop e 390 px confirmaram o reflow da landing e do dashboard sem rolagem horizontal dos elementos principais. | Aprovado. |

## Aderência às referências

As interfaces preservam a composição observada nos PDFs: paleta grafite, branco e coral; hero editorial com amplo respiro; cartões leves; tabela operacional; barra lateral administrativa escura com item ativo coral; e triagem em dois painéis. A implementação mantém componentes interativos e estados vazios reais, sem preencher a plataforma com oportunidades ou candidaturas fictícias.

## Verificação de permissão

Uma sessão de navegador sem o papel administrativo recebeu a tela explícita de **Acesso restrito** ao abrir a rota de gestão de vagas. Isso confirma que o bloqueio de interface acompanha as validações de procedimento no servidor; as capturas do painel autenticado foram realizadas no ambiente de pré-visualização com o perfil administrativo do projeto.

## Navegação autenticada

Com a sessão autenticada, a rota inicial carregou a landing pública com os atalhos **Painel** e **Enviar currículo**. A rota `/candidaturas` carregou a área de acompanhamento, mantendo links de retorno para as vagas e para a página inicial pela marca. O painel administrativo passou a oferecer retorno explícito pelo ícone de marca e pelo item **Ver site público** no menu da conta.

## Verificação após limpeza do pacote

Após remover componentes de runtime e referências de marca do pacote distribuído, a landing pública continuou carregando com a sessão autenticada, atalhos de painel e candidatura, busca de vagas e uma oportunidade publicada. A validação de tipagem, testes automatizados e build também foi concluída nessa versão.

A navegação autenticada para `/admin` foi verificada após a limpeza: a sessão persistiu, o dashboard administrativo exibiu os indicadores reais de uma vaga e uma candidatura, e os controles de retorno ao site público permaneceram disponíveis.
