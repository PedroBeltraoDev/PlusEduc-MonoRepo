# PlusEduc — Roteiro dos vídeos da entrega final

Planejado na Sprint 12 (28/11/2026) para a versão 1.0.0.

> **Versão preliminar produzida em 28/11:** os dois vídeos foram feitos como pitch animado e narrado (vozes neurais),
> gerados por código a partir de telas reais; veja [`videos/`](videos/README.md). Este roteiro, com as falas da equipe,
> serve para a apresentação ao vivo na banca e para uma eventual versão narrada pelos integrantes.

Dois vídeos obrigatórios:

| Vídeo | Formato | Duração | Estilo |
|---|---|---|---|
| Horizontal | 16:9, 1920×1080 | até 10 min (alvo 9:30) | gravação de tela do sistema + narração em off dos três integrantes; slides curtos para o problema e a arquitetura |
| Vertical | 9:16, 1080×1920 | 30 a 45 s | Reels dinâmico para o Instagram, cortes rápidos, texto na tela e música; marcação de @pryscillabgoncalves e @antenorparnaiba |

A demonstração segue o [roteiro de apresentação](DEMO_AND_PRESENTATION.md), já cronometrado no ensaio técnico da
Sprint 12 (9/9 blocos; os cliques somam menos de 2 minutos, o resto é fala).

## 1. Vídeo horizontal (16:9)

### 1.1 Divisão das falas

| Tempo | Bloco | Narração | Na tela |
|---|---|---|---|
| 0:00–1:00 | Problema e solução | Evandro | slides: o problema, a proposta; abertura animada do sistema |
| 1:00–1:45 | Arquitetura e tecnologias | Pedro | slide com o diagrama de camadas (React → FastAPI → MongoDB, Gemini, OpenCL) |
| 1:45–2:45 | Login e dashboard | Evandro | login da professora; dashboard com filtros e alunos em atenção |
| 2:45–3:45 | Turmas e cadastro | André | detalhe da turma, matérias por série, cadastro de aluno, liberar acesso ao portal |
| 3:45–5:15 | **IA**: recomendação e geração | Pedro | Gerar com IA → aluno → Aplicar recomendação → adaptação inclusiva → Gerar e enviar → prévia e PDF |
| 5:15–6:30 | Portal do aluno | André | aluno abre a atividade, responde, envia; correção automática |
| 6:30–7:30 | Correção, boletim e relatórios | Evandro | sino, correção da discursiva, Lançar notas no boletim, Notas e Frequência, exportação em Excel/PDF |
| 7:30–8:30 | ADMIN, segurança e histórico | André | turmas da escola, aprovação de professor, Histórico de operações, sessão e limite de tentativas |
| 8:30–9:15 | Processamento e API | Pedro | `/health` com OpenCL ativo, Swagger (`/docs`) |
| 9:15–9:45 | Encerramento | todos | slide da equipe, repositório e agradecimento |

Tempo de fala: Evandro ≈ 3:00, André ≈ 3:00, Pedro ≈ 3:00.

### 1.2 Texto da narração

**0:00 — Problema e solução (Evandro)**
"Numa escola, as notas e as faltas costumam ficar espalhadas em planilhas e cadernos. Elas registram o que aconteceu,
mas não ajudam o professor a agir: a dificuldade de um aluno aparece tarde, muitas vezes só na prova do bimestre.
O PlusEduc é uma plataforma de gestão pedagógica para o Ensino Fundamental e Médio que reúne turmas, alunos,
atividades, notas e frequência num só lugar e transforma esses registros em indicadores e em atividades de reforço
geradas com inteligência artificial."

**1:00 — Arquitetura e tecnologias (Pedro)**
"A interface é feita em React com TypeScript. Ela conversa com uma API REST em Python, com FastAPI, que concentra as
regras de negócio e a segurança: login com token de acesso curto e refresh token rotativo, perfis de professor,
administrador e aluno, e o escopo de cada professor nas suas turmas. Os dados ficam no MongoDB. Para a parte avançada,
usamos o Google Gemini na geração de atividades e OpenCL para calcular estatísticas de notas em paralelo na GPU."

**1:45 — Login e dashboard (Evandro)**
"Esta é uma professora da escola. Ao entrar, ela vê o dashboard das suas turmas: média geral, frequência, taxa de entrega das
atividades e os alunos em atenção, que são os que estão com média abaixo de seis ou frequência abaixo de setenta e cinco
por cento. Tudo é calculado das notas e presenças reais, e os filtros por turma, disciplina e período mudam os
gráficos na hora."

**2:45 — Turmas e cadastro (André)**
"Em Turmas, cada turma tem a sua série, as matérias da BNCC daquela série e um professor por matéria. A professora
cadastra um aluno com as lacunas de aprendizagem dele e libera o acesso ao portal, definindo a senha inicial. A partir
daí o aluno já consegue entrar."

**3:45 — IA: recomendação e geração (Pedro)**
"Agora o componente de inteligência artificial. Na tela Gerar com IA, a professora escolhe um aluno. O sistema analisa
as notas, a frequência e as lacunas desse aluno e mostra uma recomendação pedagógica explicável: qual matéria reforçar,
em que dificuldade e por quê, com as evidências usadas. Com um clique ela aplica a recomendação ao formulário, pode
marcar adaptações inclusivas, como dislexia, baixa visão ou TDAH, e manda gerar. O Gemini recebe a matéria, o tópico, a
série da turma, as dificuldades do aluno e as adaptações, e em poucos segundos devolve as questões com gabarito e
explicação. A professora revisa na prévia, baixa o PDF adaptado e envia ao aluno."

**5:15 — Portal do aluno (André)**
"Do lado do aluno, a atividade aparece no portal. Ele responde, e o rascunho fica salvo no aparelho caso feche a
página. Ao enviar, as questões objetivas são corrigidas na hora. O gabarito só aparece depois do envio."

**6:30 — Correção, boletim e relatórios (Evandro)**
"De volta à professora, o sino avisa que há respostas discursivas para corrigir. Ela corrige com um feedback e, com um
clique, lança as notas da atividade no boletim. Em Notas e Frequência ficam as médias e a frequência de cada aluno, e
em Relatórios ela exporta boletins e desempenho em Excel, PDF ou CSV, com os mesmos filtros da tela."

**7:30 — ADMIN, segurança e histórico (André)**
"O administrador vê a escola inteira. Ele aprova o cadastro de novos professores, distribui as turmas e acompanha o
Histórico de operações, que registra quem alterou o quê, quando, com o antes e o depois. A sessão expira sozinha, a
troca de senha encerra as outras sessões e tentativas repetidas de login são bloqueadas."

**8:30 — Processamento e API (Pedro)**
"Por baixo, as estatísticas de notas são calculadas em lote com OpenCL na placa de vídeo, com uma alternativa em Python
quando não há GPU. Toda a API está documentada no Swagger, com cem rotas, e coberta por cento e noventa e três testes
automatizados, além das regressões pela interface."

**9:15 — Encerramento (todos)**
Evandro: "O PlusEduc foi desenvolvido pelo Grupo 08 nas disciplinas de Fábrica de Software e Tópicos Avançados da
UNINASSAU." André: "O código está no GitHub, na versão 1.0.0." Pedro: "Obrigado!"

### 1.3 Gravação e edição

1. **Preparação:** banco preparado pelo checklist de [`DEMO_AND_PRESENTATION.md`](DEMO_AND_PRESENTATION.md#5-checklist),
   navegador em tela cheia a 1920×1080, zoom de 110%, notificações do Windows desligadas, nenhuma senha na tela.
2. **Tela:** OBS Studio, 1920×1080, 30 fps, um arquivo por bloco (fica fácil regravar um trecho).
3. **Narração:** cada integrante grava os seus blocos com fone com microfone, em lugar silencioso (Audacity ou o próprio
   OBS), lendo o texto acima.
4. **Edição:** CapCut ou DaVinci Resolve: junta telas e narração, zoom nos cliques importantes (IA e correção),
   legendas, slides de abertura, arquitetura e encerramento; música baixa só na abertura e no fim.
5. **Revisão:** os três assistem; conferir duração (máx. 10:00), áudio e se nada sensível aparece.

## 2. Vídeo vertical (9:16, Reels)

### 2.1 Roteiro (≈ 40 s)

| Tempo | Imagem | Texto na tela |
|---|---|---|
| 0–3 s | rosto de um integrante ou caderno cheio de notas | "Professor, você só descobre a dificuldade do aluno na prova?" |
| 3–8 s | planilha bagunçada → corte para a abertura animada do PlusEduc | "E se o sistema avisasse antes?" |
| 8–14 s | dashboard: card "Alunos em atenção" em destaque | "Indicadores reais da turma" |
| 14–24 s | Aplicar recomendação → Gerar com IA → questões aparecendo (acelerado) | "A IA cria a atividade de reforço em segundos ⚡" |
| 24–32 s | celular do aluno: responde e vê "Correta" | "O aluno responde e a correção é na hora" |
| 32–40 s | os três integrantes + logo | "PlusEduc · Grupo 08 · UNINASSAU" |

**Legenda do post:** "Conheça o PlusEduc: gestão pedagógica com IA que ajuda o professor a agir antes da prova. 📚🤖
Projeto do Grupo 08 em Fábrica de Software e Tópicos Avançados — UNINASSAU. @pryscillabgoncalves @antenorparnaiba
#PlusEduc #EducaçãoComIA #FábricaDeSoftware #UNINASSAU"

### 2.2 Gravação e edição

- Telas do sistema gravadas no modo celular (DevTools, 390×844) ou num celular de verdade, e as do computador
  recortadas em 9:16;
- CapCut, 1080×1920, cortes a cada 2–3 s, texto grande no centro (fora das bordas que o Instagram cobre), música da
  biblioteca do próprio CapCut/Instagram (sem direitos autorais);
- legenda automática revisada; marcação dos professores na legenda e no próprio vídeo.

## 3. Cronograma até a entrega (05/12)

| Data | Atividade | Responsáveis |
|---|---|---|
| 29/11 | preparar o banco da gravação (checklist) e ensaio falado com cronômetro | equipe |
| 30/11 | gravar as telas do vídeo horizontal e do vertical | Pedro |
| 01/12 | gravar as narrações | Pedro, André, Evandro |
| 01–02/12 | editar o vídeo horizontal | Pedro |
| 02–03/12 | editar o vídeo vertical | André, Evandro |
| 04/12 | revisão final dos dois vídeos e publicação do Reels | equipe |
| 05/12 | entrega final | Scrum Master |

A divisão de responsabilidades é uma proposta e pode ser ajustada pela equipe.
