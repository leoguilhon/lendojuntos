# LendoJuntos

Aplicacao web desenvolvida como Projeto de Extensao para apoiar a organizacao de clubes do livro em um unico ambiente. O sistema concentra clubes, livros, encontros, confirmacoes de presenca, comentarios e historico de leitura.

## Visao geral

O MVP foi pensado para grupos que hoje dependem de conversas dispersas, planilhas e redes sociais genericas para organizar leituras coletivas. O foco do projeto e oferecer uma experiencia simples para:

- cadastrar e autenticar usuarios
- criar e administrar clubes de leitura
- ingressar em clubes e acompanhar membros
- cadastrar livros e manter apenas uma leitura ativa por clube
- planejar encontros e registrar presencas
- comentar livros e encontros
- consultar historico de leituras concluidas

## Stack atual

- Frontend: React 19 + TypeScript + Vite
- Backend: FastAPI
- Persistencia: PostgreSQL com SQLAlchemy
- Autenticacao: token Bearer opaco com expiracao configuravel
- Empacotamento: Dockerfiles para frontend e backend + `docker-compose.yml`

## Estrutura

```txt
projeto-extensao/
|-- backend/
|   |-- app/
|   |-- tests/
|   |-- Dockerfile
|   `-- requirements.txt
|-- frontend/
|   |-- src/
|   |-- public/
|   |-- Dockerfile
|   `-- nginx.conf
|-- docs/
|-- .env.example
`-- docker-compose.yml
```

## Como executar localmente

### 1. Banco de dados

```powershell
docker compose up -d postgres
```

O PostgreSQL ficara disponivel em `127.0.0.1:5432` para a rede local e em `postgres:5432` dentro do Docker Compose.

### 2. Backend

```powershell
cd backend
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
uvicorn app.main:app --reload
```

API disponivel em `http://127.0.0.1:8000`.

### 3. Frontend

```powershell
cd frontend
npm install
npm run dev
```

Interface disponivel em `http://127.0.0.1:5173`.

### 4. Stack completa com Docker

```powershell
docker compose up --build
```

Frontend publicado em `http://127.0.0.1:4173`, backend em `http://127.0.0.1:8000` e PostgreSQL em `127.0.0.1:5432`.

## Variaveis de ambiente

Use `.env.example` como base:

```env
API_TITLE=LendoJuntos API
POSTGRES_DB=lendojuntos
POSTGRES_USER=postgres
POSTGRES_PASSWORD=postgres
DATABASE_URL=postgresql+psycopg://postgres:postgres@localhost:5432/lendojuntos
ACCESS_TOKEN_EXPIRE_MINUTES=480
ENABLE_SEED_DATA=true
CORS_ORIGINS=http://localhost:5173,http://127.0.0.1:5173,http://localhost:4173,http://127.0.0.1:4173
VITE_API_BASE_URL=http://localhost:8000
```

## Persistencia

Os dados de usuarios, clubes, livros, encontros, comentarios, favoritos, curtidas e tokens de autenticacao agora sao persistidos no PostgreSQL. O backend cria as tabelas automaticamente na inicializacao e, se `ENABLE_SEED_DATA=true`, carrega os dados de demonstracao apenas quando o banco ainda estiver vazio.

## Dados de demonstracao

Quando `ENABLE_SEED_DATA=true`, a API sobe com usuarios e um clube de exemplo. Conta principal:

- E-mail: `ana@lendojuntos.test`
- Senha: `123456`

## Validacao e testes

Comandos utilizados para validacao local:

```powershell
cd frontend
npx playwright install chromium --no-shell
npm run lint
npm run build
npm run test:a11y
npm run test:a11y:lighthouse
npm run validate:week13
```

```powershell
cd backend
.venv\Scripts\Activate.ps1
python -m unittest discover -s tests -v
python -m py_compile app\main.py
```

## Documentacao complementar

- Cronograma academico: `docs/academico/`
- Artefatos de modelagem: `docs/artefatos-modelagem/`
- Semana 1, parte 1 — continuidade da intervencao, publico, barreiras e impacto social: [docs/semana-01-parte-1-intervencao.md](docs/semana-01-parte-1-intervencao.md)
- Semana 1, parte 2 — acessibilidade digital e matriz WCAG 2.2 A/AA: [docs/semana-01-parte-2-wcag.md](docs/semana-01-parte-2-wcag.md)
- Semana 2 — checklist eMAG 3.1 aplicado ao produto: [docs/semana-02-checklist-emag.md](docs/semana-02-checklist-emag.md)
- Semana 2 — experimentos com teclado, NVDA, zoom/reflow e alto contraste: [docs/semana-02-notas-tecnologias-assistivas.md](docs/semana-02-notas-tecnologias-assistivas.md)
- Semana 2 — inventário de telas, estados e fluxos críticos: [docs/semana-02-inventario-telas-fluxos.md](docs/semana-02-inventario-telas-fluxos.md)
- Semana 3 — relatório inicial da auditoria de acessibilidade: [docs/semana-03-relatorio-inicial-auditoria.md](docs/semana-03-relatorio-inicial-auditoria.md)
- Semana 3 — backlog priorizado de acessibilidade: [docs/semana-03-backlog-priorizado-acessibilidade.md](docs/semana-03-backlog-priorizado-acessibilidade.md)
- Semana 4 — plano técnico de acessibilidade: [docs/semana-04-plano-tecnico-acessibilidade.md](docs/semana-04-plano-tecnico-acessibilidade.md)
- Semana 4 — metodologia de testes de acessibilidade: [docs/semana-04-metodologia-testes-acessibilidade.md](docs/semana-04-metodologia-testes-acessibilidade.md)
- Semana 4 — matriz de ferramentas de acessibilidade: [docs/semana-04-matriz-ferramentas-acessibilidade.md](docs/semana-04-matriz-ferramentas-acessibilidade.md)
- Semana 5 — wireframes acessíveis de baixa fidelidade: [docs/semana-05-wireframes-acessiveis.md](docs/semana-05-wireframes-acessiveis.md)
- Semana 5 — fluxos acessíveis anotados: [docs/semana-05-fluxos-anotados.md](docs/semana-05-fluxos-anotados.md)
- Semana 6 — protótipo acessível de alta fidelidade: [docs/semana-06-prototipo-alta-fidelidade.md](docs/semana-06-prototipo-alta-fidelidade.md)
- Semana 6 — guia visual de acessibilidade: [docs/semana-06-guia-visual-acessibilidade.md](docs/semana-06-guia-visual-acessibilidade.md)
- Semana 6 — especificações para implementação: [docs/semana-06-especificacoes-prototipo.md](docs/semana-06-especificacoes-prototipo.md)
- Semana 7 — implementação das fundações de acessibilidade: [docs/semana-07-implementacao-fundacoes.md](docs/semana-07-implementacao-fundacoes.md)
- Semana 7 — roteiro reproduzível de validação: [docs/semana-07-validar-fundacoes.mjs](docs/semana-07-validar-fundacoes.mjs)
- Semana 8 — implementação de diálogos e menus de ações acessíveis: [docs/semana-08-implementacao-sobreposicoes.md](docs/semana-08-implementacao-sobreposicoes.md)
- Semana 8 — roteiro reproduzível de validação: [docs/semana-08-validar-sobreposicoes.mjs](docs/semana-08-validar-sobreposicoes.mjs)
- Semana 9 — implementação dos formulários acessíveis de login, cadastro e perfil: [docs/semana-09-implementacao-formularios.md](docs/semana-09-implementacao-formularios.md)
- Semana 9 — roteiro reproduzível de validação e capturas: [docs/semana-09-validar-formularios.mjs](docs/semana-09-validar-formularios.mjs)
- Semana 10 — implementação de cartões, links e estados acessíveis: [docs/semana-10-implementacao-cartoes-estados.md](docs/semana-10-implementacao-cartoes-estados.md)
- Semana 10 — roteiro reproduzível de validação e capturas: [docs/semana-10-validar-cartoes-estados.mjs](docs/semana-10-validar-cartoes-estados.mjs)
- Semana 11 — feedback, prevenção de erro e automação de acessibilidade: [docs/semana-11-feedback-automacao.md](docs/semana-11-feedback-automacao.md)
- Semana 11 — suíte Playwright + axe reproduzível: [frontend/tests/a11y.spec.ts](frontend/tests/a11y.spec.ts)
- Cronograma revisado — aditivo das Semanas 12 a 14: [docs/cronograma-acessibilidade-revisado.md](docs/cronograma-acessibilidade-revisado.md)
- Semana 12 — painel global de acessibilidade: [docs/semana-12-painel-acessibilidade.md](docs/semana-12-painel-acessibilidade.md)
- Semana 12 — guia de recursos acessíveis: [docs/guia-recursos-acessiveis.md](docs/guia-recursos-acessiveis.md)
- Semana 13 — validação por teclado e apresentação adaptável: [docs/semana-13-validacao-acessibilidade.md](docs/semana-13-validacao-acessibilidade.md)
- Semana 13 — roteiro de validação com NVDA e feedback do clube: [docs/semana-13-roteiro-nvda-feedback.md](docs/semana-13-roteiro-nvda-feedback.md)
- Semana 13 — backlog residual: [docs/semana-13-backlog-residual.md](docs/semana-13-backlog-residual.md)
- Semana 14 — [relatório final de acessibilidade](docs/academico/Relat%C3%B3rio%20Final%20de%20Acessibilidade%20-%20LendoJuntos.pdf) e [evidências finais](docs/evidencias-acessibilidade/semana-14/)
- Documentacao tecnica detalhada: [docs/documentacao-tecnica.md](docs/documentacao-tecnica.md)

## Limitacoes do MVP

- O projeto ainda cria o schema automaticamente com SQLAlchemy; nao ha migrations versionadas com Alembic.
- A autenticacao usa token de sessao simples, adequada ao escopo academico do MVP.
- O deploy containerizado depende da instalacao local do Docker.
