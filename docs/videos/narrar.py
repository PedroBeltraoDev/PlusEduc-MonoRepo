"""Gera a narração de cada cena do roteiro com vozes neurais pt-BR (edge-tts) e o tempo de cada palavra (legendas).

    python narrar.py <horizontal|vertical> <pasta de saída>

Para cada cena: <id>.mp3 e <id>.json (lista de palavras com início e fim em segundos).
Só o texto da narração é enviado ao serviço de voz.
"""
import asyncio
import json
import sys
from pathlib import Path

import edge_tts

HERE = Path(__file__).resolve().parent
roteiro = json.loads((HERE / "roteiro.json").read_text(encoding="utf-8"))
video, out = sys.argv[1], Path(sys.argv[2])
out.mkdir(parents=True, exist_ok=True)
cfg = roteiro[video]


async def narrar(cena):
    mp3, meta = out / f"{cena['id']}.mp3", out / f"{cena['id']}.json"
    if mp3.exists() and meta.exists() and json.loads(meta.read_text(encoding="utf-8")).get("texto") == cena["texto"]:
        return
    com = edge_tts.Communicate(cena["texto"], roteiro["vozes"][cena["voz"]], rate=cfg.get("velocidade", "+0%"),
                               boundary="WordBoundary")
    palavras, audio = [], bytearray()
    async for parte in com.stream():
        if parte["type"] == "audio":
            audio.extend(parte["data"])
        elif parte["type"] == "WordBoundary":
            ini = parte["offset"] / 1e7
            palavras.append({"p": parte["text"], "i": round(ini, 3), "f": round(ini + parte["duration"] / 1e7, 3)})
    mp3.write_bytes(bytes(audio))
    meta.write_text(json.dumps({"texto": cena["texto"], "palavras": palavras}, ensure_ascii=False), encoding="utf-8")
    print(cena["id"], len(palavras), "palavras")


async def main():
    for cena in cfg["cenas"]:
        await narrar(cena)


asyncio.run(main())
