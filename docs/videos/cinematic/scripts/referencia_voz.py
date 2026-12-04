"""Cria a referência de timbre da narração: uma voz SINTÉTICA e original, sem clonar nenhuma pessoa.

    python referencia_voz.py <saida.wav>

Kokoro-82M (Apache-2.0), voz pt-BR "pm_alex", lê um texto neutro mais devagar (0,86x); a gravação é então
transposta -3,5 semitons (sox) para um registro grave (F0 mediana ~110 Hz). O Chatterbox usa este áudio
apenas como condicionamento de timbre e ritmo.
"""
import subprocess
import sys
import tempfile

import numpy as np
import soundfile as sf
from kokoro import KPipeline

TEXTO = ("Existem decisões que mudam tudo. Uma escola inteira, centenas de alunos, milhares de notas. "
         "E uma pergunta simples: quem precisa de ajuda, agora? A resposta estava nos dados. Faltava alguém para enxergá-la.")

pipe = KPipeline(lang_code="p", repo_id="hexgrad/Kokoro-82M")
audio = np.concatenate([a for _, _, a in pipe(TEXTO, voice="pm_alex", speed=0.86)])
with tempfile.NamedTemporaryFile(suffix=".wav") as tmp:
    sf.write(tmp.name, audio, 24000)
    subprocess.run(["sox", tmp.name, sys.argv[1], "pitch", "-350"], check=True)
print("referência:", sys.argv[1])
