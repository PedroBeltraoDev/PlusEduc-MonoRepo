# PlusEduc — Cinematic Product Presentation

Vídeo de apresentação do PlusEduc: 4 minutos, 1920×1080 a 60 fps, H.264, trilha e efeitos originais. A versão final
sai **sem narração**: a equipe dubla por cima seguindo o `ROTEIRO.md` (início e fim de cada fala) e as legendas-guia. Montado por código (Remotion) sobre **telas reais** do sistema, capturadas com o
frontend e o backend do próprio repositório rodando contra um **banco isolado com dados fictícios**.

| Pasta / arquivo | Conteúdo |
|---|---|
| `roteiro.json` | texto da narração por cena (janelas fixas que somam 240 s), pausas e mapa de pronúncia |
| `ROTEIRO.md` | roteiro de dublagem: texto e tempo de cada fala, o visual de cada cena e a fonte dos dados exibidos |
| `YOUTUBE.md` | título, descrição com capítulos, tags e créditos para publicar |
| `scripts/` | produção: dados de demonstração, capturas, narração, linha do tempo, trilha, mixagem, documentação |
| `remotion/` | projeto editável do vídeo (cenas em React/TypeScript, telas capturadas, fontes, linha do tempo) |
| `audio/referencia_voz.wav` | referência da voz sintética usada para condicionar a narração |

## Como o vídeo é produzido

1. **Ambiente isolado.** MongoDB em contêiner (`mongo:7`), backend com `MONGODB_DATABASE=pluseduc_video_demo` e
   frontend em modo de desenvolvimento. Nenhum dado real é usado e o código do PlusEduc não é alterado.
2. **Dados de demonstração** — `scripts/dados_demo.py` cria tudo **pela API real** (catálogo de matérias,
   5 professores, 7 turmas, 63 alunos com nomes inventados, 1.260 notas, atividades, envios, correções, uma nota
   revisada para o histórico e dois cadastros de professor pendentes). A senha de demonstração vem da variável
   `PLUSEDUC_VIDEO_PASSWORD` e nunca é gravada em arquivo.
3. **Capturas** — `scripts/capturar.cjs` (Playwright) percorre o fluxo real: login, painel, turmas, notas, geração de
   atividade com a recomendação aplicada, envio, resposta da aluna, correção, lançamento no boletim, relatórios,
   administração, histórico, Swagger e celular (390×844). Desktop em 2× (3840 px) para os zooms ficarem nítidos;
   `caixas.json` guarda a posição dos elementos destacados.
4. **Pedido ao Gemini** — `scripts/pedido_gemini.py` gera o texto do pedido com o próprio `GeminiService.build_prompt`
   para a aluna da demonstração; é esse texto que aparece na cena de IA. Sem chave configurada, a geração usou o
   gerador de reserva (`DemoAIService`), e o vídeo diz isso.
5. **Narração-guia** (só para cronometrar; não vai no vídeo) — `scripts/narrar.py` sintetiza cada fala com o Chatterbox Multilingual (Resemble AI, MIT), em
   português, condicionado por uma voz **sintética** grave criada em `scripts/referencia_voz.py` (Kokoro-82M, Apache-2.0,
   lida mais devagar e transposta −3,5 semitons). Nenhuma voz real foi clonada. Cada fala gera candidatas e fica a
   melhor por inteligibilidade (transcrição com Whisper), tom médio (~112 Hz) e ritmo.
6. **Linha do tempo e legendas** — `scripts/montar_timeline.py` posiciona as falas pelas durações reais dentro da
   janela de cada cena e gera `remotion/src/data/timeline.json` e o SRT, quebrando as legendas nos tempos das palavras.
7. **Trilha e efeitos** — `scripts/trilha.py` compõe e sintetiza a trilha (96 BPM: cada virada de cena cai numa barra;
   ré menor, pad, baixo, arpejo, impactos) e `scripts/mixar.py` sintetiza os efeitos, trata a voz (EQ, de-esser,
   compressão), abaixa a trilha nos tempos das falas e normaliza para −14 LUFS / −1 dBTP. Com `--sem-voz`, o áudio do
   vídeo leva só trilha + efeitos, no mesmo ganho, para a voz dublada entrar por cima no nível certo. Tudo original.
8. **Vídeo** — `remotion/`: as cenas leem a linha do tempo, então destaques, câmera e textos acompanham a narração.

## Reproduzir

```bash
# narração, linha do tempo, trilha e mixagem (Python com chatterbox-tts, faster-whisper, librosa, scipy, soundfile)
python scripts/narrar.py roteiro.json VOZ/ --candidatos 3
python scripts/montar_timeline.py roteiro.json VOZ/ remotion/src/data/timeline.json legendas.srt
python scripts/trilha.py remotion/src/data/timeline.json trilha.wav
python scripts/mixar.py remotion/src/data/timeline.json VOZ/ trilha.wav MIX/ --sem-voz
python scripts/documentar.py roteiro.json remotion/src/data/timeline.json ROTEIRO.md

# vídeo
cd remotion && npm ci
npx remotion studio                                   # edição/preview
npx remotion render PlusEducCinematicClean out/video.mp4 --muted   # sem legendas gravadas
ffmpeg -i out/video.mp4 -i ../MIX/mix.wav -map 0:v -map 1:a -c:v copy -c:a aac -b:a 320k -ar 48000 -shortest \
       PlusEduc_Cinematic_Presentation_1080p.mp4
npx remotion still Thumbnail out/thumbnail.jpg --frame=299 --scale=0.6667
```

`PlusEducCinematic` é a mesma composição com as legendas gravadas na imagem. Para a dublagem, monte a voz da equipe
sobre `mix.wav` (ou sobre `stem_trilha.wav` + `stem_sfx.wav`) e substitua a faixa de áudio do MP4.

## Compromissos de conteúdo

* Recomendação pedagógica apresentada como **cálculo** (regra determinística), separada da **IA generativa**.
* As questões mostradas vieram do gerador de reserva, e o vídeo diz isso. Nenhuma função inexistente é atribuída à IA.
* Números do OpenCL **somente** do benchmark medido (Sprint 08): 1,21× com 1 milhão de registros; meta de 4× não
  atingida. CUDA não é usado.
* 100 rotas (OpenAPI) e 194 testes (pytest) contados no repositório; nesta máquina os 111 testes unitários passaram e os
  83 de integração dependem do banco real da equipe.
* RF19, RF21 e RF22 aparecem como próximos passos, não como funcionalidades prontas.
* Nenhuma senha, token, chave ou dado pessoal real aparece no vídeo nem nos arquivos.

## Licenças de terceiros

Fontes Inter / Inter Display e JetBrains Mono: SIL Open Font License 1.1. Remotion: licença da Remotion (uso
gratuito para indivíduos e equipes pequenas). Modelos de voz: Chatterbox (MIT) e Kokoro-82M (Apache-2.0).
