"""Mixagem final: voz tratada + trilha com ducking automático + efeitos sonoros sincronizados, em −14 LUFS.

    python mixar.py <timeline.json> <pasta da voz> <trilha.wav> <saida_dir> [--sem-voz]

Gera em <saida_dir>:
  stem_voz.wav     narração posicionada (cadeia: passa-altas, EQ de calor/presença, de-esser, compressor, sala curta)
  stem_trilha.wav  trilha com ducking (−10 dB sob a voz, ataque 60 ms, liberação 450 ms)
  stem_sfx.wav     efeitos originais sintetizados (whooshes nas viradas, toques nos destaques, impactos)
  mix.wav          soma normalizada para −14 LUFS integrado e pico real ≤ −1 dBTP (loudnorm do ffmpeg, 2 passagens)

Com --sem-voz (versão para a equipe dublar): mix.wav leva só trilha + efeitos, com o mesmo ganho que o mix com a
narração-guia recebeu; o ducking segue os tempos das falas, então a voz gravada pela equipe entra no lugar certo.

O plano de cada fala (início e ajuste de andamento) vem de <pasta da voz>/plano_mixagem.json (montar_timeline.py).
Quando o andamento é < 1, a fala é comprimida no tempo com o Rubber Band preservando formantes (timbre da voz).
"""
from __future__ import annotations

import json
import re
import subprocess
import sys
import tempfile
from pathlib import Path

import numpy as np
import soundfile as sf
from scipy.signal import butter, fftconvolve, lfilter, resample_poly, sosfilt

SR = 48000
RNG = np.random.default_rng(42)


# ---------- filtros (RBJ audio EQ cookbook) ----------
def biquad(kind: str, f0: float, q: float = 0.707, gain_db: float = 0.0):
    a_ = 10 ** (gain_db / 40)
    w0 = 2 * np.pi * f0 / SR
    al = np.sin(w0) / (2 * q)
    cw = np.cos(w0)
    if kind == "peak":
        b = [1 + al * a_, -2 * cw, 1 - al * a_]
        a = [1 + al / a_, -2 * cw, 1 - al / a_]
    elif kind == "lowshelf":
        s = 2 * np.sqrt(a_) * al
        b = [a_ * ((a_ + 1) - (a_ - 1) * cw + s), 2 * a_ * ((a_ - 1) - (a_ + 1) * cw), a_ * ((a_ + 1) - (a_ - 1) * cw - s)]
        a = [(a_ + 1) + (a_ - 1) * cw + s, -2 * ((a_ - 1) + (a_ + 1) * cw), (a_ + 1) + (a_ - 1) * cw - s]
    elif kind == "highshelf":
        s = 2 * np.sqrt(a_) * al
        b = [a_ * ((a_ + 1) + (a_ - 1) * cw + s), -2 * a_ * ((a_ - 1) + (a_ + 1) * cw), a_ * ((a_ + 1) + (a_ - 1) * cw - s)]
        a = [(a_ + 1) - (a_ - 1) * cw + s, 2 * ((a_ - 1) - (a_ + 1) * cw), (a_ + 1) - (a_ - 1) * cw - s]
    else:
        raise ValueError(kind)
    return np.array(b) / a[0], np.array(a) / a[0]


def eq(x: np.ndarray, *bands) -> np.ndarray:
    for band in bands:
        b, a = biquad(*band)
        x = lfilter(b, a, x)
    return x


def hp(x: np.ndarray, fc: float, order: int = 4) -> np.ndarray:
    return sosfilt(butter(order, fc, btype="high", fs=SR, output="sos"), x)


def lp(x: np.ndarray, fc: float, order: int = 2) -> np.ndarray:
    return sosfilt(butter(order, fc, btype="low", fs=SR, output="sos"), x)


def bp(x: np.ndarray, lo: float, hi: float) -> np.ndarray:
    return sosfilt(butter(2, [lo, hi], btype="band", fs=SR, output="sos"), x)


def follower(x: np.ndarray, attack: float, release: float) -> np.ndarray:
    """Seguidor de envelope (ataque/liberação em segundos) sobre |x|; implementação vetorizada por blocos de 1 ms."""
    hop = SR // 1000
    n = len(x) // hop + 1
    pad = np.zeros(n * hop)
    pad[: len(x)] = np.abs(x)
    blocks = pad.reshape(n, hop).max(axis=1)
    ga = np.exp(-1 / (attack * 1000))
    gr = np.exp(-1 / (release * 1000))
    env = np.zeros(n)
    e = 0.0
    for i, v in enumerate(blocks):
        g = ga if v > e else gr
        e = g * e + (1 - g) * v
        env[i] = e
    return np.repeat(env, hop)[: len(x)]


def compress(x: np.ndarray, thr_db: float = -20, ratio: float = 3.0, attack: float = 0.008, release: float = 0.12, makeup_db: float = 0) -> np.ndarray:
    env = follower(x, attack, release) + 1e-9
    lvl = 20 * np.log10(env)
    over = np.maximum(0, lvl - thr_db)
    gain_db = -over * (1 - 1 / ratio) + makeup_db
    return x * 10 ** (gain_db / 20)


def deess(x: np.ndarray, f: float = 6500, thr_db: float = -30, max_cut_db: float = 6) -> np.ndarray:
    side = hp(x, f, 2)
    env = follower(side, 0.002, 0.06) + 1e-9
    over = np.clip(20 * np.log10(env) - thr_db, 0, max_cut_db)
    hi = side * (10 ** (-over / 20) - 1)
    return x + hi


def room_ir(seconds: float = 0.6) -> np.ndarray:
    n = int(SR * seconds)
    tt = np.arange(n) / SR
    ir = RNG.standard_normal(n) * np.exp(-tt * 9)
    ir = lp(ir, 5000)
    ir[: int(SR * 0.008)] = 0
    return ir / np.sqrt((ir ** 2).sum())


# ---------- voz ----------
def load_voice(path: Path, tempo: float) -> np.ndarray:
    if tempo < 0.999:
        with tempfile.TemporaryDirectory() as td:
            out = Path(td) / "s.wav"
            subprocess.run(["rubberband", "-q", "--formant", "-3", "-t", f"{tempo:.5f}", str(path), str(out)], check=True)
            x, sr = sf.read(out, dtype="float64")
    else:
        x, sr = sf.read(path, dtype="float64")
    if x.ndim > 1:
        x = x.mean(axis=1)
    if sr != SR:
        x = resample_poly(x, SR, sr)
    return x


def voice_chain(x: np.ndarray) -> np.ndarray:
    x = hp(x, 70)
    x = eq(x, ("lowshelf", 130, 0.7, 2.0), ("peak", 320, 1.0, -2.5), ("peak", 3400, 1.0, 2.0), ("highshelf", 9000, 0.7, 1.0))
    x = deess(x)
    x = compress(x, thr_db=-22, ratio=3.0)
    x = compress(x, thr_db=-10, ratio=8.0, attack=0.002, release=0.05)  # segura picos
    rms = np.sqrt(np.mean(x[np.abs(x) > 1e-3] ** 2))
    return x * (0.1 / max(rms, 1e-6))


# ---------- efeitos sonoros originais ----------
def whoosh(length: float = 0.9, up: bool = True) -> np.ndarray:
    n = int(length * SR)
    tt = np.arange(n) / SR
    noise = RNG.standard_normal(n)
    k = 24
    out = np.zeros(n)
    for j in range(k):
        a, b = j * n // k, (j + 1) * n // k
        fr = j / k if up else 1 - j / k
        fc = 250 * 18 ** fr
        out[a:b] = bp(noise[a:b], fc * 0.6, min(fc * 1.8, 20000))
    env = np.sin(np.pi * np.clip(tt / length, 0, 1)) ** 1.6
    return out * env * 0.5


def tick(freq: float = 2600, length: float = 0.08) -> np.ndarray:
    n = int(length * SR)
    tt = np.arange(n) / SR
    return (np.sin(2 * np.pi * freq * tt) * 0.6 + bp(RNG.standard_normal(n), 3000, 8000) * 0.4) * np.exp(-tt * 70) * 0.5


def thud(length: float = 0.6) -> np.ndarray:
    n = int(length * SR)
    tt = np.arange(n) / SR
    f = 55 + 90 * np.exp(-tt * 30)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 7) + bp(RNG.standard_normal(n), 800, 3000) * np.exp(-tt * 40) * 0.3) * 0.7


def shimmer(length: float = 1.6) -> np.ndarray:
    n = int(length * SR)
    tt = np.arange(n) / SR
    notes = [74, 77, 81, 86]  # ré menor agudo
    x = sum(np.sin(2 * np.pi * 440 * 2 ** ((m - 69) / 12) * tt + i) * np.exp(-tt * (2.5 + i)) for i, m in enumerate(notes))
    return x * np.minimum(1, tt / 0.01) * 0.12


def place(buf: np.ndarray, x: np.ndarray, at: float, gain: float = 1.0, pan: float = 0.5) -> None:
    s = int(at * SR)
    if s >= len(buf):
        return
    e = min(len(buf), s + len(x))
    if s < 0:
        x = x[-s:]
        s = 0
        e = min(len(buf), len(x))
    buf[s:e, 0] += x[: e - s] * gain * np.sqrt(1 - pan)
    buf[s:e, 1] += x[: e - s] * gain * np.sqrt(pan)


def sfx_events(tl: dict) -> list[tuple[float, str, float, float]]:
    """(tempo, tipo, ganho, pan) — viradas de cena, destaques de interface e momentos-chave."""
    cen = {c["id"]: c for c in tl["cenas"]}

    def F(cid: str, n: int, k: float = 0.0) -> float:
        f = cen[cid]["falas"][n - 1]
        return f["inicio"] + (f["fim"] - f["inicio"]) * k

    ev: list[tuple[float, str, float, float]] = []
    for c in tl["cenas"][1:]:
        ev.append((c["inicio"] - 0.45, "whoosh", 0.55, 0.5))
    ev += [
        (1.0, "shimmer", 0.8, 0.5),                       # disco do logo
        (F("c01", 1) + 0.7, "tick", 0.35, 0.3), (F("c01", 1) + 0.98, "tick", 0.35, 0.5), (F("c01", 1) + 1.26, "tick", 0.35, 0.7),  # cartões da equipe
        (F("c02", 3) - 0.1, "whoosh_down", 0.5, 0.5),     # fragmentos convergem
        (F("c05", 4), "thud", 0.55, 0.5),                 # carimbo "sem IA"
        (F("c05", 7) + 0.15, "tick_low", 0.4, 0.7),       # Gemini sem chave
        (F("c05", 7, 0.2), "tick", 0.35, 0.7),            # reserva assume
        (F("c05", 8, 0.62), "whoosh", 0.35, 0.8),         # envio para a aluna
        (F("c06", 2, 0.5), "tick", 0.3, 0.4),             # correção na hora
        (F("c07", 1, 0.55), "tick", 0.3, 0.6), (F("c07", 1, 0.55) + 0.16, "tick", 0.3, 0.65), (F("c07", 1, 0.55) + 0.32, "tick", 0.3, 0.7),
        (F("c07", 2) - 0.1, "whoosh", 0.3, 0.5),          # perfis
        (F("c09", 2), "tick", 0.3, 0.35), (F("c09", 2, 0.4), "tick", 0.3, 0.65),   # contadores
    ]
    return ev


def build_sfx(tl: dict, n: int) -> np.ndarray:
    buf = np.zeros((n, 2))
    gens = {"whoosh": lambda: whoosh(0.9, True), "whoosh_down": lambda: whoosh(1.1, False), "tick": lambda: tick(2600), "tick_low": lambda: tick(900, 0.14),
            "thud": thud, "shimmer": shimmer}
    for at, kind, gain, pan in sfx_events(tl):
        place(buf, gens[kind](), at, gain, pan)
    return buf


def loudnorm(src: Path, dst: Path) -> dict:
    first = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", str(src), "-af", "loudnorm=I=-14:TP=-1:LRA=11:print_format=json", "-f", "null", "-"],
                           capture_output=True, text=True)
    m = json.loads(re.search(r"\{[^{}]*\"input_i\"[^{}]*\}", first.stderr, re.S).group(0))
    af = (f"loudnorm=I=-14:TP=-1:LRA=11:measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}:"
          f"measured_thresh={m['input_thresh']}:offset={m['target_offset']}:linear=true:print_format=json")
    second = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-y", "-i", str(src), "-af", af, "-ar", str(SR), "-c:a", "pcm_s24le", str(dst)],
                            capture_output=True, text=True, check=True)
    return json.loads(re.search(r"\{[^{}]*\"output_i\"[^{}]*\}", second.stderr, re.S).group(0))


def main() -> None:
    tl = json.loads(Path(sys.argv[1]).read_text(encoding="utf-8"))
    voz = Path(sys.argv[2])
    music, msr = sf.read(sys.argv[3], dtype="float64")
    assert msr == SR
    out = Path(sys.argv[4])
    out.mkdir(parents=True, exist_ok=True)
    n = int(tl["duracao"] * SR)
    plano = json.loads((voz / "plano_mixagem.json").read_text(encoding="utf-8"))

    # voz
    vbus = np.zeros(n)
    for key, p in plano.items():
        wav = voz / f"{key}.wav"
        if not wav.exists():
            print(f"AVISO: {wav} ausente", file=sys.stderr)
            continue
        x = voice_chain(load_voice(wav, p["andamento"]))
        s = int(p["inicio"] * SR)
        e = min(n, s + len(x))
        vbus[s:e] += x[: e - s]
    wet = fftconvolve(vbus, room_ir())[:n]
    voice = np.stack([vbus + wet * 0.06, vbus + wet * 0.06], axis=1)

    # ducking da trilha guiado pela voz
    music = music[:n]
    if len(music) < n:
        music = np.pad(music, ((0, n - len(music)), (0, 0)))
    # ducking guiado pelos TEMPOS DAS FALAS na linha do tempo (vale para a narração-guia e para a dublagem da equipe)
    vad = np.zeros(n)
    for c in tl["cenas"]:
        for fl in c["falas"]:
            vad[int(max(0, fl["inicio"] - 0.05) * SR):int(min(tl["duracao"], fl["fim"] + 0.1) * SR)] = 1
    active = np.clip(follower(vad, 0.06, 0.45) * 1.15, 0, 1)
    duck_db = -10 * active
    music_d = music * (10 ** (duck_db / 20))[:, None] * 0.56  # leito ~5 dB abaixo da voz; ~15 dB sob a fala

    sfx = build_sfx(tl, n) * 0.5
    mix = voice + music_d + sfx
    peak = np.abs(mix).max()
    if peak > 0.98:
        mix *= 0.98 / peak

    sf.write(out / "stem_voz_guia.wav", voice.astype(np.float32), SR, subtype="PCM_24")
    sf.write(out / "stem_trilha.wav", music_d.astype(np.float32), SR, subtype="PCM_24")
    sf.write(out / "stem_sfx.wav", sfx.astype(np.float32), SR, subtype="PCM_24")
    raw = out / "mix_bruto.wav"
    sf.write(raw, mix.astype(np.float32), SR, subtype="FLOAT")
    stats = loudnorm(raw, out / "mix_com_guia.wav")
    raw.unlink()
    print(f"mix com narração-guia: {stats['output_i']} LUFS, pico {stats['output_tp']} dBTP")
    if SEM_VOZ:
        # versão para dublagem: trilha + efeitos com o MESMO ganho que o mix com voz recebeu, para a voz da equipe
        # entrar por cima no nível certo (−14 LUFS com a voz)
        gain = 10 ** ((float(stats["output_i"]) - float(stats["input_i"])) / 20)
        bed = (music_d + sfx) * gain
        peak = np.abs(bed).max()
        if peak > 0.89:
            bed *= 0.89 / peak
        sf.write(out / "mix.wav", bed.astype(np.float32), SR, subtype="PCM_24")
        for name in ("stem_trilha.wav", "stem_sfx.wav", "stem_voz_guia.wav"):
            x, _ = sf.read(out / name, dtype="float64")
            sf.write(out / name, (x * gain).astype(np.float32), SR, subtype="PCM_24")
        print(f"mix sem voz (para dublagem): {out / 'mix.wav'}  ganho {20 * np.log10(gain):+.1f} dB")
    else:
        (out / "mix_com_guia.wav").replace(out / "mix.wav")


SEM_VOZ = "--sem-voz" in sys.argv
if SEM_VOZ:
    sys.argv.remove("--sem-voz")


if __name__ == "__main__":
    main()
