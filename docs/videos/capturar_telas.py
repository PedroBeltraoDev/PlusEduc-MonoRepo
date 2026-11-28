"""Captura as telas usadas nos vídeos (pitch horizontal e Reels), sem faixas de legenda, com o sistema em execução.

    PLUSEDUC_EVAL_PASSWORD=... PLUSEDUC_VIDEO_DIR=<pasta de saída> python capturar_telas.py

Requer a API (:8093) e a interface (:5193) apontando para o banco de avaliação da Sprint 12
(docs/sprint-12/scripts/preparar_banco.py), com a senha de teste nas contas abaixo. O fluxo é real: a professora gera
uma atividade com o Gemini a partir da recomendação, a aluna responde e a professora lança a nota no boletim.
Telas de computador em 1920x1080 e de celular em 390x844 (escala 3).
"""
import json
import os
import sys
import time
import urllib.request
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent / "sprint-10" / "scripts"))
os.environ.setdefault("PLUSEDUC_EVID_DIR", os.path.join(os.environ.get("TEMP", "."), "pluseduc_video_evid"))
import evid  # noqa: E402
from evid import By, PW, UI, goto, login_ui, xp  # noqa: E402
from selenium import webdriver  # noqa: E402
from selenium.webdriver.chrome.options import Options  # noqa: E402
from selenium.webdriver.support.ui import Select  # noqa: E402

API = os.environ.get("PLUSEDUC_API", "http://127.0.0.1:8093")
OUT = Path(os.environ["PLUSEDUC_VIDEO_DIR"])
OUT.mkdir(parents=True, exist_ok=True)
PROF, ALUNA, ADMIN = "demo.matematica@professor.local", "aluno.demo.0069@aluno.local", "admin.avaliacao@pluseduc.local"
ALUNA_NOME, TURMA_NOME = "Manuela Barbosa", "Turma 6º Ano do Ensino Fundamental B"


def api(method, path, body=None, token=None):
    req = urllib.request.Request(API + path, method=method, data=json.dumps(body).encode() if body is not None else None,
                                 headers={"Content-Type": "application/json", **({"Authorization": f"Bearer {token}"} if token else {})})
    with urllib.request.urlopen(req, timeout=60) as resp:
        raw = resp.read()
        return json.loads(raw) if raw else {}


def driver(mobile=False):
    o = Options()
    o.add_argument("--headless=new")
    o.add_argument("--lang=pt-BR")
    o.add_argument("--hide-scrollbars")
    if mobile:
        o.add_experimental_option("mobileEmulation", {"deviceMetrics": {"width": 390, "height": 844, "pixelRatio": 3}})
    else:
        o.add_argument("--window-size=1920,1080")
    return webdriver.Chrome(options=o)


def snap(d, name, full=False, settle=1.0):
    time.sleep(settle)
    if full:
        h = d.execute_script("return Math.max(document.body.scrollHeight, document.documentElement.scrollHeight)")
        w = d.execute_script("return document.documentElement.clientWidth")
        shot = d.execute_cdp_cmd("Page.captureScreenshot", {"format": "png", "captureBeyondViewport": True,
                                                              "clip": {"x": 0, "y": 0, "width": w, "height": min(h, 6000), "scale": 1}})
        import base64
        (OUT / f"{name}.png").write_bytes(base64.b64decode(shot["data"]))
    else:
        d.save_screenshot(str(OUT / f"{name}.png"))
    print("tela", name)


def scroll_to(d, xpath, offset=120):
    el = xp(d, xpath)
    d.execute_script("arguments[0].scrollIntoView({block:'start'}); window.scrollBy(0, -arguments[1]);", el, offset)
    time.sleep(0.8)
    return el


def answer_all(d, questions, wrong_index=None):
    groups = []
    for r in d.find_elements(By.CSS_SELECTOR, "input[type=radio]"):
        n = r.get_attribute("name")
        if not groups or groups[-1][0] != n:
            groups.append((n, []))
        groups[-1][1].append(r)
    objetivas = [q for q in questions if q.get("options")]
    for k, ((_, radios), q) in enumerate(zip(groups, objetivas)):
        ans = str(q.get("correctAnswer") or "A").strip()
        if len(ans) == 1 and ans.upper() in "ABCD":
            idx = ord(ans.upper()) - 65
        else:
            idx = next((i for i, o in enumerate(q["options"]) if o.strip().lower().startswith(ans.lower())), 0)
        if k == wrong_index:
            idx = (idx + 1) % len(radios)
        radios[min(idx, len(radios) - 1)].find_element(By.XPATH, "..").click()
        time.sleep(0.2)
    for t in d.find_elements(By.CSS_SELECTOR, "textarea"):
        t.send_keys("Eu comparo as partes do todo e encontro frações equivalentes multiplicando numerador e denominador.")


tok = api("POST", "/api/auth/login", {"email": PROF, "password": PW})["accessToken"]
turma = next(c for c in api("GET", "/api/classrooms", token=tok) if c["name"] == TURMA_NOME)

d = driver()
try:
    evid.clear_session(d)
    goto(d, "/login", 3)
    snap(d, "t01_login")
    login_ui(d, PROF, expect_path="/dashboard")
    goto(d, "/dashboard", 4)
    snap(d, "t02_dashboard")
    snap(d, "t02_dashboard_full", full=True)
    goto(d, "/turmas", 3)
    snap(d, "t03_turmas")
    xp(d, f"//*[contains(normalize-space(.), '{TURMA_NOME}') and (self::button or self::div[@role='button'] or self::h3 or self::p)]").click()
    snap(d, "t04_turma", settle=2)
    snap(d, "t04_turma_full", full=True)
    evid_esc = d.find_element(By.TAG_NAME, "body")
    from selenium.webdriver.common.keys import Keys
    evid_esc.send_keys(Keys.ESCAPE)

    # ------------------------------------------------------------ IA: recomendação e geração com o Gemini
    goto(d, "/gerar-atividade", 3)
    Select(d.find_elements(By.CSS_SELECTOR, "select")[0]).select_by_value(turma["id"])
    time.sleep(1.5)
    xp(d, "//button[normalize-space()='Alunos específicos']").click()
    time.sleep(1.2)
    xp(d, f"//label[.//span[contains(., '{ALUNA_NOME}')]]").click()
    xp(d, "//button[contains(., 'Aplicar recomendação')]", timeout=20)
    snap(d, "t05_recomendacao", settle=1.5)
    xp(d, "//button[contains(., 'Aplicar recomendação')]").click()
    xp(d, "//label[contains(., 'Dislexia')]").click()
    scroll_to(d, "//h3[contains(., 'Recomendação pedagógica')]", 40)
    snap(d, "t06_aplicada")
    antes = {a["id"] for a in api("GET", "/api/activities", token=tok)}
    xp(d, "//button[contains(., 'Gerar e enviar')]").click()
    snap(d, "t06b_gerando", settle=0.6)
    act = None
    for _ in range(90):
        time.sleep(1)
        novos = [a for a in api("GET", "/api/activities", token=tok) if a["id"] not in antes]
        if novos:
            act = novos[0]
            break
    assert act, "a IA não gerou a atividade"
    print("gerada por", act.get("aiProvider"), act.get("title"))
    time.sleep(2.5)
    d.execute_script("window.scrollTo(0, 0)")
    snap(d, "t07_gerada")
    snap(d, "t07_gerada_full", full=True)

    # ------------------------------------------------------------ aluna responde no portal
    login_ui(d, ALUNA, expect_path="/aluno")
    goto(d, "/aluno", 3.5)
    snap(d, "t08_aluno_inicio")
    goto(d, "/aluno/atividades", 3)
    snap(d, "t09_aluno_atividades")
    goto(d, f"/aluno/atividades/{act['id']}", 3)
    answer_all(d, act.get("questions") or [], wrong_index=1)
    snap(d, "t10_respondendo_full", full=True)
    snap(d, "t10_respondendo")
    xp(d, "//button[contains(., 'Enviar')]").click()
    time.sleep(3)
    d.execute_script("window.scrollTo(0, 0)")
    snap(d, "t11_resultado")
    snap(d, "t11_resultado_full", full=True)

    # ------------------------------------------------------------ professora: boletim, notas e relatórios
    login_ui(d, PROF, expect_path="/dashboard")
    goto(d, f"/atividades/{act['id']}", 3)
    snap(d, "t12_atividade")
    xp(d, "//button[contains(., 'Lançar notas no boletim')]").click()
    snap(d, "t13_lancadas", settle=1.2)
    goto(d, f"/notas?turma={turma['id']}", 3.5)
    snap(d, "t14_notas")
    goto(d, "/relatorios", 3)
    snap(d, "t15_relatorios")
    goto(d, "/dashboard", 4)
    snap(d, "t02b_dashboard_depois")

    # ------------------------------------------------------------ ADMIN
    login_ui(d, ADMIN, expect_path="/dashboard")
    goto(d, "/dashboard", 4)
    snap(d, "t16_admin_dashboard")
    goto(d, "/turmas", 3)
    snap(d, "t17_admin_turmas")
    goto(d, "/historico", 3)
    snap(d, "t18_historico")
    d.get(API + "/docs")
    snap(d, "t19_swagger", settle=3)
finally:
    d.quit()

# ---------------------------------------------------------------- celular
m = driver(mobile=True)
try:
    login_ui(m, PROF, expect_path="/dashboard")
    goto(m, "/dashboard", 4)
    snap(m, "m01_dashboard")
    goto(m, "/gerar-atividade", 3)
    snap(m, "m02_gerar")
    login_ui(m, ALUNA, expect_path="/aluno")
    goto(m, "/aluno", 3.5)
    snap(m, "m03_aluno_inicio")
    goto(m, f"/aluno/atividades/{act['id']}", 3)
    snap(m, "m04_atividade_corrigida")
    snap(m, "m04_atividade_corrigida_full", full=True)
    goto(m, "/aluno/notas", 3)
    snap(m, "m05_notas")
    goto(m, "/aluno/desempenho", 3.5)
    snap(m, "m06_desempenho")
finally:
    m.quit()
(OUT / "atividade_gerada.json").write_text(json.dumps(act, ensure_ascii=False, indent=1), encoding="utf-8")
print("ok")
