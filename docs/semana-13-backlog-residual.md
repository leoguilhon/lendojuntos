# Semana 13 — backlog residual

## Estado em 24/11/2026

| ID | Estado | Prioridade | Item | Próxima evidência necessária |
| --- | --- | :---: | --- | --- |
| S13-001 | Concluído | P1 | overflow horizontal causado por formas decorativas em 320/640 CSS px | reteste automatizado aprovado em T03–T09 e painel |
| S13-002 | Concluído | P1 | foco permanecia no botão após comentário vazio | F05 automatizado aprovado com foco no campo e erro associado |
| VAL-001 | Pendente de validação | VAL | F01–F06 e painel com NVDA em primeiro plano | preencher Bloco A do roteiro humano |
| VAL-002a | Parcial | VAL | reflow e espaçamento WCAG 1.4.12 | automatização aprovada; repetir zoom real em 200%/400% |
| VAL-002b | Pendente de validação | VAL | tema real de alto contraste do Windows | preencher Bloco B do roteiro humano |
| EXT-001 | Pendente externo | P1 | apresentação ao clube e feedback de participantes | realizar sessão e preencher Bloco C |

## Decisão de encerramento

Não há falha automática aberta depois das correções S13-001 e S13-002. Ainda assim, VAL-001, parte de VAL-002 e EXT-001 não podem ser convertidos em aprovação com base em DOM, árvore de acessibilidade, viewport emulado, axe ou Lighthouse.

A Semana 13 deve ser considerada **tecnicamente executada no recorte automatizável, mas ainda não encerrada academicamente**. O encerramento ocorre quando:

- F01–F06 e o painel forem executados com NVDA e os resultados forem registrados;
- zoom real de 200%/400% e um tema real de alto contraste forem inspecionados;
- a versão for apresentada ao clube e o feedback real, inclusive ausência de barreiras caso seja o resultado observado, for documentado;
- qualquer novo achado for corrigido e retestado ou mantido neste backlog com prioridade e justificativa.
