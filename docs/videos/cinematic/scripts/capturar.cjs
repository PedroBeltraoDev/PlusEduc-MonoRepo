// Captura as telas REAIS do PlusEduc para o vídeo cinematográfico, percorrendo o fluxo completo com o Playwright.
//
//   PLUSEDUC_VIDEO_PASSWORD=... node capturar.cjs <pasta de saída>
//
// Requer a API (PLUSEDUC_API, padrão :8093) e a interface (PLUSEDUC_UI, padrão :5193) sobre o banco isolado
// criado por dados_demo.py. O fluxo é real: a professora abre o painel, a turma e as notas; aplica a recomendação
// da aluna Laura, marca a adaptação para dislexia e gera a atividade; a aluna responde no portal; a professora
// corrige a discursiva e lança as notas; o ADMIN aprova cadastros e consulta o histórico.
// Computador: 1920x1080 com densidade 2 (imagens 3840 px, nítidas nas aproximações). Celular: 390x844, densidade 3.
// Além das imagens, grava caixas.json com a posição (px CSS) dos elementos usados nos destaques do vídeo.
const { chromium } = require('playwright');
const fs = require('fs');
const path = require('path');

const UI = process.env.PLUSEDUC_UI || 'http://127.0.0.1:5193';
const API = process.env.PLUSEDUC_API || 'http://127.0.0.1:8093';
const PW = process.env.PLUSEDUC_VIDEO_PASSWORD;
const OUT = path.resolve(process.argv[2] || 'telas');
fs.mkdirSync(OUT, { recursive: true });
const PROF = 'helena.duarte@pluseduc.local';
const ALUNA = 'aluno.001@aluno.pluseduc.local';
const ADMIN = 'coordenacao@pluseduc.local';
const caixas = {};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function api(method, p, body, token) {
  const r = await fetch(API + p, { method, headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: body ? JSON.stringify(body) : undefined });
  if (!r.ok) throw new Error(`${method} ${p} -> ${r.status}`);
  return r.json();
}

const HIDE = `::-webkit-scrollbar{display:none!important} *{scrollbar-width:none!important} *,*::before,*::after{caret-color:transparent!important}`;

async function settle(page, ms = 2200) {
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.addStyleTag({ content: HIDE }).catch(() => {});
  await sleep(ms);
}

async function goto(page, p, ms) {
  await page.goto(UI + p, { waitUntil: 'domcontentloaded' });
  await settle(page, ms);
}

// Caixa de um elemento em px CSS, relativa ao documento (full) ou à janela.
async function box(page, locator, full = false) {
  const el = locator.first();
  await el.waitFor({ state: 'visible', timeout: 15000 });
  const b = await el.boundingBox();
  const sy = full ? await page.evaluate(() => window.scrollY) : 0;
  return [Math.round(b.x), Math.round(b.y + sy), Math.round(b.width), Math.round(b.height)];
}

async function snap(page, name, { full = false, boxes = {} } = {}) {
  const file = path.join(OUT, `${name}.png`);
  await page.screenshot({ path: file, fullPage: full, animations: 'disabled' });
  const marks = {};
  for (const [k, loc] of Object.entries(boxes)) {
    try { marks[k] = await box(page, loc, full); } catch (e) { console.warn('  sem caixa', name, k); }
  }
  const size = await page.evaluate((f) => ({ w: document.documentElement.clientWidth, h: f ? document.documentElement.scrollHeight : window.innerHeight }), full);
  caixas[name] = { ...size, marks };
  console.log('tela', name, JSON.stringify(marks));
}

async function login(page, email, expect) {
  await page.goto(UI + '/login', { waitUntil: 'domcontentloaded' });
  await settle(page, 800);
  await page.fill('input[type=email]', email);
  await page.fill('input[type=password]', PW);
  await page.click('button[type=submit]');
  await page.waitForURL((u) => u.pathname.startsWith(expect), { timeout: 20000 });
  await settle(page, 1500);
}

async function context(browser, mobile, dark = false) {
  const ctx = await browser.newContext(mobile
    ? { viewport: { width: 390, height: 844 }, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: 'pt-BR' }
    : { viewport: { width: 1920, height: 1080 }, deviceScaleFactor: 2, locale: 'pt-BR', colorScheme: dark ? 'dark' : 'light' });
  await ctx.addInitScript((d) => {
    try {
      sessionStorage.setItem('pluseduc:intro:seen', '1');
      localStorage.setItem('theme', d ? 'dark' : 'light');
    } catch (e) { /* noop */ }
  }, dark);
  return ctx;
}

(async () => {
  if (!PW) throw new Error('defina PLUSEDUC_VIDEO_PASSWORD');
  // LANG em pt_BR faz os campos de data mostrarem dd/mm/aaaa
  const browser = await chromium.launch({ args: ['--lang=pt-BR'], env: { ...process.env, LANG: 'pt_BR.UTF-8', LANGUAGE: 'pt_BR:pt', LC_ALL: 'pt_BR.UTF-8' } });
  const tokProf = (await api('POST', '/api/auth/login', { email: PROF, password: PW })).accessToken;
  const turmas = await api('GET', '/api/classrooms', null, tokProf);
  const turmaA = turmas.find((c) => c.name === '6º Ano A');
  const atividades = await api('GET', '/api/activities', null, tokProf);
  const fracoes = atividades.find((a) => a.title.startsWith('Frações equivalentes') && a.classroomId === turmaA.id);

  // ------------------------------------------------------------------ professora (computador)
  let ctx = await context(browser, false);
  let page = await ctx.newPage();
  await goto(page, '/login', 1500);
  await snap(page, 'd01_login', { boxes: { form: page.locator('form') } });
  await login(page, PROF, '/dashboard');
  await goto(page, '/dashboard', 3500);
  await snap(page, 'd02_dashboard', {
    boxes: { filtros: page.locator('section[aria-label=Filtros]'), kpis: page.locator('text=Média geral').locator('xpath=ancestor::div[contains(@class,"grid")][1]'),
             atencao: page.locator('text=Alunos em atenção').first() },
  });
  await snap(page, 'd02_dashboard_full', {
    full: true,
    boxes: { filtros: page.locator('section[aria-label=Filtros]'), kpis: page.locator('text=Média geral').locator('xpath=ancestor::div[contains(@class,"grid")][1]'),
             atencao_lista: page.locator('h2:has-text("atenção"), h3:has-text("atenção")').last().locator('xpath=ancestor::div[contains(@class,"rounded")][1]') },
  });
  // filtro por turma
  const sel = page.locator('section[aria-label=Filtros] select').first();
  await sel.selectOption({ label: '6º Ano A' }).catch(async () => sel.selectOption({ index: 1 }));
  await settle(page, 2500);
  await snap(page, 'd03_dashboard_filtro', { boxes: { filtros: page.locator('section[aria-label=Filtros]') } });

  await goto(page, '/turmas', 2500);
  await snap(page, 'd04_turmas');
  await page.locator('text=6º Ano A').first().click();
  await settle(page, 2200);
  await snap(page, 'd05_turma', { boxes: { materias: page.locator('text=Matérias e professores').locator('xpath=ancestor::div[contains(@class,"rounded")][1]') } });
  await snap(page, 'd05_turma_full', { full: true });
  await goto(page, '/turmas', 2000);
  // cadastro de aluno (formulário real, sem salvar)
  const novo = page.locator('button:has-text("Novo Aluno"), button:has-text("Novo aluno")').first();
  if (await novo.count()) {
    await novo.click();
    await settle(page, 1200);
    await snap(page, 'd06_novo_aluno', { boxes: { dialogo: page.locator('[role=dialog]') } });
    await page.keyboard.press('Escape');
    await settle(page, 600);
  }

  await goto(page, `/notas?turma=${turmaA.id}`, 3000);
  await snap(page, 'd07_notas');

  // ------------------------------------------------------------------ recomendação e geração (IA)
  await goto(page, '/gerar-atividade', 2500);
  await page.locator('select').first().selectOption(turmaA.id);
  await sleep(1500);
  await page.locator('button:has-text("Alunos específicos")').click();
  await sleep(1200);
  await page.locator('label:has-text("Laura Mendes")').first().click();
  await page.locator('button:has-text("Aplicar recomendação")').waitFor({ timeout: 20000 });
  await settle(page, 1500);
  const rec = page.locator('h3:has-text("Recomendação pedagógica")').locator('xpath=ancestor::div[contains(@class,"rounded")][1]');
  await snap(page, 'd08_recomendacao', { boxes: { recomendacao: rec, aluna: page.locator('label:has-text("Laura Mendes")'), aplicar: page.locator('button:has-text("Aplicar recomendação")') } });
  await page.locator('button:has-text("Aplicar recomendação")').click();
  await sleep(900);
  await page.locator('label:has-text("Dislexia")').first().click();
  await sleep(700);
  await page.locator('h3:has-text("Adaptações Inclusivas")').scrollIntoViewIfNeeded();
  await page.evaluate(() => window.scrollTo(0, 0));
  await settle(page, 900);
  await snap(page, 'd09_aplicada_full', {
    full: true,
    boxes: { recomendacao: rec, formulario: page.locator('h2:has-text("Configuração da IA")').locator('xpath=ancestor::div[contains(@class,"rounded")][1]'),
             dislexia: page.locator('label:has-text("Dislexia")'), gerar: page.locator('button:has-text("Gerar e enviar")') },
  });
  const antes = new Set((await api('GET', '/api/activities', null, tokProf)).map((a) => a.id));
  await page.locator('button:has-text("Gerar e enviar")').click();
  await sleep(350);
  await snap(page, 'd10_gerando', { boxes: { gerar: page.locator('button:has-text("Gerando"), button:has-text("Gerar")') } });
  let gerada = null;
  for (let i = 0; i < 60 && !gerada; i++) {
    await sleep(1000);
    gerada = (await api('GET', '/api/activities', null, tokProf)).find((a) => !antes.has(a.id));
  }
  if (!gerada) throw new Error('a atividade não foi gerada');
  await sleep(1200);
  await page.evaluate(() => window.scrollTo(0, 0));
  await snap(page, 'd11_gerada', { boxes: { preview: page.locator('h2:has-text("Preview do Documento")').locator('xpath=ancestor::div[contains(@class,"rounded")][1]'),
                                            aviso: page.locator('[data-sonner-toast]') } });
  await snap(page, 'd11_gerada_full', { full: true, boxes: { preview: page.locator('h2:has-text("Preview do Documento")').locator('xpath=ancestor::div[contains(@class,"rounded")][1]') } });
  console.log('gerada por', gerada.aiProvider, '-', gerada.title);
  fs.writeFileSync(path.join(OUT, 'atividade_gerada.json'), JSON.stringify(gerada, null, 1));

  // ------------------------------------------------------------------ aluna responde no portal (computador)
  await ctx.close();
  ctx = await context(browser, false);
  page = await ctx.newPage();
  await login(page, ALUNA, '/aluno');
  await goto(page, '/aluno', 3000);
  await snap(page, 's01_inicio');
  await goto(page, '/aluno/atividades', 2500);
  await snap(page, 's02_atividades', { boxes: { fracoes: page.locator(`text=${fracoes.title}`) } });
  await goto(page, `/aluno/atividades/${fracoes.id}`, 2500);
  const radios = page.locator('input[type=radio]');
  const nomes = [];
  for (const r of await radios.all()) { const n = await r.getAttribute('name'); if (!nomes.includes(n)) nomes.push(n); }
  const certas = ['A) 4/6', 'B) 1/2', 'C) 3/5', 'B) 12'];
  const escolhas = [0, 1, 1, 1]; // índice da alternativa marcada (a 3ª questão fica errada de propósito)
  for (let q = 0; q < nomes.length; q++) {
    const opts = page.locator(`input[type=radio][name="${nomes[q]}"]`);
    await opts.nth(escolhas[q] ?? 0).locator('xpath=..').click();
    await sleep(250);
  }
  await page.locator('textarea').first().fill('Eu simplifico as duas frações. Se chegarem à mesma fração, elas são equivalentes: 4/6 vira 2/3.');
  await page.evaluate(() => window.scrollTo(0, 0));
  await settle(page, 800);
  await snap(page, 's03_respondendo_full', { full: true, boxes: { enviar: page.locator('button:has-text("Enviar atividade")') } });
  void certas;
  await page.locator('button:has-text("Enviar atividade")').click();
  await sleep(2800);
  await page.evaluate(() => window.scrollTo(0, 0));
  await settle(page, 800);
  await snap(page, 's04_resultado', {});
  await snap(page, 's04_resultado_full', { full: true, boxes: { correta: page.locator('text=Correta').first(), incorreta: page.locator('text=Incorreta').first() } });
  await goto(page, '/aluno/notas', 2500);
  await snap(page, 's05_notas');
  await goto(page, '/aluno/desempenho', 3000);
  await snap(page, 's06_desempenho');

  // ------------------------------------------------------------------ professora: sino, correção, boletim, relatórios
  await ctx.close();
  ctx = await context(browser, false);
  page = await ctx.newPage();
  await login(page, PROF, '/dashboard');
  await goto(page, '/atividades', 2500);
  const sino = page.locator('button[aria-label*="correções pendentes"], button[aria-label="Notificações"]').last();
  await sino.click();
  await sleep(1200);
  await snap(page, 'd12_sino', { boxes: { painel: page.locator('p:has-text("Notificações")').locator('xpath=ancestor::div[contains(@class,"rounded")][1]') } });
  await page.keyboard.press('Escape');
  await sleep(500);
  const cartao = page.locator('div.rounded-xl', { hasText: 'Laura Mendes' }).filter({ hasText: 'Frações equivalentes' }).first();
  await cartao.scrollIntoViewIfNeeded();
  await cartao.locator('textarea').first().fill('Muito bem, Laura! Simplificar é um ótimo caminho. Tente também a multiplicação cruzada.');
  await sleep(400);
  await page.evaluate(() => window.scrollBy(0, -140));
  await settle(page, 600);
  await snap(page, 'd13_correcao', { boxes: { cartao } });
  await cartao.locator('button:has-text("Marcar correta")').first().click();
  await sleep(1500);
  await goto(page, `/atividades/${fracoes.id}`, 2500);
  await snap(page, 'd14_atividade', { boxes: { lancar: page.locator('button:has-text("Lançar notas no boletim")') } });
  await page.locator('button:has-text("Lançar notas no boletim")').click();
  await sleep(1600);
  await snap(page, 'd15_lancadas', { boxes: { aviso: page.locator('[data-sonner-toast]') } });
  await goto(page, '/relatorios', 3000);
  await snap(page, 'd16_relatorios', { boxes: { exportar: page.locator('text=Exportar com os filtros acima').locator('xpath=..') } });
  await snap(page, 'd16_relatorios_full', { full: true });
  await goto(page, '/dashboard', 3500);
  await snap(page, 'd17_dashboard_depois');

  // ------------------------------------------------------------------ ADMIN
  await ctx.close();
  ctx = await context(browser, false);
  page = await ctx.newPage();
  await login(page, ADMIN, '/dashboard');
  await goto(page, '/dashboard', 3500);
  await snap(page, 'a01_dashboard');
  await goto(page, '/turmas', 2500);
  await snap(page, 'a02_turmas');
  await goto(page, '/configuracoes', 2500);
  const pend = page.locator('h2:has-text("Cadastros de professores pendentes")');
  if (await pend.count()) {
    await pend.scrollIntoViewIfNeeded();
    await page.evaluate(() => window.scrollBy(0, -120));
    await settle(page, 600);
  }
  await snap(page, 'a03_aprovacao', { boxes: { pendentes: pend.locator('xpath=ancestor::section[1] | ancestor::div[contains(@class,"rounded")][1]') } });
  await goto(page, '/historico', 3000);
  await snap(page, 'a04_historico');
  await snap(page, 'a04_historico_full', { full: true });
  const filtros = page.locator('select');
  await filtros.nth(0).selectOption('grade');
  await filtros.nth(1).selectOption('UPDATE');
  await settle(page, 1800);
  await page.locator('main button[aria-expanded]:not([aria-haspopup])').first().click();
  await settle(page, 1200);
  await snap(page, 'a04_historico_detalhe', { boxes: { detalhe: page.locator('th:has-text("Antes")').locator('xpath=ancestor::div[1]') } });
  await page.goto(API + '/docs', { waitUntil: 'networkidle' });
  await sleep(2500);
  await snap(page, 'a05_swagger');
  await page.goto(API + '/health', { waitUntil: 'networkidle' });
  await snap(page, 'a06_health');

  // ------------------------------------------------------------------ modo escuro
  await ctx.close();
  ctx = await context(browser, false, true);
  page = await ctx.newPage();
  await login(page, PROF, '/dashboard');
  await goto(page, '/dashboard', 3500);
  await snap(page, 'd18_dashboard_escuro');
  await goto(page, '/gerar-atividade', 2500);
  await snap(page, 'd19_gerar_escuro');

  // ------------------------------------------------------------------ celular
  await ctx.close();
  ctx = await context(browser, true);
  page = await ctx.newPage();
  await login(page, PROF, '/dashboard');
  await goto(page, '/dashboard', 3500);
  await snap(page, 'm01_dashboard');
  await snap(page, 'm01_dashboard_full', { full: true });
  await ctx.close();
  ctx = await context(browser, true);
  page = await ctx.newPage();
  await login(page, ALUNA, '/aluno');
  await goto(page, '/aluno', 3000);
  await snap(page, 'm02_aluno_inicio');
  await goto(page, '/aluno/atividades', 2500);
  await snap(page, 'm03_aluno_atividades');
  await goto(page, `/aluno/atividades/${fracoes.id}`, 2500);
  await snap(page, 'm04_resultado_full', { full: true });
  await goto(page, '/aluno/notas', 2500);
  await snap(page, 'm05_notas');
  await goto(page, '/aluno/desempenho', 3000);
  await snap(page, 'm06_desempenho');
  await snap(page, 'm06_desempenho_full', { full: true });

  await browser.close();
  fs.writeFileSync(path.join(OUT, 'caixas.json'), JSON.stringify(caixas, null, 1));
  console.log('ok');
})().catch((e) => { console.error(e); process.exit(1); });
