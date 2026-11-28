"""Gera o PDF da Sprint 12 (mesmo visual das sprints anteriores) e o junta ao PDF consolidado das Sprints 01 a 11.

    PYTHONPATH=<pasta com o pacote markdown> python gerar_pdf_sprint12.py <pdf das sprints 01-11> <pdf de saída 01-12>

O conteúdo vem do registro da Sprint 12 (docs/sprint-12/README.md), na ordem das entregas pedidas: versão final,
evidências, correção de bugs, code freeze e repositório, vídeos, ensaio da apresentação e ajustes finais.
As imagens são embutidas no PDF e os links para arquivos do repositório viram links do GitHub.
Requer o pacote ``markdown`` (pip install markdown) e Chrome com Selenium.
"""
import base64
import html
import os
import re
import sys
import time
from pathlib import Path

import markdown
from pypdf import PdfReader, PdfWriter
from selenium import webdriver
from selenium.webdriver.chrome.options import Options

HERE = Path(__file__).resolve().parent
DOCS = HERE.parents[1]
REPO = "https://github.com/PedroBeltraoDev/PlusEduc-MonoRepo"
SRC_PDF, OUT_PDF = sys.argv[1], sys.argv[2]
NAVY = "#1F3864"
PRAZO, ENTREGA = "28/11/2026", "28/11/2026"
e = html.escape


def read(rel: str) -> str:
    return (DOCS / rel).read_text(encoding="utf-8").replace("\r\n", "\n")


def section(text: str, start: str, end: str | None = None) -> str:
    """Trecho do Markdown entre o título ``start`` (incluído) e o título ``end`` (excluído)."""
    i = text.index(start)
    j = text.index(end, i + len(start)) if end else len(text)
    return text[i:j].strip() + "\n"


def drop_title_and_toc(text: str) -> str:
    """Tira o título principal (a seção do PDF já tem o seu) e o sumário com âncoras do GitHub."""
    text = re.sub(r"\A# [^\n]*\n", "", text.lstrip())
    text = re.sub(r"\n## Sumário\n.*?\n---\n", "\n", text, flags=re.S)
    return text


def demote(text: str) -> str:
    """Um nível a menos em cada título (## vira ###), para caber sob o título numerado da seção do PDF."""
    return re.sub(r"^(#{2,5}) ", lambda m: "#" + m.group(1) + " ", text, flags=re.M)


def to_html(text: str, base: Path) -> str:
    """Markdown -> HTML com imagens embutidas, Mermaid desenhado no navegador e links do repositório no GitHub."""
    text = re.sub(r"```mermaid\n(.*?)```", lambda m: f'<div class="mermaid">{e(m.group(1))}</div>', text, flags=re.S)
    body = markdown.markdown(text, extensions=["tables", "fenced_code"])

    def image(m):
        src = m.group(1)
        path = (base / src).resolve()
        if path.is_file():
            data = base64.b64encode(path.read_bytes()).decode()
            return f'src="data:image/png;base64,{data}"'
        return m.group(0)

    body = re.sub(r'src="([^"]+\.png)"', image, body)

    def link(m):
        href = m.group(1)
        if re.match(r"^(https?:|mailto:|#)", href):
            return m.group(0)
        target = (base / href.split("#")[0]).resolve()
        try:
            rel = target.relative_to(DOCS.parent).as_posix()
        except ValueError:
            return m.group(0)
        kind = "tree" if target.is_dir() else "blob"
        return f'href="{REPO}/{kind}/main/{rel}"'

    return re.sub(r'href="([^"]+)"', link, body)


def table(rows):
    return "<table><tbody>" + "".join(f"<tr><td>{a}</td><td>{b}</td></tr>" for a, b in rows) + "</tbody></table>"


# ----------------------------------------------------------------------------- conteúdo
s12 = read("sprint-12/README.md")
parts = []
P = parts.append
P(f"""
<section class="cover">
  <h1 class="cover-title">SPRINT 12</h1>
  <p class="cover-sub">VERSÃO FINAL DO SISTEMA</p>
  <p class="sub">PlusEduc — Plataforma de Gestão Pedagógica<br>com Análise de Aprendizagem</p>
  {table([
      ("DISCIPLINA", "Fábrica de Software + Tópicos Avançados"),
      ("INSTITUIÇÃO", "UNINASSAU"),
      ("GRUPO", "08"),
      ("PROJETO", "PlusEduc"),
      ("SCRUM MASTER", "Pedro Antônio Silva Pedroso Beltrão"),
      ("INTEGRANTES", "Pedro Antônio Silva Pedroso Beltrão — 01605602 (Scrum Master; desenvolvimento backend e frontend)<br>"
                      "André Marcílio da Silva Ferreira — 01616701 (UI/UX, testes e documentação; atualização de segurança e Ultra Motion)<br>"
                      "Evandro Albuquerque do Rêgo Lima — 01607434 (UI/UX, testes e documentação)"),
      ("PRAZO DA SPRINT", PRAZO),
      ("DATA DA ENTREGA", ENTREGA),
      ("VERSÃO", "<b>1.0.0</b> — code freeze, tag <code>v1.0.0</code>"),
      ("REPOSITÓRIO", f'<a href="{REPO}">{REPO}</a> — branch main'),
      ("RELEASE", f'<a href="{REPO}/releases/tag/v1.0.0">{REPO}/releases/tag/v1.0.0</a>'),
  ])}
  <p class="note">Documento consolidado: as Sprints 01 a 11 (já entregues) estão nas páginas anteriores, seguidas deste documento da Sprint 12.</p>
</section>
<h1>Conteúdo da Sprint 12</h1>
<ol class="toc">
  <li><b>Versão final do sistema</b> — módulos integrados, componente de IA e processamento, banco de dados.</li>
  <li><b>Evidências dos módulos em funcionamento</b> — testes automatizados e telas da versão 1.0.0.</li>
  <li><b>Correção dos bugs</b> — defeitos encontrados e corrigidos, defeitos anteriores e limitações registradas.</li>
  <li><b>Code freeze e repositório GitHub</b> — versão congelada, tag, release e regras.</li>
  <li><b>Vídeos</b> — planejamento e andamento do vídeo horizontal e do vertical.</li>
  <li><b>Ensaio completo da apresentação</b> — ambiente, sequência, falas, tempo e problemas encontrados.</li>
  <li><b>Ajustes finais necessários</b>.</li>
</ol>
""")

for numero, titulo, inicio, fim in (
    (1, "Versão final do sistema", "## 1. Versão final do sistema", "## 2. Evidências da versão final"),
    (2, "Evidências dos módulos em funcionamento", "## 2. Evidências da versão final", "## 3. Correção de bugs"),
    (3, "Correção dos bugs", "## 3. Correção de bugs", "## 4. Code freeze"),
    (4, "Code freeze e repositório GitHub", "## 4. Code freeze", "## 5. Ensaio completo da apresentação"),
    (5, "Vídeos", "## 7. Vídeos", "## 8. Como reproduzir"),
    (6, "Ensaio completo da apresentação", "## 5. Ensaio completo da apresentação", "## 6. Ajustes finais"),
    (7, "Ajustes finais necessários", "## 6. Ajustes finais", "## 7. Vídeos"),
):
    trecho = re.sub(r"\A## [^\n]*\n", "", section(s12, inicio, fim))
    extra = f'<p>Repositório: <a href="{REPO}">{REPO}</a> (branch <code>main</code>).</p>' if numero == 4 else ""
    if numero == 5:  # o texto completo da narração do vídeo horizontal vem do roteiro dos vídeos
        narracao = section(read("ROTEIRO_VIDEOS.md"), "### 1.2 Texto da narração", "### 1.3 Gravação e edição")
        trecho += "\n" + narracao.replace("### 1.2 Texto da narração", "### 7.4 Roteiro falado do vídeo horizontal") + "\n"
    P(f"<h1>{numero}. {titulo}</h1>" + extra + to_html(trecho, DOCS / "sprint-12"))

CSS = f"""
@page {{ size: A4; margin: 22mm 16mm 18mm 16mm; }}
body {{ font-family: Arial, Helvetica, sans-serif; font-size: 10pt; color: #222; }}
h1, h2, h3, h4 {{ color: {NAVY}; page-break-after: avoid; }}
h1 {{ font-size: 17pt; border-bottom: 2px solid {NAVY}; padding-bottom: 3px; page-break-before: always; margin-top: 0; }}
h2 {{ font-size: 13.5pt; margin: 18px 0 6px; }}
h3 {{ font-size: 11.5pt; margin: 14px 0 6px; }}
h4 {{ font-size: 10.5pt; margin: 12px 0 4px; }}
p, li {{ line-height: 1.4; }}
a {{ color: #1E5AA8; text-decoration: none; }}
table {{ width: 100%; border-collapse: collapse; margin: 6px 0 10px; font-size: 8.6pt; }}
th {{ background: {NAVY}; color: #fff; text-align: left; padding: 4px 5px; }}
td {{ border-bottom: 1px solid #d9dde5; padding: 3px 5px; vertical-align: top; }}
tr:nth-child(even) td {{ background: #eef2f8; }}
tr {{ page-break-inside: avoid; }}
code {{ font-family: "Courier New", monospace; font-size: 8.6pt; background: #f2f4f8; padding: 0 2px; }}
pre {{ font-family: "Courier New", monospace; font-size: 8pt; background: #f2f4f8; padding: 8px; border-left: 3px solid {NAVY}; white-space: pre-wrap; page-break-inside: avoid; }}
pre code {{ background: none; padding: 0; }}
img {{ max-width: 100%; max-height: 215mm; border: 1px solid #c8cdd6; display: block; margin: 4px auto; }}
td img {{ max-height: 110mm; }}
p:has(> img) {{ page-break-inside: avoid; }}
blockquote {{ border-left: 3px solid #4FC3F7; margin: 8px 0; padding: 2px 10px; color: #333; background: #f5f9fc; }}
.mermaid {{ text-align: center; margin: 10px 0; page-break-inside: avoid; }}
.cover {{ text-align: center; padding-top: 50px; }}
.cover-title {{ font-size: 32pt; border: 0; page-break-before: avoid; margin: 0; }}
.cover-sub {{ font-size: 17pt; color: {NAVY}; font-weight: bold; margin: 4px 0 18px; }}
.cover .sub {{ font-size: 12pt; color: #333; }}
.cover table {{ text-align: left; font-size: 9pt; margin-top: 18px; }}
.cover td:first-child {{ background: #dce4f0; font-weight: bold; color: {NAVY}; width: 28%; }}
.cover .note {{ text-align: left; font-size: 10.5pt; margin-top: 16px; }}
.toc li {{ margin: 4px 0; }}
"""
MERMAID = ('<script src="https://cdn.jsdelivr.net/npm/mermaid@10.9.1/dist/mermaid.min.js"></script>'
           '<script>window.__done=false;try{mermaid.initialize({startOnLoad:false,theme:"neutral"});'
           'mermaid.run({querySelector:".mermaid"}).finally(()=>{window.__done=true;});}catch(err){window.__done=true;}</script>')
doc = (f'<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><title>Sprint 12</title><style>{CSS}</style></head>'
       f'<body>{"".join(parts)}{MERMAID}</body></html>')
html_path = Path(os.environ.get("TEMP", ".")) / "pluseduc_sprint12.html"
html_path.write_text(doc, encoding="utf-8")

opts = Options()
opts.add_argument("--headless=new")
driver = webdriver.Chrome(options=opts)
try:
    driver.get(html_path.as_uri())
    for _ in range(40):  # até 20 s para os diagramas
        if driver.execute_script("return window.__done === true || typeof mermaid === 'undefined'"):
            break
        time.sleep(0.5)
    desenhados = driver.execute_script("return document.querySelectorAll('.mermaid svg').length")
    header = f'<div style="width:100%;margin:0 16mm;background:{NAVY};color:#fff;font:bold 7pt Arial;padding:5px 8px;-webkit-print-color-adjust:exact">PLUS EDUC &nbsp;|&nbsp; FÁBRICA DE SOFTWARE</div>'
    footer = ('<div style="width:100%;margin:0 16mm;border-top:1px solid #ccc;font:7pt Arial;color:#666;padding-top:4px;display:flex;justify-content:space-between">'
              f'<span>Grupo 08 • Sprint 12 • {ENTREGA}</span><span class="pageNumber"></span></div>')
    pdf = driver.execute_cdp_cmd("Page.printToPDF", {
        "printBackground": True, "preferCSSPageSize": True, "displayHeaderFooter": True,
        "headerTemplate": header, "footerTemplate": footer,
    })
finally:
    driver.quit()
secao = Path(os.environ.get("TEMP", ".")) / "pluseduc_sprint12_secao.pdf"
secao.write_bytes(base64.b64decode(pdf["data"]))

# marcadores: a Sprint 12 e cada parte dela, achados pelo título na página
leitor = PdfReader(str(secao))
paginas = [page.extract_text() or "" for page in leitor.pages]
titulos = ["1. Versão final do sistema", "2. Evidências dos módulos em funcionamento", "3. Correção dos bugs",
           "4. Code freeze e repositório GitHub", "5. Vídeos", "6. Ensaio completo da apresentação",
           "7. Ajustes finais necessários"]
writer = PdfWriter()
writer.append(SRC_PDF)
inicio = len(writer.pages)
writer.append(str(secao))
raiz = writer.add_outline_item("Sprint 12 — Versão final do sistema", inicio)
procurar_a_partir = 2
for titulo in titulos:
    pagina = next((i for i in range(procurar_a_partir, len(paginas)) if paginas[i].lstrip().startswith(titulo)), None)
    if pagina is not None:
        writer.add_outline_item(titulo, inicio + pagina, parent=raiz)
        procurar_a_partir = pagina + 1
writer.add_metadata({"/Title": "Grupo 08 — PlusEduc — Sprints 01 a 12",
                     "/Author": "Grupo 08 — PlusEduc (Fábrica de Software + Tópicos Avançados, UNINASSAU)"})
with open(OUT_PDF, "wb") as fh:
    writer.write(fh)
print(f"diagramas desenhados: {desenhados}; seção da Sprint 12: {len(leitor.pages)} páginas; "
      f"consolidado: {len(writer.pages)} páginas -> {OUT_PDF}")
