"""Gera a narração do vídeo cinematográfico, fala por fala, com controle de qualidade automático.

    python narrar.py <roteiro.json> <pasta de saída> [--candidatos 3]

Voz: Chatterbox Multilingual (Resemble AI, licença MIT), idioma "pt", condicionado por uma referência
SINTÉTICA e original (Kokoro pm_alex, Apache-2.0, lida devagar e transposta -3,5 semitons; ver referencia_voz.py).
Nenhuma voz de pessoa real é clonada.

Para cada fala são gerados alguns candidatos (sementes diferentes) e o melhor é escolhido por:
  * inteligibilidade: transcrição com o Whisper comparada ao texto (difflib);
  * timbre: frequência fundamental mediana perto de 112 Hz (voz grave e estável entre as falas);
  * ritmo: caracteres por segundo dentro de uma faixa natural (descarta alucinações e cortes).
Saída: <cena>_<n>.wav (24 kHz) e qualidade.json com as métricas de cada fala escolhida.
"""
from __future__ import annotations

import argparse
import difflib
import json
import os
import re
import unicodedata
from pathlib import Path

os.environ.setdefault("TQDM_DISABLE", "1")
os.environ.setdefault("HF_HUB_DISABLE_XET", "1")

import librosa  # noqa: E402
import numpy as np  # noqa: E402
import soundfile as sf  # noqa: E402
import torch  # noqa: E402

HERE = Path(__file__).resolve().parent
TARGET_F0 = 112.0


def fonetica(texto: str, mapa: dict[str, str]) -> str:
    out = texto
    for k in sorted(mapa, key=len, reverse=True):
        out = out.replace(k, mapa[k])
    return out


UNI = "zero um dois tres quatro cinco seis sete oito nove dez onze doze treze quatorze quinze dezesseis dezessete dezoito dezenove".split()
DEZ = "_ _ vinte trinta quarenta cinquenta sessenta setenta oitenta noventa".split()
CEN = "_ cento duzentos trezentos quatrocentos quinhentos seiscentos setecentos oitocentos novecentos".split()


def extenso(n: int) -> str:
    """Número por extenso (0 a 999 999), para comparar a transcrição do Whisper (que escreve algarismos) com o texto."""
    if n < 20:
        return UNI[n]
    if n < 100:
        return DEZ[n // 10] + ("" if n % 10 == 0 else " e " + UNI[n % 10])
    if n == 100:
        return "cem"
    if n < 1000:
        return CEN[n // 100] + ("" if n % 100 == 0 else " e " + extenso(n % 100))
    mil = "mil" if n // 1000 == 1 else extenso(n // 1000) + " mil"
    return mil + ("" if n % 1000 == 0 else " e " + extenso(n % 1000))


def norm(s: str) -> str:
    s = re.sub(r"(\d+),(\d+)", lambda m: f"{m.group(1)} virgula {m.group(2)}", s)
    s = s.replace("%", " por cento")
    s = re.sub(r"\d+", lambda m: extenso(int(m.group(0))) if int(m.group(0)) < 10**6 else m.group(0), s.replace(".", "") if re.search(r"\d\.\d{3}", s) else s)
    s = unicodedata.normalize("NFKD", s.lower())
    s = "".join(c for c in s if not unicodedata.combining(c))
    return " ".join(re.findall(r"[a-z0-9]+", s))


def main() -> None:
    ap = argparse.ArgumentParser()
    ap.add_argument("roteiro")
    ap.add_argument("saida")
    ap.add_argument("--referencia", default=str(HERE.parent / "audio" / "referencia_voz.wav"))
    ap.add_argument("--candidatos", type=int, default=3)
    args = ap.parse_args()

    rot = json.loads(Path(args.roteiro).read_text(encoding="utf-8"))
    out = Path(args.saida)
    out.mkdir(parents=True, exist_ok=True)
    qfile = out / "qualidade.json"
    qual = json.loads(qfile.read_text(encoding="utf-8")) if qfile.exists() else {}

    torch.set_num_threads(os.cpu_count() or 4)
    from chatterbox.mtl_tts import ChatterboxMultilingualTTS
    from faster_whisper import WhisperModel

    tts = ChatterboxMultilingualTTS.from_pretrained(device="cpu")
    asr = WhisperModel("medium", device="cpu", compute_type="int8")
    ex, cfg = rot["voz"]["exaggeration"], rot["voz"]["cfg_weight"]

    for cena in rot["cenas"]:
        for i, fala in enumerate(cena["falas"]):
            key = f"{cena['id']}_{i + 1}"
            wav = out / f"{key}.wav"
            texto = fala["texto"]
            falado = fonetica(texto, rot["pronuncia"])
            if wav.exists() and qual.get(key, {}).get("texto") == texto:
                continue
            best = None
            for seed in range(args.candidatos + 3):
                torch.manual_seed(1000 + seed)
                y = tts.generate(falado, language_id="pt", audio_prompt_path=args.referencia,
                                 exaggeration=ex, cfg_weight=cfg).squeeze(0).numpy()
                sr = tts.sr
                yt, idx = librosa.effects.trim(y, top_db=38, frame_length=1024, hop_length=256)
                a, b = max(0, idx[0] - int(0.04 * sr)), min(len(y), idx[1] + int(0.12 * sr))
                y = y[a:b]
                dur = len(y) / sr
                y16 = librosa.resample(y, orig_sr=sr, target_sr=16000)
                f0, _, _ = librosa.pyin(y16, fmin=55, fmax=300, sr=16000)
                f0 = f0[~np.isnan(f0)]
                f0m = float(np.median(f0)) if len(f0) else 0.0
                segs, _ = asr.transcribe(y16, language="pt", beam_size=5)
                hyp = " ".join(s.text for s in segs)
                sim = max(difflib.SequenceMatcher(None, norm(texto), norm(hyp)).ratio(),
                          difflib.SequenceMatcher(None, norm(falado), norm(hyp)).ratio())
                cps = len(norm(texto)) / max(dur, 0.1)
                score = sim - abs(f0m - TARGET_F0) / 80 - (0.3 if not 9.0 <= cps <= 17.5 else 0) - (0.06 if cps > 15.5 else 0)  # cadência contida
                print(f"{key} seed={seed} dur={dur:.2f}s f0={f0m:.0f} sim={sim:.3f} cps={cps:.1f} score={score:.3f}", flush=True)
                if best is None or score > best["score"]:
                    best = {"score": score, "y": y, "sr": sr, "dur": dur, "f0": f0m, "sim": sim, "cps": cps, "hyp": hyp}
                if seed + 1 >= args.candidatos and best["sim"] >= 0.9 and abs(best["f0"] - TARGET_F0) < 16:
                    break
            sf.write(wav, best["y"], best["sr"])
            qual[key] = {"texto": texto, "falado": falado, "duracao": round(best["dur"], 3), "f0": round(best["f0"], 1),
                         "similaridade": round(best["sim"], 3), "transcricao": best["hyp"].strip()}
            qfile.write_text(json.dumps(qual, ensure_ascii=False, indent=1), encoding="utf-8")


if __name__ == "__main__":
    main()
