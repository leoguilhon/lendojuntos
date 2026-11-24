# Semana 13 — validação por teclado e apresentação adaptável

## Escopo e estado da entrega

O lote originalmente previsto para 16/11 a 22/11/2026 foi executado tecnicamente em 24/11/2026. Foram percorridos F01–F06 sem ponteiro, retestados os oito diálogos e os dois menus de ações e avaliadas T01–T09 em condições automatizadas equivalentes a reflow de 200%/400%, espaçamento de texto do WCAG 1.4.12 e cores forçadas.

Esta entrega não declara a Semana 13 integralmente concluída. O computador de execução não possui NVDA e uma automação em navegador não permite julgar a fala de um leitor de tela. Zoom real do navegador, tema real de alto contraste do Windows, apresentação ao clube e feedback de participantes também exigem uma sessão humana. O [roteiro da sessão](semana-13-roteiro-nvda-feedback.md) deixa esses passos prontos sem fabricar evidências.

## Correções resultantes

### S13-001 — overflow decorativo nas telas autenticadas

Em 320 e 640 CSS px, as formas decorativas fixas de `.app-frame::before` e `.app-frame::after` ampliavam a largura rolável do documento. A largura medida chegava a 404 px em viewport de 320 px e a 724 px em viewport de 640 px. Os elementos não transmitem conteúdo e agora ficam ocultos abaixo de 840 px. Depois da correção, `scrollWidth` não supera `clientWidth` nas nove telas avaliadas.

### S13-002 — localização do erro de comentário vazio

Ao tentar revisar um comentário vazio, a mensagem ficava associada por `aria-describedby`, mas o foco permanecia no botão. O compositor agora devolve o foco à área de texto após renderizar o erro, preservando o conteúdo e tornando problema e instrução imediatamente localizáveis por teclado e tecnologia assistiva.

## Suíte reproduzível

```powershell
cd frontend
npm run test:week13
```

A suíte está em [`frontend/tests/week13.spec.ts`](../frontend/tests/week13.spec.ts) e usa a API simulada, sem alterar dados reais. Capturas de reflow e cores forçadas são anexadas ao relatório HTML do Playwright, gerado localmente em `frontend/playwright-report/`.

## Resultados de 24/11/2026

| Porta de qualidade | Resultado |
| --- | --- |
| ESLint | aprovado |
| TypeScript + build Vite | aprovado; 126 módulos transformados |
| Playwright + axe | 28/28 testes aprovados, incluindo 17 cenários específicos da Semana 13 |
| Lighthouse — login | 100 em acessibilidade; 10 itens manuais preservados |
| Lighthouse — cadastro | 100 em acessibilidade; 10 itens manuais preservados |

| Recorte | Resultado automatizado | Limite da evidência |
| --- | --- | --- |
| F01 — cadastro, entrada, erro e saída | aprovado somente com teclado | não confirma a fala do NVDA |
| F02 — localizar, favoritar e ingressar | aprovado somente com teclado; estados e feedback conferidos | respostas da API simuladas |
| F03 — leitura, situação e curtida | aprovado somente com teclado; histórico visual atualizado | persistência simulada |
| F04 — encontro e presença | aprovado somente com teclado nos dois estados | persistência simulada |
| F05 — erro, revisão e publicação de comentário | aprovado somente com teclado; foco corrigido no campo inválido | anúncio audível ainda pendente |
| F06 — administração | oito diálogos aprovados em abertura, foco interno, ciclo de `Tab`, `Escape` e retorno; menus aprovados em expandir/recolher | não confirma navegação em modo de leitura |
| T01–T09 a 320 CSS px com espaçamento 1.4.12 | aprovado sem overflow; zero violação axe | equivale ao reflow, mas não substitui zoom real |
| Painel a 640 e 320 CSS px | aprovado, operável e sem overflow | inspeção em zoom real pendente |
| `forced-colors: active` emulado | foco, diálogo, painel e estados preservados; zero violação axe fora da regra de contraste | tema real do Windows pendente |

O axe não é usado para decidir contraste durante `forced-colors`: nesse modo o sistema substitui as cores e o motor reporta falsos contrastes contra preto para valores CSS que já não determinam a apresentação final. A regra foi excluída somente nesse ensaio; foco, semântica e demais regras continuaram ativas. A inspeção em tema real permanece no backlog.

## Interpretação

Os 17 cenários específicos da Semana 13 passaram após duas correções. Eles complementam, sem substituir, a regressão existente com axe e Lighthouse. Não foi encontrada outra barreira reproduzível no recorte automatizável.

VAL-001 continua pendente até F01–F06 serem ouvidos em NVDA com o navegador em primeiro plano. VAL-002 está parcialmente atendido: reflow, espaçamento e cores forçadas emuladas passaram; zoom real e alto contraste real continuam pendentes. O estado consolidado está no [backlog residual](semana-13-backlog-residual.md).
