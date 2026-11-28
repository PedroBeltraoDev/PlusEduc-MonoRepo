"""Ensaio técnico da apresentação (Sprint 12): percorre o roteiro de docs/DEMO_AND_PRESENTATION.md na ordem do vídeo,
cronometra cada bloco, captura as telas e registra os problemas encontrados.

    PLUSEDUC_EVAL_PASSWORD=... python ensaio_apresentacao.py

Requer a API (PLUSEDUC_API, padrão :8093) e a interface (PLUSEDUC_UI, padrão :5193) apontando para o banco preparado por
preparar_banco.py. A geração com IA é real (Gemini, se GEMINI_API_KEY estiver no .env da API). Saídas:
docs/sprint-12/evidencias/*.png, evidencias/manifest_ensaio.json e resultados/ensaio_apresentacao.json.
No fim, remove a atividade gerada no ensaio.
"""
import json
import os
import sys
import time
import traceback
import urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
os.environ.setdefault("PLUSEDUC_EVID_DIR", str(HERE.parent / "evidencias"))
sys.path.insert(0, str(HERE.parents[1] / "sprint-10" / "scripts"))
import evid  # noqa: E402
from evid import By, PW, UI, goto, login_ui, make_driver, shot, xp  # noqa: E402
from selenium.webdriver.support.ui import Select  # noqa: E402

API = os.environ.get("PLUSEDUC_API", "http://127.0.0.1:8093")
PROF, ALUNO, ADMIN = "marina.ferreira@pluseduc.local", "lucas.carvalho@aluno.local", "admin.avaliacao@pluseduc.local"
OUT = HERE.parent / "resultados" / "ensaio_apresentacao.json"


def api(method, path, body=None, token=None):
    req = urllib.request.Request(API + path, method=method, data=json.dumps(body).encode() if body is not None else None,
                                 headers={"Content-Type": "application/json", **({"Authorization": f"Bearer {token}"} if token else {})})
    with urllib.request.urlopen(req, timeout=60) as resp:
        raw = resp.read()
        return json.loads(raw) if raw else {}


def esc(d):
    from selenium.webdriver.common.keys import Keys
    d.find_element(By.TAG_NAME, "body").send_keys(Keys.ESCAPE)
    time.sleep(0.6)


BLOCOS = []


def bloco(nome, previsto_s):
    """Decorador: roda o bloco, mede o tempo e guarda ok/erro sem interromper o ensaio."""
    def deco(fn):
        def run(d, ctx):
            inicio = time.time()
            nota, ok = "", True
            try:
                nota = fn(d, ctx) or ""
            except Exception as exc:  # noqa: BLE001
                ok, nota = False, f"{type(exc).__name__}: {exc}".splitlines()[0][:300]
                traceback.print_exc()
                d.save_screenshot(os.path.join(os.environ.get("TEMP", "."), f"ensaio_falha_{fn.__name__}.png"))
            BLOCOS.append({"bloco": nome, "previsto_s": previsto_s, "medido_s": round(time.time() - inicio, 1), "ok": ok, "observacao": nota})
            print(("OK   " if ok else "FALHA"), nome, f"{BLOCOS[-1]['medido_s']}s", "-", nota)
        return run
    return deco


@bloco("1. Abertura e login", 45)
def b1(d, ctx):
    evid.clear_session(d)
    goto(d, "/login", 3)
    shot(d, "e01_login", "Ensaio — tela de login (abertura)")
    login_ui(d, PROF, expect_path="/dashboard")
    return f"login da professora em {d.current_url.replace(UI, '')}"


@bloco("2. Dashboard com filtros e alunos em atenção", 75)
def b2(d, ctx):
    goto(d, "/dashboard", 3.5)
    shot(d, "e02_dashboard", "Ensaio — dashboard da professora: indicadores, gráficos e alunos em atenção", full=True)
    return "indicadores e gráficos carregados"


@bloco("3. Turmas, matérias por série e cadastro", 75)
def b3(d, ctx):
    goto(d, "/turmas", 3)
    turma = ctx["turma"]
    xp(d, f"//*[contains(normalize-space(.), '{turma['name']}') and (self::button or self::div[@role='button'] or self::h3 or self::p)]").click()
    time.sleep(2)
    shot(d, "e03_turma", "Ensaio — detalhe da turma: alunos, matérias e professores, atividades", full=True)
    esc(d)
    return f"turma {turma['name']} com {len(turma.get('studentIds') or [])} aluno(s)"


@bloco("4. Geração com IA a partir da recomendação", 90)
def b4(d, ctx):
    goto(d, "/gerar-atividade", 3)
    selects = d.find_elements(By.CSS_SELECTOR, "select")
    Select(selects[0]).select_by_value(ctx["turma"]["id"])
    time.sleep(1.5)
    xp(d, "//button[normalize-space()='Alunos específicos']").click()
    time.sleep(1.5)
    lucas = xp(d, "//label[.//span[contains(., 'Lucas Mendes Carvalho')]]")
    lucas.click()
    xp(d, "//button[contains(., 'Aplicar recomendação')]", timeout=20).click()
    time.sleep(1)
    shot(d, "e04_recomendacao", "Ensaio — recomendação pedagógica explicável aplicada ao formulário de geração", full=True)
    antes = {a["id"] for a in api("GET", "/api/activities", token=ctx["tok"])}
    inicio = time.time()
    xp(d, "//button[contains(., 'Gerar e enviar')]").click()
    novo = None
    while time.time() - inicio < 90 and not novo:
        time.sleep(1)
        novos = [a for a in api("GET", "/api/activities", token=ctx["tok"]) if a["id"] not in antes]
        novo = novos[0] if novos else None
    if not novo:
        raise RuntimeError("a atividade gerada não apareceu em 90 s")
    gerar_s = round(time.time() - inicio, 1)
    time.sleep(2.5)
    shot(d, "e05_atividade_gerada", "Ensaio — atividade gerada pela IA, com questões, gabarito e envio ao aluno", full=True)
    ctx["act"] = novo
    return f"gerada em {gerar_s}s por {novo.get('aiProvider') or 'gerador de reserva'}: \"{novo.get('title')}\" ({novo.get('questionsCount')} questões)"


@bloco("5. Aluno responde no portal", 90)
def b5(d, ctx):
    login_ui(d, ALUNO, expect_path="/aluno")
    goto(d, "/aluno/atividades", 3)
    shot(d, "e06_portal_atividades", "Ensaio — portal do aluno: a atividade gerada aparece na lista")
    goto(d, f"/aluno/atividades/{ctx['act']['id']}", 3)
    radios = d.find_elements(By.CSS_SELECTOR, "input[type=radio]")
    nomes = []
    for r in radios:  # primeira alternativa de cada questão
        n = r.get_attribute("name")
        if n not in nomes:
            nomes.append(n)
            r.find_element(By.XPATH, "..").click()
            time.sleep(0.2)
    for t in d.find_elements(By.CSS_SELECTOR, "textarea"):
        t.send_keys("Resposta do ensaio da apresentação.")
    time.sleep(1)
    xp(d, "//button[contains(., 'Enviar')]").click()
    time.sleep(3)
    shot(d, "e07_resultado_aluno", "Ensaio — atividade enviada: correção automática das objetivas", full=True)
    return f"{len(nomes)} questão(ões) objetiva(s) respondida(s) e enviadas"


@bloco("6. Professora acompanha e lança no boletim", 60)
def b6(d, ctx):
    login_ui(d, PROF, expect_path="/dashboard")
    goto(d, f"/atividades/{ctx['act']['id']}", 3)
    shot(d, "e08_atividade_professor", "Ensaio — detalhe da atividade para a professora: participação e respostas")
    xp(d, "//button[contains(., 'Lançar notas no boletim')]").click()
    time.sleep(1.5)
    shot(d, "e09_notas_lancadas", "Ensaio — notas da atividade lançadas no boletim")
    notas = api("GET", f"/api/grades/student/{ctx['lucas']}", token=ctx["tok"])
    lancada = any(g.get("activityId") == ctx["act"]["id"] for g in notas)
    if not lancada:
        raise RuntimeError("a nota da atividade não chegou ao boletim do aluno")
    return "nota da atividade gravada no boletim do aluno"


@bloco("7. Notas e Frequência e Relatórios", 60)
def b7(d, ctx):
    goto(d, f"/notas?turma={ctx['turma']['id']}", 3)
    shot(d, "e10_notas", "Ensaio — Notas e Frequência da turma")
    goto(d, "/relatorios", 3)
    shot(d, "e11_relatorios", "Ensaio — Relatórios com filtros e exportação", full=True)
    return "telas de notas e relatórios carregadas"


@bloco("8. ADMIN: escola inteira e histórico", 60)
def b8(d, ctx):
    login_ui(d, ADMIN, expect_path="/dashboard")
    goto(d, "/turmas", 3)
    shot(d, "e12_admin_turmas", "Ensaio — ADMIN vê as turmas da escola inteira")
    goto(d, "/historico", 3)
    shot(d, "e13_historico", "Ensaio — Histórico de operações (quem, quando, o quê, antes e depois)")
    goto(d, "/configuracoes", 3)
    shot(d, "e14_admin_configuracoes", "Ensaio — configurações do ADMIN com a aprovação de cadastros de professor", full=True)
    return "turmas da escola, histórico e configurações"


@bloco("9. API documentada e saúde do sistema", 45)
def b9(d, ctx):
    d.get(API + "/docs")
    time.sleep(3)
    shot(d, "e15_swagger", "Ensaio — Swagger UI da API (/docs)")
    saude = api("GET", "/health")
    d.get(API + "/health")
    time.sleep(1)
    shot(d, "e16_health", "Ensaio — /health: banco ok e OpenCL ativo")
    ctx["health"] = saude
    return f"banco: {saude.get('database')}; OpenCL: {saude.get('opencl', {}).get('device')} (ativo: {saude.get('opencl', {}).get('active')})"


if __name__ == "__main__":
    tok = api("POST", "/api/auth/login", {"email": PROF, "password": PW})["accessToken"]
    from pymongo import MongoClient
    db = MongoClient("mongodb://localhost:27017")[os.environ.get("PLUSEDUC_EVAL_DB", "pluseduc_sprint12_final")]
    lucas = db.students.find_one({"email": ALUNO})
    turma = next(c for c in api("GET", "/api/classrooms", token=tok) if c["id"] == str(lucas["class_id"]))
    ctx = {"tok": tok, "turma": turma, "lucas": str(lucas["_id"])}
    inicio = time.time()
    d = make_driver()
    try:
        for b in (b1, b2, b3, b4, b5, b6, b7, b8, b9):
            b(d, ctx)
    finally:
        d.quit()
        if ctx.get("act"):
            try:
                novo_tok = api("POST", "/api/auth/login", {"email": PROF, "password": PW})["accessToken"]
                api("DELETE", f"/api/activities/{ctx['act']['id']}", token=novo_tok)
            except Exception as exc:  # noqa: BLE001
                print("não foi possível remover a atividade do ensaio:", exc)
    total = round(time.time() - inicio, 1)
    resumo = {"executado_em": time.strftime("%Y-%m-%dT%H:%M:%S"), "total_automatizado_s": total,
              "previsto_s": sum(b["previsto_s"] for b in BLOCOS), "blocos": BLOCOS,
              "aprovados": sum(b["ok"] for b in BLOCOS), "health": ctx.get("health")}
    OUT.write_text(json.dumps(resumo, ensure_ascii=False, indent=1), encoding="utf-8")
    json.dump(evid.MANIFEST, open(os.path.join(evid._OUT_DIR, "manifest_ensaio.json"), "w", encoding="utf-8"), ensure_ascii=False, indent=1)
    print(f"RESUMO: {resumo['aprovados']} de {len(BLOCOS)} blocos; tempo automatizado {total}s (roteiro: {resumo['previsto_s']}s)")
