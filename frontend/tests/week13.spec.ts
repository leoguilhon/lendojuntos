import AxeBuilder from "@axe-core/playwright";
import { mkdir, writeFile } from "node:fs/promises";
import { chromium, expect, test } from "@playwright/test";
import type { Locator, Page, TestInfo } from "@playwright/test";

const user = { id: 1, name: "Ana Leitora", email: "ana@lendojuntos.test", bio: "Leitora de ficção." };
const club = {
  id: 1,
  name: "Entre Capítulos",
  description: "Ficção contemporânea e encontros quinzenais.",
  owner_id: 1,
  created_at: "2026-09-01T12:00:00Z",
  member_count: 4,
  current_user_role: "admin",
  is_member: true,
  is_favorite: false,
};
const availableClub = {
  ...club,
  id: 2,
  name: "Leituras do Cerrado",
  description: "Literatura brasileira, memória e território com uma descrição longa para testar quebra de linha.",
  owner_id: 2,
  member_count: 2,
  current_user_role: null,
  is_member: false,
};
const book = {
  id: 10,
  club_id: 1,
  title: "Torto Arado",
  author: "Itamar Vieira Junior",
  description: "Uma história de terra, memória e resistência.",
  status: "em_leitura",
  added_by: 1,
  created_at: "2026-09-03T12:00:00Z",
  finished_at: null,
  like_count: 0,
  liked_by_current_user: false,
};
const meeting = {
  id: 100,
  club_id: 1,
  title: "Capítulos 8 a 14",
  scheduled_for: "2026-12-10T22:30:00Z",
  location: "Biblioteca Central",
  agenda: "Conversar sobre memória e território.",
  book_id: 10,
  book_title: "Torto Arado",
  created_by: 1,
  created_at: "2026-10-01T12:00:00Z",
  comment_count: 0,
  attendee_count: 0,
};

type MockState = {
  clubRole: "admin" | "membro";
  favorite: boolean;
  joined: boolean;
  liked: boolean;
  readingStatus: "planejado" | "em_leitura" | "concluido";
  attendance: boolean;
};

function authResponse() {
  return { access_token: "teste-semana-13", token_type: "bearer", user };
}

async function mockApi(page: Page, options: { authenticated?: boolean } = {}) {
  const state: MockState = {
    clubRole: "admin",
    favorite: false,
    joined: false,
    liked: false,
    readingStatus: "em_leitura",
    attendance: false,
  };

  if (options.authenticated !== false) {
    await page.addInitScript(({ storedUser }) => {
      localStorage.setItem("lendojuntos:token", "teste-semana-13");
      localStorage.setItem("lendojuntos:user", JSON.stringify(storedUser));
    }, { storedUser: user });
  }

  await page.route("http://127.0.0.1:8000/**", async (route) => {
    const request = route.request();
    const path = new URL(request.url()).pathname;
    const method = request.method();
    const currentClub = {
      ...club,
      owner_id: state.clubRole === "admin" ? 1 : 2,
      current_user_role: state.clubRole,
    };
    const currentBook = {
      ...book,
      status: state.readingStatus,
      finished_at: state.readingStatus === "concluido" ? "2026-11-20T12:00:00Z" : null,
      liked_by_current_user: state.liked,
      like_count: state.liked ? 1 : 0,
    };
    const currentAvailableClub = {
      ...availableClub,
      is_member: state.joined,
      current_user_role: state.joined ? "membro" : null,
      member_count: state.joined ? 3 : 2,
      is_favorite: state.favorite,
    };
    let body: unknown;
    let status = 200;

    if (method === "OPTIONS") body = {};
    else if (path === "/auth/login" && method === "POST") body = authResponse();
    else if (path === "/auth/register" && method === "POST") body = authResponse();
    else if (path === "/users/me" && method === "GET") body = user;
    else if (path === "/users/me" && method === "PUT") body = user;
    else if (path === "/clubs" && method === "GET") body = [currentClub, currentAvailableClub];
    else if (path === "/clubs" && method === "POST") body = currentClub;
    else if (path === "/clubs/1" && method === "GET") body = currentClub;
    else if (path === "/clubs/1" && method === "PUT") body = currentClub;
    else if (path === "/clubs/1" && method === "DELETE") body = {};
    else if (path === "/clubs/1/members" && method === "GET") body = [{ user_id: 1, name: user.name, role: state.clubRole }];
    else if (path === "/clubs/1/members/me" && method === "DELETE") body = { ...currentClub, is_member: false, current_user_role: null };
    else if (path === "/clubs/2/join" && method === "POST") {
      state.joined = true;
      body = { ...currentAvailableClub, is_member: true, current_user_role: "membro", member_count: 3 };
    } else if (path === "/clubs/2/favorite" && method === "POST") {
      state.favorite = true;
      body = { ...currentAvailableClub, is_favorite: true };
    } else if (path === "/clubs/2/favorite" && method === "DELETE") {
      state.favorite = false;
      body = { ...currentAvailableClub, is_favorite: false };
    } else if (path === "/clubs/1/favorite" && (method === "POST" || method === "DELETE")) {
      state.favorite = method === "POST";
      body = { ...currentClub, is_favorite: state.favorite };
    } else if (path === "/clubs/1/books" && method === "GET") body = [currentBook];
    else if (path === "/clubs/1/books" && method === "POST") body = currentBook;
    else if (path === "/clubs/1/meetings" && method === "GET") body = [meeting];
    else if (path === "/clubs/1/meetings" && method === "POST") body = meeting;
    else if (path === "/books/10" && method === "GET") body = currentBook;
    else if (path === "/books/10/status" && method === "PATCH") {
      const payload = request.postDataJSON() as { status: MockState["readingStatus"] };
      state.readingStatus = payload.status;
      body = { ...currentBook, status: state.readingStatus, finished_at: state.readingStatus === "concluido" ? "2026-11-20T12:00:00Z" : null };
    } else if (path === "/books/10/like" && method === "POST") {
      state.liked = true;
      body = { ...currentBook, liked_by_current_user: true, like_count: 1 };
    } else if (path === "/books/10/like" && method === "DELETE") {
      state.liked = false;
      body = { ...currentBook, liked_by_current_user: false, like_count: 0 };
    } else if (path === "/books/10/comments" && method === "GET") body = [];
    else if (path === "/books/10/comments" && method === "POST") body = {
      id: 1, club_id: 1, user_id: 1, user_name: user.name, content: request.postDataJSON().content,
      created_at: "2026-11-20T12:00:00Z", book_id: 10, meeting_id: null,
    };
    else if (path === "/books/10/meetings" && method === "GET") body = [meeting];
    else if (path === "/meetings/100" && method === "GET") body = meeting;
    else if (path === "/meetings/100" && method === "PUT") body = meeting;
    else if (path === "/meetings/100" && method === "DELETE") body = {};
    else if (path === "/meetings/100/comments" && method === "GET") body = [];
    else if (path === "/meetings/100/comments" && method === "POST") body = {
      id: 2, club_id: 1, user_id: 1, user_name: user.name, content: request.postDataJSON().content,
      created_at: "2026-11-20T12:00:00Z", book_id: null, meeting_id: 100,
    };
    else if (path === "/meetings/100/attendees" && method === "GET") body = state.attendance ? [{ user_id: 1, name: user.name }] : [];
    else if (path === "/meetings/100/attendance" && method === "POST") {
      state.attendance = true;
      body = [{ user_id: 1, name: user.name }];
    } else if (path === "/meetings/100/attendance" && method === "DELETE") {
      state.attendance = false;
      body = [];
    } else {
      status = 404;
      body = { detail: `Rota simulada não encontrada: ${method} ${path}` };
    }

    await route.fulfill({ status, contentType: "application/json", body: JSON.stringify(body) });
  });

  return state;
}

async function activateWithKeyboard(page: Page, target: Locator, key = "Enter") {
  await target.focus();
  await expect(target).toBeFocused();
  await page.keyboard.press(key);
}

async function expectNoHorizontalOverflow(page: Page, label: string) {
  const result = await page.evaluate(() => {
    const clientWidth = document.documentElement.clientWidth;
    return {
      clientWidth,
      scrollWidth: document.documentElement.scrollWidth,
      overflowing: [...document.querySelectorAll<HTMLElement>("body *")]
        .map((element) => {
          const rect = element.getBoundingClientRect();
          return { selector: `${element.tagName.toLowerCase()}.${element.className}`, left: rect.left, right: rect.right, width: rect.width };
        })
        .filter(({ left, right, width }) => width > 0 && (left < -1 || right > clientWidth + 1))
        .slice(0, 12),
    };
  });
  expect(
    result.scrollWidth,
    `${label}: documento não deve exigir rolagem horizontal; elementos: ${JSON.stringify(result.overflowing)}`,
  ).toBeLessThanOrEqual(result.clientWidth);
}

async function expectNoAxeViolations(page: Page, label: string, disableColorContrast = false) {
  const builder = new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa"]);
  if (disableColorContrast) builder.disableRules(["color-contrast"]);
  const result = await builder.analyze();
  expect(result.violations, `${label}: violações automáticas`).toEqual([]);
}

async function attachScreenshot(page: Page, testInfo: TestInfo, name: string) {
  await testInfo.attach(name, {
    body: await page.screenshot({ fullPage: true }),
    contentType: "image/png",
  });
}

test.describe("Semana 13 — F01 a F06 somente com teclado", () => {
  test("F01 — cadastro, entrada, validação e saída", async ({ page }) => {
    await mockApi(page, { authenticated: false });
    await page.goto("/register");

    await activateWithKeyboard(page, page.getByRole("button", { name: "Criar conta" }));
    await expect(page.getByLabel("Nome")).toBeFocused();
    await expect(page.getByLabel("Nome")).toHaveAttribute("aria-invalid", "true");

    await page.getByLabel("Nome").pressSequentially("Ana Leitora");
    await page.getByLabel("E-mail").pressSequentially("ana@lendojuntos.test");
    await page.getByLabel("Senha").pressSequentially("123456");
    await activateWithKeyboard(page, page.getByRole("button", { name: "Criar conta" }));
    await expect(page.getByRole("heading", { level: 1, name: "Clubes do livro" })).toBeFocused();

    await activateWithKeyboard(page, page.getByRole("button", { name: "Sair" }));
    await expect(page.getByRole("heading", { level: 2, name: "Entrar" })).toBeVisible();

    await activateWithKeyboard(page, page.getByRole("button", { name: "Entrar na plataforma" }));
    await expect(page.getByLabel("E-mail")).toBeFocused();
    await expect(page.getByText("Informe seu e-mail.")).toBeVisible();

    await page.getByLabel("E-mail").pressSequentially("ana@lendojuntos.test");
    await page.getByLabel("Senha").pressSequentially("123456");
    await activateWithKeyboard(page, page.getByRole("button", { name: "Entrar na plataforma" }));
    await expect(page.getByRole("heading", { level: 1, name: "Clubes do livro" })).toBeFocused();
  });

  test("F02 — localizar, favoritar e ingressar em clube", async ({ page }) => {
    await mockApi(page);
    await page.goto("/dashboard");
    await expect(page.getByRole("heading", { level: 1, name: "Clubes do livro" })).toBeVisible();

    await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
    await page.keyboard.press("Tab");
    await expect(page.getByRole("link", { name: "Ir para o conteúdo principal" })).toBeFocused();
    await page.keyboard.press("Enter");
    await expect(page.locator("#conteudo-principal")).toBeFocused();

    const favorite = page.getByRole("button", { name: "Favoritar Leituras do Cerrado" });
    await activateWithKeyboard(page, favorite, "Space");
    await expect(page.getByRole("button", { name: "Remover Leituras do Cerrado dos favoritos" })).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByText("Leituras do Cerrado adicionado aos favoritos.", { exact: true })).toBeVisible();

    await activateWithKeyboard(page, page.getByRole("button", { name: "Ingressar" }), "Space");
    await expect(page.getByText("Ingresso no clube realizado.", { exact: true })).toBeVisible();
    await expect(page.getByRole("heading", { level: 2, name: "Clubes disponiveis" }).locator(".." )).toBeVisible();
  });

  test("F03 — consultar leitura, alterar situação e curtir", async ({ page }) => {
    await mockApi(page);
    await page.goto("/books/10");
    await expect(page.getByRole("heading", { level: 1, name: "Torto Arado" })).toBeVisible();

    await activateWithKeyboard(page, page.getByRole("button", { name: "Concluído" }));
    await expect(page.getByRole("button", { name: /Concluído/ })).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByRole("status")).toContainText("alterada para Concluído");

    await activateWithKeyboard(page, page.getByRole("button", { name: "Curtir Torto Arado" }), "Space");
    await expect(page.getByRole("button", { name: "Remover curtida de Torto Arado" })).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByText("Curtido por você")).toBeVisible();

    await page.goto("/clubs/1/books");
    await expect(page.getByText(/Concluído em/)).toBeVisible();
  });

  test("F04 — consultar encontro e alternar presença", async ({ page }) => {
    await mockApi(page);
    await page.goto("/clubs/1/meetings/100");
    const attendance = page.getByRole("button", { name: "Confirmar presença em Capítulos 8 a 14" });
    await activateWithKeyboard(page, attendance, "Space");
    await expect(page.getByRole("button", { name: "Cancelar presença em Capítulos 8 a 14" })).toHaveAttribute("aria-pressed", "true");
    await expect(page.getByRole("status")).toContainText("Presença confirmada");
    await expect(page.getByText("Você", { exact: true })).toBeVisible();

    await activateWithKeyboard(page, page.getByRole("button", { name: "Cancelar presença em Capítulos 8 a 14" }), "Space");
    await expect(page.getByRole("button", { name: "Confirmar presença em Capítulos 8 a 14" })).toHaveAttribute("aria-pressed", "false");
  });

  test("F05 — validar, revisar e publicar comentário", async ({ page }) => {
    await mockApi(page);
    await page.goto("/books/10");

    await activateWithKeyboard(page, page.getByRole("button", { name: "Revisar comentário" }));
    const textarea = page.getByLabel("Novo comentário");
    await expect(textarea).toBeFocused();
    await expect(textarea).toHaveAttribute("aria-invalid", "true");
    await expect(page.getByText("Escreva um comentário antes de continuar para a revisão.")).toBeVisible();

    await textarea.focus();
    await page.keyboard.type("Uma leitura importante para o grupo.");
    await activateWithKeyboard(page, page.getByRole("button", { name: "Revisar comentário" }));
    await expect(page.getByRole("heading", { name: "Revise o comentário antes de publicar" })).toBeFocused();
    await activateWithKeyboard(page, page.getByRole("button", { name: "Confirmar publicação" }));
    await expect(page.getByRole("status")).toContainText("Comentário publicado no livro.");
    await expect(page.getByText("Uma leitura importante para o grupo.")).toBeVisible();
  });

  test("F06 — menus e oito diálogos preservam foco, Escape e ciclo de Tab", async ({ page }) => {
    const state = await mockApi(page);

    async function checkDialog(trigger: Locator, dialogName: string, returnTarget = trigger) {
      await activateWithKeyboard(page, trigger);
      const dialog = page.getByRole("dialog", { name: dialogName });
      await expect(dialog).toBeVisible();
      await expect(dialog.locator(":focus")).toHaveCount(1);

      const close = dialog.getByRole("button", { name: new RegExp(`^Fechar ${dialogName.toLocaleLowerCase("pt-BR")}$`, "i") });
      await close.focus();
      await page.keyboard.press("Shift+Tab");
      await expect(dialog.locator(":focus")).toHaveCount(1);
      await page.keyboard.press("Tab");
      await expect(close).toBeFocused();

      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
      await expect(returnTarget).toBeFocused();
    }

    await page.goto("/dashboard");
    await checkDialog(page.getByRole("button", { name: "Criar clube" }), "Criar clube");

    await page.goto("/clubs/1");
    const clubMenu = page.getByRole("button", { name: "Ações do clube" });
    await activateWithKeyboard(page, clubMenu);
    await expect(clubMenu).toHaveAttribute("aria-expanded", "true");
    await page.keyboard.press("Escape");
    await expect(clubMenu).toBeFocused();
    await expect(clubMenu).toHaveAttribute("aria-expanded", "false");

    await activateWithKeyboard(page, clubMenu);
    await checkDialog(page.getByRole("button", { name: /Editar clube/ }), "Editar clube", clubMenu);
    await activateWithKeyboard(page, clubMenu);
    await checkDialog(page.getByRole("button", { name: /Excluir clube/ }), "Excluir clube", clubMenu);

    state.clubRole = "membro";
    await page.goto("/clubs/1");
    await checkDialog(page.getByRole("button", { name: "Sair do clube" }), "Sair do clube");
    state.clubRole = "admin";

    await page.goto("/clubs/1/books");
    await checkDialog(page.getByRole("button", { name: /Cadastrar livro/ }), "Cadastrar livro");

    await page.goto("/clubs/1/meetings");
    await checkDialog(page.getByRole("button", { name: /Criar encontro/ }), "Criar encontro");

    await page.goto("/clubs/1/meetings/100");
    const meetingMenu = page.getByRole("button", { name: "Ações do encontro" });
    await activateWithKeyboard(page, meetingMenu);
    await checkDialog(page.getByRole("button", { name: /Editar encontro/ }), "Editar encontro", meetingMenu);
    await activateWithKeyboard(page, meetingMenu);
    await checkDialog(page.getByRole("button", { name: /Apagar encontro/ }), "Apagar encontro", meetingMenu);
  });
});

const screens = [
    ["login", "/"],
    ["cadastro", "/register"],
    ["dashboard", "/dashboard"],
    ["clube", "/clubs/1"],
    ["livros", "/clubs/1/books"],
    ["livro", "/books/10"],
    ["encontros", "/clubs/1/meetings"],
    ["encontro", "/clubs/1/meetings/100"],
    ["perfil", "/profile"],
] as const;

test.describe("Semana 13 — reflow, espaçamento e cores forçadas", () => {
  test.beforeEach(async ({ page }) => mockApi(page));

  for (const [label, path] of screens) {
    test(`${label} — equivalente de zoom 400% e espaçamento WCAG 1.4.12`, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 720 });
      await page.goto(path);
      await page.locator("#conteudo-principal").waitFor();
      await page.addStyleTag({ content: `
        p, li, dd, label, input, select, textarea, button, a {
          line-height: 1.5 !important;
          letter-spacing: 0.12em !important;
          word-spacing: 0.16em !important;
        }
        p { margin-bottom: 2em !important; }
      ` });

      await expectNoHorizontalOverflow(page, label);
      await expectNoAxeViolations(page, label);
    });
  }

  test("painel — equivalentes de zoom 200%/400%, conteúdo longo e operação", async ({ page }, testInfo) => {
    for (const width of [640, 320]) {
      await page.setViewportSize({ width, height: 720 });
      await page.goto("/dashboard");
      const trigger = page.getByRole("button", { name: "Acessibilidade" });
      await activateWithKeyboard(page, trigger);
      const panel = page.getByRole("dialog", { name: "Acessibilidade" });
      await expect(panel).toBeVisible();
      await expectNoHorizontalOverflow(page, `painel-${width}`);
      await expect(panel.getByRole("button", { name: "Aumentar tamanho da fonte" })).toBeVisible();
      await attachScreenshot(page, testInfo, `painel-reflow-${width}px`);
      await page.keyboard.press("Escape");
      await expect(trigger).toBeFocused();
    }
  });

  test("cores forçadas — foco, estados, formulário e painel", async ({ page }, testInfo) => {
    const client = await page.context().newCDPSession(page);
    await client.send("Emulation.setEmulatedMedia", {
      features: [{ name: "forced-colors", value: "active" }],
    });
    await page.goto("/dashboard");
    await expect.poll(() => page.evaluate(() => matchMedia("(forced-colors: active)").matches)).toBe(true);

    const create = page.getByRole("button", { name: "Criar clube" });
    await create.focus();
    await expect(create).toBeFocused();
    await activateWithKeyboard(page, create);
    await expect(page.getByRole("dialog", { name: "Criar clube" })).toBeVisible();
    await expectNoAxeViolations(page, "cores-forçadas-diálogo", true);
    await page.keyboard.press("Escape");

    await activateWithKeyboard(page, page.getByRole("button", { name: "Acessibilidade" }));
    await expectNoAxeViolations(page, "cores-forçadas-painel", true);
    await attachScreenshot(page, testInfo, "cores-forcadas-painel");
  });
});

test("zoom nativo da aba em 200% e 400% nas nove telas e no painel", async ({ baseURL }, testInfo) => {
  test.setTimeout(90_000);
  const extension = testInfo.outputPath("zoom-extension");
  await mkdir(extension, { recursive: true });
  await writeFile(testInfo.outputPath("zoom-extension", "manifest.json"), JSON.stringify({
    manifest_version: 3,
    name: "Teste de zoom do LendoJuntos",
    version: "1.0",
    background: { service_worker: "zoom.js" },
  }));
  await writeFile(testInfo.outputPath("zoom-extension", "zoom.js"), "");

  const context = await chromium.launchPersistentContext(testInfo.outputPath("zoom-profile"), {
    channel: "chromium",
    headless: true,
    viewport: null,
    reducedMotion: "reduce",
    baseURL,
    args: [
      "--window-size=1280,1000",
      "--force-device-scale-factor=1",
      `--disable-extensions-except=${extension}`,
      `--load-extension=${extension}`,
    ],
  });
  try {
    const worker = context.serviceWorkers()[0] ?? await context.waitForEvent("serviceworker");
    const page = context.pages()[0] ?? await context.newPage();
    await mockApi(page);
    await page.goto("/");
    const client = await context.newCDPSession(page);

    const measurements = [];
    for (const factor of [2, 4]) {
      const zoom = await worker.evaluate(async (value) => {
        // API nativa da aba, disponível no service worker da extensão.
        const { tabs } = (globalThis as unknown as {
          chrome: { tabs: {
            query(options: { active: boolean }): Promise<{ id: number }[]>;
            setZoom(id: number, zoom: number): Promise<void>;
            getZoom(id: number): Promise<number>;
          } };
        }).chrome;
        const [tab] = await tabs.query({ active: true });
        await tabs.setZoom(tab.id, value);
        return tabs.getZoom(tab.id);
      }, factor);
      expect(zoom).toBeCloseTo(factor);

      for (const [label, path] of screens) {
        await page.goto(path);
        await page.getByRole("main").getByRole("heading", { level: 1 }).waitFor();
        const viewport = await page.evaluate(() => ({
          dpr: devicePixelRatio,
          width: document.documentElement.clientWidth,
          scrollWidth: document.documentElement.scrollWidth,
        }));
        expect(viewport.dpr).toBeCloseTo(factor);
        expect(viewport.width).toBeLessThanOrEqual(1280 / factor);
        await expectNoHorizontalOverflow(page, `${label}-${factor * 100}%`);
        measurements.push({ screen: label, zoom, ...viewport });
      }

      await page.goto("/dashboard");
      const trigger = page.getByRole("button", { name: "Acessibilidade" });
      await activateWithKeyboard(page, trigger);
      const panel = page.getByRole("dialog", { name: "Acessibilidade" });
      const increase = panel.getByRole("button", { name: "Aumentar tamanho da fonte" });
      await activateWithKeyboard(page, increase, "Space");
      await expect(increase).toHaveCSS("outline-offset", "-4px");
      await expect(panel.getByText("Tamanho da fonte ajustado para 110%.")).toBeAttached();
      await expectNoHorizontalOverflow(page, `painel-${factor * 100}%`);
      const { data } = await client.send("Page.captureScreenshot", { format: "png" });
      await testInfo.attach(`painel-zoom-${factor * 100}`, {
        body: Buffer.from(data, "base64"),
        contentType: "image/png",
      });
      await activateWithKeyboard(page, panel.getByRole("button", { name: /Restaurar/ }), "Space");
      await page.keyboard.press("Escape");
      await expect(trigger).toBeFocused();
    }
    await testInfo.attach("zoom-nativo", {
      body: JSON.stringify(measurements, null, 2),
      contentType: "application/json",
    });
  } finally {
    await context.close();
  }
});
