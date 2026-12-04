"""Trilha sonora ORIGINAL do vídeo, sintetizada do zero (numpy/scipy) — sem samples nem material de terceiros.

    python trilha.py <timeline.json> <saida.wav>

96 BPM: um compasso de 4 tempos dura 2,5 s, então toda virada de cena (múltiplos de 5 s no roteiro) cai numa barra.
Progressão em ré menor Dm – B♭ – F – C (i–VI–III–VII), com pad de serras desafinadas, baixo pulsado, arpejo
"plucked", pulso grave discreto e impactos nos momentos-chave (revelação da marca, início da cena de IA, cartão final).
A intensidade de cada camada segue o arco do vídeo; a voz é que manda (ducking aplicado depois, em mixar.py).
Saída: WAV 48 kHz estéreo, 24 bits.
"""
from __future__ import annotations

import json
import sys

import numpy as np
import soundfile as sf
from scipy.signal import butter, fftconvolve, sosfilt

SR = 48000
DUR = 240.0
BPM = 96
BEAT = 60 / BPM          # 0,625 s
BAR = 4 * BEAT           # 2,5 s
N = int(SR * DUR)
RNG = np.random.default_rng(8)

# acordes (notas MIDI): Dm, Bb, F, C — vozes em posição fechada perto de ré 3/4
CHORDS = [
    [50, 53, 57, 62],   # Dm  (D3 F3 A3 D4)
    [46, 50, 53, 58],   # Bb  (Bb2 D3 F3 Bb3)
    [48, 53, 57, 60],   # F/C (C3 F3 A3 C4)
    [48, 52, 55, 60],   # C   (C3 E3 G3 C4)
]
ROOTS = [38, 34, 41, 36]  # D2 Bb1 F2 C2


def hz(m: float) -> float:
    return 440.0 * 2 ** ((m - 69) / 12)


def t_axis(n: int) -> np.ndarray:
    return np.arange(n) / SR


def lowpass(x: np.ndarray, fc: float, order: int = 2) -> np.ndarray:
    return sosfilt(butter(order, fc, btype="low", fs=SR, output="sos"), x)


def highpass(x: np.ndarray, fc: float, order: int = 2) -> np.ndarray:
    return sosfilt(butter(order, fc, btype="high", fs=SR, output="sos"), x)


def bandpass(x: np.ndarray, lo: float, hi: float) -> np.ndarray:
    return sosfilt(butter(2, [lo, hi], btype="band", fs=SR, output="sos"), x)


def saw(f: float, n: int, phase: float = 0.0) -> np.ndarray:
    ph = (f * t_axis(n) + phase) % 1.0
    return 2 * ph - 1


def env_curve(points: list[tuple[float, float]]) -> np.ndarray:
    """Curva de automação (tempo s, valor) interpolada com suavização cosseno."""
    tt = t_axis(N)
    xs = np.array([p[0] for p in points])
    ys = np.array([p[1] for p in points])
    out = np.interp(tt, xs, ys)
    k = int(SR * 0.25)
    w = np.hanning(k)
    w /= w.sum()
    return np.convolve(out, w, mode="same")


def chord_at(time: float) -> int:
    return int(time // BAR) % 4


def reverb_ir(seconds: float = 3.2, damp: float = 3.0) -> np.ndarray:
    n = int(SR * seconds)
    tt = t_axis(n)
    ir = RNG.standard_normal((n, 2)) * np.exp(-damp * tt)[:, None]
    ir[:, 0] = lowpass(ir[:, 0], 6000)
    ir[:, 1] = lowpass(ir[:, 1], 6000)
    ir[: int(SR * 0.012)] = 0
    return ir / np.abs(ir).sum(axis=0).max() * 18


def pad_layer() -> np.ndarray:
    out = np.zeros((N, 2))
    nb = int(np.ceil(DUR / BAR))
    for b in range(nb):
        s = int(b * BAR * SR)
        L = min(int((BAR + 1.2) * SR), N - s)  # sobreposição para a troca de acorde soar ligada
        if L <= 0:
            continue
        tt = t_axis(L)
        env = np.minimum(1, tt / 0.9) * np.minimum(1, np.maximum(0, (BAR + 1.2 - tt)) / 1.2)
        seg = np.zeros((L, 2))
        for m in CHORDS[b % 4]:
            for det, ch in ((-0.09, 0), (0.07, 1), (0.0, 0), (0.02, 1)):
                seg[:, ch] += saw(hz(m + det), L, RNG.random())
        seg[:, 0] = lowpass(seg[:, 0], 900)
        seg[:, 1] = lowpass(seg[:, 1], 900)
        out[s:s + L] += seg * env[:, None] * 0.05
    return out


def bass_layer() -> np.ndarray:
    out = np.zeros(N)
    eighth = BEAT / 2
    n_ev = int(DUR / eighth)
    for i in range(n_ev):
        time = i * eighth
        root = ROOTS[chord_at(time)]
        s = int(time * SR)
        L = min(int(eighth * 0.95 * SR), N - s)
        tt = t_axis(L)
        f = hz(root)
        tone = np.sin(2 * np.pi * f * tt) + 0.35 * lowpass(saw(f, L), 400)
        env = np.exp(-tt * 7) * (0.7 if i % 2 else 1.0)
        out[s:s + L] += tone * env * 0.22
    return lowpass(out, 500)


def arp_layer() -> tuple[np.ndarray, np.ndarray]:
    """Arpejo em semicolcheias (padrão de 8 passos) — retorna versão lenta (colcheias) e rápida separadamente."""
    slow = np.zeros((N, 2))
    fast = np.zeros((N, 2))
    six = BEAT / 4
    pattern = [0, 2, 1, 3, 2, 1, 3, 2]
    for i in range(int(DUR / six)):
        time = i * six
        ch = CHORDS[chord_at(time)]
        note = ch[pattern[i % 8]] + 12 + (12 if (i // 8) % 4 == 3 and i % 8 in (3, 6) else 0)
        s = int(time * SR)
        L = min(int(0.42 * SR), N - s)
        tt = t_axis(L)
        f = hz(note)
        tone = np.sin(2 * np.pi * f * tt) * 0.7 + np.sin(2 * np.pi * 2 * f * tt) * 0.18 + np.sin(2 * np.pi * 3.01 * f * tt) * 0.06
        env = np.exp(-tt * 11) * np.minimum(1, tt / 0.003)
        pan = 0.5 + 0.35 * np.sin(i * 0.9)
        v = tone * env * 0.09
        tgt = slow if i % 2 == 0 else fast
        tgt[s:s + L, 0] += v * (1 - pan)
        tgt[s:s + L, 1] += v * pan
    return slow, fast


def pulse_layer() -> np.ndarray:
    """Pulso grave suave nos tempos (não é uma bateria: só um 'coração' por baixo)."""
    out = np.zeros(N)
    for i in range(int(DUR / BEAT)):
        s = int(i * BEAT * SR)
        L = min(int(0.4 * SR), N - s)
        tt = t_axis(L)
        f = 46 + 50 * np.exp(-tt * 28)
        ph = 2 * np.pi * np.cumsum(f) / SR
        out[s:s + L] += np.sin(ph) * np.exp(-tt * 9) * (1.0 if i % 4 == 0 else 0.6)
    return out * 0.28


def tick_layer() -> np.ndarray:
    """Tique de relógio para a cena do problema (o tempo passando)."""
    out = np.zeros(N)
    for i in range(int(DUR / BEAT)):
        s = int(i * BEAT * SR)
        L = int(0.03 * SR)
        if s + L >= N:
            break
        out[s:s + L] += bandpass(RNG.standard_normal(L), 2500, 6000) * np.exp(-t_axis(L) * 180) * (0.5 if i % 2 else 0.8)
    return out * 0.35


def riser(end: float, length: float, gain: float = 0.35) -> np.ndarray:
    out = np.zeros((N, 2))
    s = int((end - length) * SR)
    L = int(length * SR)
    tt = t_axis(L)
    noise = RNG.standard_normal((L, 2))
    # varredura de filtro subindo
    k = 48
    seg = np.zeros((L, 2))
    for j in range(k):
        a, b = j * L // k, (j + 1) * L // k
        fc = 300 * (20 ** (j / k))
        for c in range(2):
            seg[a:b, c] = bandpass(noise[a:b, c], fc * 0.7, min(fc * 1.6, 20000))
    env = (tt / length) ** 2.2
    tone = np.sin(2 * np.pi * np.cumsum(220 * 2 ** (2 * tt / length)) / SR)[:, None] * 0.25
    out[s:s + L] = (seg * 0.8 + tone) * env[:, None] * gain
    return out


def impact(at: float, gain: float = 1.0) -> np.ndarray:
    out = np.zeros((N, 2))
    s = int(at * SR)
    L = min(int(4.5 * SR), N - s)
    tt = t_axis(L)
    f = 34 + 70 * np.exp(-tt * 9)
    boom = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 1.6)
    crack = highpass(RNG.standard_normal(L), 1800) * np.exp(-tt * 22) * 0.35
    shimmer = sum(np.sin(2 * np.pi * hz(m + 24) * tt) for m in CHORDS[0]) * np.exp(-tt * 0.9) * 0.05
    mono = boom * 0.9 + crack + shimmer
    out[s:s + L, 0] = mono
    out[s:s + L, 1] = mono
    return out * gain


def main() -> None:
    tl = json.loads(open(sys.argv[1], encoding="utf-8").read())
    cen = {c["id"]: c for c in tl["cenas"]}
    c2 = cen["c02"]
    sol = c2["falas"][-1]["inicio"]  # virada problema → solução
    end_card = min(cen["c10"]["falas"][0]["inicio"] + 0.86 * (cen["c10"]["falas"][0]["fim"] - cen["c10"]["falas"][0]["inicio"]), 236.7)

    pad = pad_layer()
    bass = bass_layer()
    arp_slow, arp_fast = arp_layer()
    pulse = pulse_layer()
    tick = tick_layer()

    # automação de cada camada ao longo do arco do vídeo (0..1)
    g_pad = env_curve([(0, 0), (1.5, 0.5), (3.4, 1), (15, 0.9), (16, 0.75), (sol, 0.8), (sol + 1, 1), (230, 1), (238, 1.1), (240, 0)])
    g_bass = env_curve([(0, 0), (3.4, 0), (4.5, 0.6), (15, 0.5), (16, 0.25), (sol - 0.5, 0.25), (sol + 0.5, 0.8), (35, 0.8), (88, 0.8),
                        (90, 1), (134, 1), (136, 0.7), (180, 0.8), (210, 1), (229, 1), (231, 0.6), (end_card, 0.6), (end_card + 1, 0), (240, 0)])
    g_arp1 = env_curve([(0, 0), (3.4, 0), (5, 0.6), (15, 0.5), (16, 0), (sol, 0), (sol + 0.5, 0.8), (230, 0.8), (232, 0.5), (end_card, 0.3), (238, 0)])
    g_arp2 = env_curve([(0, 0), (35, 0), (37, 0.5), (60, 0.5), (62, 0.4), (88, 0.4), (90, 0.9), (134, 0.9), (136, 0.4), (180, 0.4), (182, 1), (209, 1),
                        (211, 0.7), (229, 0.7), (231, 0), (240, 0)])
    g_pulse = env_curve([(0, 0), (60, 0), (62, 0.45), (88, 0.45), (90, 0.9), (134, 0.9), (136, 0.5), (160, 0.5), (162, 0.6), (180, 0.6), (182, 0.9),
                         (210, 0.9), (212, 1), (229, 1), (230.5, 0), (240, 0)])
    g_tick = env_curve([(0, 0), (15, 0), (16, 0.8), (sol - 0.4, 0.8), (sol, 0), (240, 0)])

    mono = bass * g_bass + pulse * g_pulse + tick * g_tick
    mix = pad * g_pad[:, None] + arp_slow * g_arp1[:, None] + arp_fast * g_arp2[:, None] + mono[:, None] * 0.8
    # impactos e subidas
    # (impactos ~12 dB acima do leito: presença sem engolir a voz)
    mix += riser(3.4, 3.0, 0.16) + impact(3.4, 0.3)
    mix += riser(sol, 1.6, 0.1) + impact(sol, 0.14)
    mix += riser(90.0, 2.5, 0.12) + impact(90.0, 0.2)
    mix += riser(180.0, 2.0, 0.09) + impact(180.0, 0.13)
    mix += riser(end_card, 2.2, 0.12) + impact(end_card, 0.3)

    # reverberação (send) e acabamento
    wet = np.stack([fftconvolve(mix[:, c], reverb_ir()[:, c])[:N] for c in range(2)], axis=1)
    out = mix * 0.85 + wet * 0.35
    out[:, 0] = highpass(out[:, 0], 28)
    out[:, 1] = highpass(out[:, 1], 28)
    fade = np.ones(N)
    fade[-int(1.4 * SR):] = np.linspace(1, 0, int(1.4 * SR)) ** 2
    out *= fade[:, None]
    # nível de referência: mediana do RMS em janelas de 5 s = −20 dBFS; picos domados com saturação suave
    win = 5 * SR
    rms = [np.sqrt(np.mean(out[i:i + win] ** 2)) for i in range(0, N - win, win)]
    out *= 0.1 / np.median([r for r in rms if r > 1e-5])
    out = np.tanh(out / 0.85) * 0.85
    sf.write(sys.argv[2], out.astype(np.float32), SR, subtype="PCM_24")
    print(f"trilha: {sys.argv[2]} ({DUR:.0f} s, {BPM} BPM, impacto final em {end_card:.2f} s)")


if __name__ == "__main__":
    main()
