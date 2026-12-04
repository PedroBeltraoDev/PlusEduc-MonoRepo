"""Monta a linha do tempo do vídeo a partir da DURAÇÃO REAL de cada fala narrada.

    python montar_timeline.py <roteiro.json> <pasta da voz> <timeline.json> <legendas.srt>

Cada cena tem janela fixa (inicio/fim do roteiro, que somam exatamente 240 s). As falas entram em sequência a partir
de `entrada`, separadas pela `pausa` indicada. Se a narração de uma cena não couber na janela, as falas daquela cena
recebem um ajuste de andamento (time-stretch com preservação de formantes, aplicado na mixagem) de no máximo 8%;
acima disso o script avisa que o texto precisa ser encurtado.

As legendas seguem os tempos das palavras (Whisper, com marcação por palavra, sobre o áudio de cada fala) e quebram
em no máximo 2 linhas de ~44 caracteres. Gera também o SRT para o YouTube.
"""
from __future__ import annotations

import json
import os
import re
import sys
from pathlib import Path

os.environ.setdefault("TQDM_DISABLE", "1")
MAX_LINE = 44
MAX_STRETCH = 0.08
TAIL = 0.35  # folga mínima entre o fim da última fala e o fim da cena


def words_timing(wav: Path, cache: Path) -> list[dict]:
    if cache.exists() and cache.stat().st_mtime >= wav.stat().st_mtime:
        return json.loads(cache.read_text(encoding="utf-8"))
    try:
        from faster_whisper import WhisperModel
    except ImportError:
        return []
    global _ASR
    try:
        _ASR
    except NameError:
        _ASR = WhisperModel("medium", device="cpu", compute_type="int8")
    segs, _ = _ASR.transcribe(str(wav), language="pt", word_timestamps=True, beam_size=5)
    words = [{"w": w.word.strip(), "i": round(w.start, 3), "f": round(w.end, 3)} for s in segs for w in (s.words or [])]
    cache.write_text(json.dumps(words, ensure_ascii=False), encoding="utf-8")
    return words


def chunks(text: str) -> list[str]:
    """Quebra a frase em blocos de legenda (até 2 linhas), preferindo pontuação."""
    words = text.split()
    out, cur = [], []
    for w in words:
        cand = " ".join(cur + [w])
        if len(cand) > MAX_LINE * 2 - 4 and cur:
            out.append(" ".join(cur))
            cur = [w]
        else:
            cur.append(w)
        if re.search(r"[.:;!?]$", w) and len(" ".join(cur)) > 30:
            out.append(" ".join(cur))
            cur = []
    if cur:
        out.append(" ".join(cur))
    # evita bloco final muito curto
    if len(out) > 1 and len(out[-1]) < 16 and len(out[-2]) + len(out[-1]) < MAX_LINE * 2:
        last = out.pop()
        out[-1] = out[-1] + " " + last
    return out


def two_lines(text: str) -> str:
    if len(text) <= MAX_LINE:
        return text
    words = text.split()
    best, best_d = text, 10**9
    for k in range(1, len(words)):
        a, b = " ".join(words[:k]), " ".join(words[k:])
        if len(a) > MAX_LINE + 4 or len(b) > MAX_LINE + 4:
            continue
        d = abs(len(a) - len(b)) - (6 if re.search(r"[,.:;]$", a) else 0)
        if d < best_d:
            best, best_d = a + "\n" + b, d
    return best


def srt_time(t: float) -> str:
    ms = int(round(t * 1000))
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


def main() -> None:
    rot = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    voz = Path(sys.argv[2])
    qual = json.loads((voz / "qualidade.json").read_text(encoding="utf-8")) if (voz / "qualidade.json").exists() else {}
    cenas, legendas, plano = [], [], {}
    for c in rot["cenas"]:
        durs, pausas = [], []
        for i, fl in enumerate(c["falas"]):
            key = f"{c['id']}_{i + 1}"
            q = qual.get(key)
            durs.append(q["duracao"] if q and q.get("texto") == fl["texto"] else len(fl["texto"]) / 13.5)
            pausas.append(fl.get("pausa", 0.35))
        avail = c["fim"] - TAIL - (c["inicio"] + c["entrada"])
        need = sum(durs) + sum(pausas[:-1])
        r = 1.0
        if need > avail:
            r = (avail - sum(pausas[:-1])) / sum(durs)
            if r < 1 - MAX_STRETCH:
                print(f"AVISO {c['id']}: narração {need:.1f}s > janela {avail:.1f}s (ajuste {r:.3f}); encurte o texto", file=sys.stderr)
        t = c["inicio"] + c["entrada"]
        falas = []
        for i, fl in enumerate(c["falas"]):
            key = f"{c['id']}_{i + 1}"
            d = durs[i] * r
            falas.append({"cena": c["id"], "i": i + 1, "inicio": round(t, 3), "fim": round(t + d, 3), "texto": fl["texto"]})
            plano[key] = {"inicio": round(t, 3), "andamento": round(r, 4)}
            wav = voz / f"{key}.wav"
            words = words_timing(wav, voz / f"{key}.palavras.json") if wav.exists() else []
            blocos = chunks(fl["texto"])
            total_chars = sum(len(b) for b in blocos)
            acc = 0
            # posição relativa (0..1) de cada bloco dentro da fala, pela contagem de caracteres
            # convertida em tempo pelas palavras do Whisper (ou proporcional, sem elas)
            wt = []
            if words:
                wchars = [len(w["w"]) + 1 for w in words]
                s = sum(wchars)
                cum = 0
                for w, n in zip(words, wchars):
                    wt.append((cum / s, w["i"], (cum + n) / s, w["f"]))
                    cum += n

            def at(frac: float, start: bool) -> float:
                if not wt:
                    return frac * durs[i]
                for a, ti, b, tf in wt:
                    if frac <= b + 1e-6:
                        k = 0 if b == a else (frac - a) / (b - a)
                        return ti if start and k < 0.5 else (tf if not start and k > 0.5 else ti + (tf - ti) * k)
                return wt[-1][3]

            for b in blocos:
                fa, fb = acc / total_chars, (acc + len(b)) / total_chars
                acc += len(b)
                li = t + at(fa, True) * r
                lf = t + at(fb, False) * r
                legendas.append({"inicio": round(li, 3), "fim": round(max(lf, li + 0.9), 3), "texto": two_lines(b)})
            t += d + pausas[i]
        cenas.append({"id": c["id"], "inicio": c["inicio"], "fim": c["fim"], "titulo": c["titulo"], "falas": falas})
    # legendas não se sobrepõem
    for a, b in zip(legendas, legendas[1:]):
        if a["fim"] > b["inicio"] - 0.04:
            a["fim"] = round(b["inicio"] - 0.04, 3)
    out = {"duracao": rot["duracao"], "cenas": cenas, "legendas": legendas}
    Path(sys.argv[3]).write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
    (voz / "plano_mixagem.json").write_text(json.dumps(plano, ensure_ascii=False, indent=1), encoding="utf-8")
    srt = []
    for n, l in enumerate(legendas, 1):
        srt.append(f"{n}\n{srt_time(l['inicio'])} --> {srt_time(l['fim'])}\n{l['texto']}\n")
    Path(sys.argv[4]).write_text("\n".join(srt), encoding="utf-8")
    words = sum(len(f["texto"].split()) for c in cenas for f in c["falas"])
    print(f"timeline: {len(cenas)} cenas, {sum(len(c['falas']) for c in cenas)} falas, {words} palavras, {len(legendas)} legendas")
    for c in cenas:
        last = c["falas"][-1]["fim"]
        print(f"  {c['id']} {c['inicio']:>5}-{c['fim']:<5} fala até {last:7.2f}  folga {c['fim'] - last:5.2f}s  andamento {plano[c['id'] + '_1']['andamento']}")


if __name__ == "__main__":
    main()
