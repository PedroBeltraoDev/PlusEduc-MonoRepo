"""Gera ROTEIRO.md (roteiro completo com tempos reais, visual de cada cena e fontes dos dados exibidos).

    python documentar.py <roteiro.json> <timeline.json> <ROTEIRO.md>
"""
from __future__ import annotations

import json
import sys
from pathlib import Path

VISUAL = {
    "c01": "Feixe de luz e revelação da marca (logo original animado, impacto da trilha em 0:03,4). A marca sobe e entram "
           "Grupo 08 · Ciência da Computação · UNINASSAU, os cartões da equipe e as disciplinas.",
    "c02": "Trajetórias coloridas de alunos; fragmentos em paralaxe 3D (planilha com #REF!, caderno de faltas, bilhetes, "
           "mensagem de responsável, boletim impresso, arquivos _v2_REVISADA). Na virada, convergem e surge o painel real.",
    "c03": "Diagrama em perspectiva com pacotes animados: Usuários → Interface (React + TypeScript) → API REST (FastAPI) → "
           "MongoDB; Gemini (opcional, tracejado) e OpenCL; Electron envolvendo interface e API; selo Ultra Motion.",
    "c04": "Navegador real em perspectiva com câmera: KPIs, cartão e lista de alunos em atenção, filtros, Turmas "
           "(Nova turma / Adicionar aluno), matérias e professores da turma, Notas e Frequência. Coluna de anotações à esquerda.",
    "c05": "Pipeline Dados → Análise → Dificuldades → Recomendação (cálculo) → Atividade (IA). Ficha da Laura, pontuação "
           "3×3 + 2,2 = 11,2 (≥ 7: prioridade alta), selo 'Regra determinística · sem IA', recomendação real na tela, "
           "formulário aplicado com dislexia, pedido REAL do GeminiService.build_prompt, validação, gerador de reserva e "
           "o aviso real da tela; revisão e envio.",
    "c06": "Computador e celular lado a lado: atividade no portal, envio, correção imediata (questão 3 incorreta com a "
           "resposta certa), discursiva aguardando, comentário da professora, 'Lançar notas no boletim', notas e desempenho no celular.",
    "c07": "Relatórios com exportação (PDF, XLSX e CSV saltando do botão), perfis Professor / Aluno / Administrador, "
           "aprovação de professores pendentes e histórico com antes 4,5 → depois 6,0.",
    "c08": "Definição do OpenCL com grade de núcleos; registros por aluno em formato CSR, itens de trabalho, soma em árvore; "
           "trecho real do grade_stats.cl; decisão ≥ 50.000 registros; gráfico do benchmark da Sprint 08 em escala log.",
    "c09": "Cinco entregas funcionando; contadores 100 rotas e 194 testes (111 unitários aprovados nesta máquina, 83 de "
           "integração dependem do banco real da equipe); benefícios esperados; próximos passos RF19, RF21, RF22 (não implementados).",
    "c10": "Mosaico 3D das telas reais; cadeia dados → conhecimento → decisões → novas oportunidades de aprendizagem; "
           "cartão final PlusEduc · 'Tecnologia que transforma a aprendizagem.'; fade para preto em 4:00.",
}
FONTES = {
    "c04": "dados fictícios criados pela API (scripts/dados_demo.py) em banco isolado",
    "c05": "PedagogicalRecommendationService (fórmula), GeminiService.build_prompt (pedido), DemoAIService (reserva)",
    "c08": "PlusEduc-BE-Python/app/compute/grade_stats.cl; docs/sprint-08/resultados/benchmark_opencl.txt; docs/MANUAL_TECNICO.md",
    "c09": "OpenAPI do backend (100 rotas); pytest --collect-only (194 testes)",
}


def mmss(t: float) -> str:
    return f"{int(t // 60)}:{t % 60:04.1f}"


def main() -> None:
    rot = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    tl = json.loads(Path(sys.argv[2]).read_text(encoding="utf-8"))
    words = sum(len(f["texto"].split()) for c in tl["cenas"] for f in c["falas"])
    out = [f"# {rot['titulo']} — roteiro completo", "",
           f"Duração: {rot['duracao']} s · 1920×1080 · {rot['fps']} fps · narração em português do Brasil ({words} palavras).", "",
                      "**Roteiro de dublagem.** O vídeo final sai sem narração: a equipe grava a voz por cima. Cada fala tem início e fim",
           "no vídeo (gerados por scripts/montar_timeline.py a partir de uma narração-guia); os destaques, a câmera e os textos",
           "da tela acompanham esses tempos, então vale começar cada fala no instante indicado e não passar do fim da cena.",
           "O arquivo `guia_narracao.wav` (opcional) toca a narração-guia nos tempos certos para ensaiar.", ""]
    for c in tl["cenas"]:
        out += [f"## {c['id'][1:]} · {c['titulo']} ({mmss(c['inicio'])} – {mmss(c['fim'])})", "", f"**Visual:** {VISUAL.get(c['id'], '')}", ""]
        if c["id"] in FONTES:
            out += [f"**Fonte do que é exibido:** {FONTES[c['id']]}", ""]
        out += ["| Início | Fim | Narração |", "|---|---|---|"]
        out += [f"| {mmss(f['inicio'])} | {mmss(f['fim'])} | {f['texto']} |" for f in c["falas"]]
        out.append("")
    out += ["## Pronúncia aplicada na síntese", "", "| Termo | Como foi lido |", "|---|---|"]
    out += [f"| {k.strip()} | {v.strip()} |" for k, v in rot["pronuncia"].items()]
    Path(sys.argv[3]).write_text("\n".join(out) + "\n", encoding="utf-8")
    print(f"{sys.argv[3]}: {len(tl['cenas'])} cenas, {words} palavras")


if __name__ == "__main__":
    main()
