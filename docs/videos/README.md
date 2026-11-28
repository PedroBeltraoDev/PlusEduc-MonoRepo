# Vídeos da entrega final — pitch animado e narrado

Os dois vídeos obrigatórios são gerados por código, a partir de telas reais do sistema em execução:

| Vídeo | Formato | Duração | Conteúdo |
|---|---|---|---|
| `pitch_horizontal.mp4` | 16:9, 1920×1080, 30 fps | 4:47 | problema → solução → ciclo de uso → sistema funcionando (dashboard, turmas, recomendação e geração com o Gemini, portal do aluno, boletim, relatórios, ADMIN) → por dentro da IA e OpenCL → arquitetura e tecnologias → qualidade → equipe |
| `reels_vertical.mp4` | 9:16, 1080×1920, 30 fps | 0:34 | gancho → painel → IA criando o reforço → correção na hora → evolução → marcação de @pryscillabgoncalves e @antenorparnaiba |

Estilo: pitch com animação (cartões, ciclo, diagramas e zoom nas telas com destaques), narração com vozes neurais
pt-BR (Antonio e Francisca, via edge-tts), legendas sincronizadas com a fala e trilha de fundo original, sintetizada
pelo próprio script (sem músicas de terceiros). Os arquivos de vídeo não ficam no repositório.

## Arquivos

| Arquivo | Papel |
|---|---|
| `roteiro.json` | texto da narração, voz e cena de cada trecho, com os movimentos de câmera e os destaques sobre as telas |
| `capturar_telas.py` | percorre o sistema (Selenium) e captura as telas: a professora gera uma atividade com o Gemini, a aluna responde, a nota vai ao boletim; computador 1920×1080 e celular 390×844 |
| `narrar.py` | gera a voz de cada cena e o tempo de cada palavra (para as legendas); só o texto da narração é enviado ao serviço de voz |
| `motor.html` | motor de animação: desenha cada quadro a partir do tempo (`renderAt(t)`), o que deixa o render determinístico |
| `renderizar.py` | monta a linha do tempo pela duração real da voz, mistura narração e trilha, captura os quadros no Chrome e gera o MP4 com o ffmpeg |

## Como gerar

Requisitos: Chrome, Python com `selenium`, `numpy`, `imageio-ffmpeg` e `edge-tts`; API e interface em execução sobre o
banco de avaliação (`docs/sprint-12/scripts/preparar_banco.py`), com a senha de teste nas contas usadas.

```powershell
$env:PLUSEDUC_EVAL_PASSWORD = "<senha de teste>"
$env:PLUSEDUC_VIDEO_DIR = "<pasta>\telas"
python docs\videos\capturar_telas.py
python docs\videos\narrar.py horizontal <pasta>\voz_h
python docs\videos\narrar.py vertical <pasta>\voz_v
python docs\videos\renderizar.py horizontal <pasta>\telas <pasta>\voz_h <pasta>\pitch_horizontal.mp4
python docs\videos\renderizar.py vertical <pasta>\telas <pasta>\voz_v <pasta>\reels_vertical.mp4
```

Para conferir antes do render completo: `--previa 10,45,120` salva só os quadros desses instantes.
Mudou o texto de uma cena? Rode `narrar.py` de novo (só as cenas alteradas são regeneradas) e depois `renderizar.py`.
