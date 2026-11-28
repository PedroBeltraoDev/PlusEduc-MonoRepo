"""Renderiza um vídeo do roteiro: narração + trilha sintetizada + animação (motor.html) quadro a quadro em MP4.

    python renderizar.py <horizontal|vertical> <pasta das telas> <pasta da voz> <saída.mp4> [--previa 3.5,40,90]

Requer Chrome + Selenium, numpy e imageio-ffmpeg. A pasta da voz vem de narrar.py; a das telas, de capturar_telas.py.
Com --previa, salva só os quadros dos instantes pedidos (PNG) ao lado da saída, para conferir antes do render completo.
"""
import base64
import json
import shutil
import subprocess
import sys
import time
import wave
from pathlib import Path

import imageio_ffmpeg
import numpy as np
from selenium import webdriver
from selenium.webdriver.chrome.options import Options

HERE = Path(__file__).resolve().parent
video, telas, voz, saida = sys.argv[1], Path(sys.argv[2]), Path(sys.argv[3]), Path(sys.argv[4])
previa = [float(x) for x in sys.argv[sys.argv.index("--previa") + 1].split(",")] if "--previa" in sys.argv else None
# render em paralelo: --parte k/N gera só o trecho k (sem áudio); --juntar N concatena os trechos e acrescenta o áudio
parte = tuple(int(x) for x in sys.argv[sys.argv.index("--parte") + 1].split("/")) if "--parte" in sys.argv else None
juntar = int(sys.argv[sys.argv.index("--juntar") + 1]) if "--juntar" in sys.argv else None
YUV = ["-vf", "scale=in_range=full:out_range=tv,format=yuv420p", "-color_range", "tv"]
FFMPEG = imageio_ffmpeg.get_ffmpeg_exe()
SR, FPS = 48000, 30
roteiro = json.loads((HERE / "roteiro.json").read_text(encoding="utf-8"))
cfg = roteiro[video]
W, H = cfg["largura"], cfg["altura"]
VERT = H > W


def decode(mp3: Path) -> np.ndarray:
    raw = subprocess.run([FFMPEG, "-v", "error", "-i", str(mp3), "-f", "f32le", "-ac", "1", "-ar", str(SR), "-"],
                         capture_output=True, check=True).stdout
    return np.frombuffer(raw, dtype=np.float32).copy()


def _norm(s: str) -> str:
    import unicodedata
    s = unicodedata.normalize("NFD", s.lower())
    return "".join(ch for ch in s if ch.isalnum())


def pontuar(texto: str, palavras: list[dict]) -> list[dict]:
    """O serviço de voz devolve as palavras sem pontuação; recupera a grafia do roteiro (com vírgulas e pontos) para as legendas."""
    tokens, j, out = texto.split(), 0, []
    for w in palavras:
        alvo = _norm(w["p"])
        k = next((k for k in range(j, min(j + 4, len(tokens))) if _norm(tokens[k]).startswith(alvo) and alvo), None)
        if k is None:
            out.append(w)
            continue
        out.append(dict(w, p=tokens[k]))
        j = k + 1
    return out


# ---------------------------------------------------------------- linha do tempo
LEAD, TAIL = (0.25, 0.35) if VERT else (0.45, 0.6)
EXTRA = {"abertura": 1.6, "fim": 2.2, "fim_vertical": 1.8, "equipe": 1.0, "ciclo": 1.4, "numeros": 0.8, "gancho": 0.1}
cenas, t, vozes = [], 0.4, []
for c in cfg["cenas"]:
    audio = decode(voz / f"{c['id']}.mp3")
    meta = json.loads((voz / f"{c['id']}.json").read_text(encoding="utf-8"))
    dur = LEAD + len(audio) / SR + TAIL + EXTRA.get(c["tipo"], 0)
    c = dict(c, inicio=round(t, 3), dur=round(dur, 3), inicio_audio=round(t + LEAD, 3), palavras=pontuar(c["texto"], meta["palavras"]))
    print(f"  {c['id']} {c['tipo']:<12} início {t:6.1f}s  duração {dur:5.1f}s")
    cenas.append(c)
    vozes.append((t + LEAD, audio))
    t += dur
total = t + 0.3
print(f"{video}: {len(cenas)} cenas, {total:.1f} s")

# ---------------------------------------------------------------- áudio: narração + trilha
n = int(total * SR) + SR
voice = np.zeros(n, dtype=np.float32)
for start, a in vozes:
    i = int(start * SR)
    voice[i:i + len(a)] += a
voice *= 0.92 / max(1e-6, np.abs(voice).max())


def nota(midi):
    return 440.0 * 2 ** ((midi - 69) / 12)


def trilha(n: int) -> np.ndarray:
    """Trilha original e simples: pad em Lá menor-Fá-Dó-Sol com arpejo suave (gerada aqui, sem direitos de terceiros)."""
    tt = np.arange(n) / SR
    bpm = 96 if VERT else 84
    beat = 60 / bpm
    bar = 4 * beat
    acordes = [[57, 60, 64], [53, 57, 60], [48, 52, 55], [55, 59, 62]]  # Am F C G
    out = np.zeros(n, dtype=np.float32)
    nbar = int(np.ceil(n / SR / bar)) + 1
    for b in range(nbar):
        ac = acordes[(b // 2) % 4]
        s0, s1 = int(b * bar * SR), min(n, int((b + 1) * bar * SR))
        if s0 >= n:
            break
        seg = tt[s0:s1] - b * bar
        env = np.minimum(1, seg / 0.8) * np.minimum(1, (bar - seg) / 0.8)
        for m in ac:
            for det in (-0.12, 0.12):
                f = nota(m + det)
                out[s0:s1] += 0.05 * env * (np.sin(2 * np.pi * f * tt[s0:s1]) + 0.25 * np.sin(4 * np.pi * f * tt[s0:s1]))
        out[s0:s1] += 0.06 * env * np.sin(2 * np.pi * nota(ac[0] - 12) * tt[s0:s1])
        for k in range(8):  # arpejo em colcheias
            a0 = int((b * bar + k * beat / 2) * SR)
            if a0 >= n:
                break
            ln = min(int(beat * 2 * SR), n - a0)
            st = np.arange(ln) / SR
            f = nota([ac[0], ac[1], ac[2], ac[1]][k % 4] + 12)
            out[a0:a0 + ln] += 0.05 * np.exp(-st * 5) * np.sin(2 * np.pi * f * st)
    return out


music = trilha(n)
music *= 0.16 / max(1e-6, np.abs(music).max())
janela = int(0.25 * SR)  # média móvel por soma acumulada (np.convolve com essa janela levaria minutos)
acc = np.concatenate([[0.0], np.cumsum(np.abs(voice), dtype=np.float64)])
idx = np.arange(n)
lo, hi = np.clip(idx - janela // 2, 0, n), np.clip(idx + janela // 2, 0, n)
env = ((acc[hi] - acc[lo]) / np.maximum(1, hi - lo)).astype(np.float32)
duck = 1 - 0.55 * np.clip(env / 0.05, 0, 1)
fade = np.minimum(1, np.arange(n) / (1.5 * SR)) * np.minimum(1, (n - np.arange(n)) / (2.5 * SR))
mix = np.clip(voice + music * duck * fade, -1, 1)
saida.parent.mkdir(parents=True, exist_ok=True)
wav = saida.with_suffix(".wav")
with wave.open(str(wav), "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((mix * 32767).astype("<i2").tobytes())

if juntar:
    lista = saida.with_suffix(".partes.txt")
    partes = [saida.with_name(f"{saida.stem}_parte{k}.mp4").as_posix() for k in range(juntar)]
    lista.write_text("".join(f"file '{p}'" + chr(10) for p in partes), encoding="utf-8")
    subprocess.run([FFMPEG, "-y", "-v", "error", "-f", "concat", "-safe", "0", "-i", str(lista), "-i", str(wav), "-map", "0:v", "-map", "1:a",
                    "-c:v", "copy", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", str(saida)], check=True)
    print("vídeo:", saida, f"{total:.1f}s")
    sys.exit(0)

# ---------------------------------------------------------------- página de animação
work = saida.parent / (f"render_{video}" + (f"_{parte[0]}" if parte else ""))
if work.exists():
    shutil.rmtree(work)
shutil.copytree(telas, work / "telas")
shutil.copy(HERE / "motor.html", work / "motor.html")
(work / "dados.js").write_text("window.__VIDEO__ = " + json.dumps({"largura": W, "altura": H, "total": total, "cenas": cenas},
                                                                    ensure_ascii=False) + ";", encoding="utf-8")
o = Options()
o.add_argument("--headless=new")
o.add_argument(f"--window-size={W},{H}")
o.add_argument("--hide-scrollbars")
o.add_argument("--force-device-scale-factor=1")
o.add_argument("--allow-file-access-from-files")
d = webdriver.Chrome(options=o)
d.execute_cdp_cmd("Emulation.setDeviceMetricsOverride", {"width": W, "height": H, "deviceScaleFactor": 1, "mobile": False})
d.get((work / "motor.html").as_uri())
d.set_script_timeout(60)
d.execute_async_script("window.__ready.then(() => arguments[0](true))")
erros = [e for e in d.get_log("browser") if e["level"] == "SEVERE"] if hasattr(d, "get_log") else []
for e in erros:
    print("console:", e["message"])


def frame(t, fmt="jpeg"):
    d.execute_script("renderAt(arguments[0])", t)
    shot = d.execute_cdp_cmd("Page.captureScreenshot", {"format": fmt, "quality": 92, "clip": {"x": 0, "y": 0, "width": W, "height": H, "scale": 1}}
                             if fmt == "jpeg" else {"format": fmt, "clip": {"x": 0, "y": 0, "width": W, "height": H, "scale": 1}})
    return base64.b64decode(shot["data"])


try:
    if previa:
        for tt in previa:
            p = saida.parent / f"previa_{video}_{tt:06.1f}.png"
            p.write_bytes(frame(tt, "png"))
            print("prévia", p.name)
    else:
        nframes = int(total * FPS)
        f0, f1 = 0, nframes
        if parte:
            k, N = parte
            f0, f1 = nframes * k // N, nframes * (k + 1) // N
            destino = [str(saida.with_name(f"{saida.stem}_parte{k}.mp4"))]
            audio_args = []
        else:
            destino, audio_args = [str(saida)], ["-i", str(wav)]
        ff = subprocess.Popen([FFMPEG, "-y", "-v", "error", "-f", "image2pipe", "-framerate", str(FPS), "-c:v", "mjpeg", "-i", "-",
                               *audio_args, *YUV, "-c:v", "libx264", "-preset", "medium", "-crf", "19",
                               *(["-c:a", "aac", "-b:a", "192k", "-shortest"] if audio_args else []), "-movflags", "+faststart", *destino],
                              stdin=subprocess.PIPE)
        t0 = time.time()
        for f in range(f0, f1):
            ff.stdin.write(frame(f / FPS))
            if f % (FPS * 15) == 0:
                el = time.time() - t0
                print(f"quadro {f}/{nframes} ({f / FPS:.0f}s de vídeo, {el:.0f}s gastos)", flush=True)
        ff.stdin.close()
        ff.wait()
        print("vídeo:", saida, f"{total:.1f}s", f"render em {time.time() - t0:.0f}s")
finally:
    d.quit()
