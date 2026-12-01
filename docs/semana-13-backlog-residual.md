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

## Complemento de 30/11/2026

O zoom nativo da aba foi verificado a 200% e 400% nas nove telas com Chromium. As medições passaram sem rolagem horizontal. O teste também ajustou e restaurou a fonte pelo painel, via teclado, nos dois níveis.

A inspeção das capturas mostrou que a borda do controle cortava parte do indicador de foco dos botões de ajuste. O contorno foi movido para dentro dos botões e passou a ser verificado no teste de zoom.

| ID | Situação atual | Evidência restante |
| --- | --- | --- |
| VAL-001 | Pendente | Sessão com NVDA nos fluxos F01–F06 e no painel |
| VAL-002a | Medições e operação do painel aprovadas em zoom nativo | Inspeção visual de corte, sobreposição e foco nas nove telas, conforme o roteiro |
| VAL-002b | Emulação de cores forçadas verificada | Inspeção com um tema real de contraste do Windows |
| EXT-001 | Pendente | Apresentação ao clube e registro de feedback real |

As [evidências da Semana 14](evidencias-acessibilidade/semana-14/) acompanham o [relatório final de acessibilidade](academico/Relat%C3%B3rio%20Final%20de%20Acessibilidade%20-%20LendoJuntos.pdf).
