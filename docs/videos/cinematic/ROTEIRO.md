# PlusEduc — Cinematic Product Presentation — roteiro completo

Duração: 240 s · 1920×1080 · 60 fps · narração em português do Brasil (486 palavras).

**Roteiro de dublagem.** O vídeo final sai sem narração: a equipe grava a voz por cima. Cada fala tem início e fim
no vídeo (gerados por scripts/montar_timeline.py a partir de uma narração-guia); os destaques, a câmera e os textos
da tela acompanham esses tempos, então vale começar cada fala no instante indicado e não passar do fim da cena.
O arquivo `guia_narracao.wav` (opcional) toca a narração-guia nos tempos certos para ensaiar.

## 01 · Abertura e equipe (0:00.0 – 0:15.0)

**Visual:** Feixe de luz e revelação da marca (logo original animado, impacto da trilha em 0:03,4). A marca sobe e entram Grupo 08 · Ciência da Computação · UNINASSAU, os cartões da equipe e as disciplinas.

| Início | Fim | Narração |
|---|---|---|
| 0:04.0 | 0:08.2 | Grupo oito. Ciência da Computação, UNINASSAU. |
| 0:08.8 | 0:14.1 | Nas disciplinas de Fábrica de Software e Tópicos Avançados, apresentamos o PlusEduc. |

## 02 · Problema e solução (0:15.0 – 0:35.0)

**Visual:** Trajetórias coloridas de alunos; fragmentos em paralaxe 3D (planilha com #REF!, caderno de faltas, bilhetes, mensagem de responsável, boletim impresso, arquivos _v2_REVISADA). Na virada, convergem e surge o painel real.

| Início | Fim | Narração |
|---|---|---|
| 0:15.5 | 0:18.0 | Cada aluno aprende de uma forma diferente. |
| 0:18.5 | 0:25.8 | Mas identificar dificuldades, acompanhar resultados e transformar informações em decisões nem sempre é simples. |
| 0:26.3 | 0:33.0 | Foi para mudar isso que desenvolvemos o PlusEduc: a gestão pedagógica, num só lugar. |

## 03 · Arquitetura e tecnologias (0:35.0 – 1:00.0)

**Visual:** Diagrama em perspectiva com pacotes animados: Usuários → Interface (React + TypeScript) → API REST (FastAPI) → MongoDB; Gemini (opcional, tracejado) e OpenCL; Electron envolvendo interface e API; selo Ultra Motion.

| Início | Fim | Narração |
|---|---|---|
| 0:35.6 | 0:47.1 | Por dentro, a interface em React e TypeScript conversa com uma API REST em Python, feita com FastAPI, que concentra as regras de negócio e a segurança. |
| 0:47.5 | 0:49.2 | Os dados ficam no MongoDB. |
| 0:49.6 | 0:54.8 | O Google Gemini gera atividades, e o OpenCL calcula estatísticas em paralelo. |
| 0:55.2 | 0:59.6 | O Electron leva tudo ao desktop, e o Ultra Motion dá fluidez à interface. |

## 04 · Gestão pedagógica (1:00.0 – 1:30.0)

**Visual:** Navegador real em perspectiva com câmera: KPIs, cartão e lista de alunos em atenção, filtros, Turmas (Nova turma / Adicionar aluno), matérias e professores da turma, Notas e Frequência. Coluna de anotações à esquerda.

**Fonte do que é exibido:** dados fictícios criados pela API (scripts/dados_demo.py) em banco isolado

| Início | Fim | Narração |
|---|---|---|
| 1:00.6 | 1:03.7 | Este é o painel da professora Helena. |
| 1:04.1 | 1:08.7 | Média, frequência e entregas, calculadas a partir dos lançamentos reais. |
| 1:09.0 | 1:17.7 | Em destaque, os alunos em atenção: média abaixo de seis pontos, ou frequência abaixo de setenta e cinco por cento. |
| 1:18.1 | 1:21.3 | Filtros por turma, disciplina e período. |
| 1:21.7 | 1:29.7 | Em Turmas, alunos e professores são cadastrados, cada série recebe as suas matérias, e notas e frequência ficam lado a lado. |

## 05 · Inteligência artificial (1:30.0 – 2:15.0)

**Visual:** Pipeline Dados → Análise → Dificuldades → Recomendação (cálculo) → Atividade (IA). Ficha da Laura, pontuação 3×3 + 2,2 = 11,2 (≥ 7: prioridade alta), selo 'Regra determinística · sem IA', recomendação real na tela, formulário aplicado com dislexia, pedido REAL do GeminiService.build_prompt, validação, gerador de reserva e o aviso real da tela; revisão e envio.

**Fonte do que é exibido:** PedagogicalRecommendationService (fórmula), GeminiService.build_prompt (pedido), DemoAIService (reserva)

| Início | Fim | Narração |
|---|---|---|
| 1:30.6 | 1:32.8 | Agora, o coração do PlusEduc. |
| 1:33.3 | 1:40.2 | Primeiro, o sistema analisa notas, frequência e lacunas da aluna Laura. |
| 1:40.5 | 1:46.9 | Uma regra explicável calcula a prioridade e recomenda reforçar frações equivalentes, mostrando o porquê. |
| 1:47.3 | 1:50.4 | Isso é cálculo, não inteligência artificial. |
| 1:50.9 | 1:55.5 | Um clique preenche o formulário, e a professora marca a adaptação para dislexia. |
| 1:56.0 | 2:04.2 | Aí entra a IA: o backend monta o pedido ao Google Gemini, com série, tópico, dificuldades e adaptações, e valida a resposta. |
| 2:04.5 | 2:10.9 | Sem chave ou sem conexão, um gerador de reserva assume, como nesta gravação, e a tela avisa. |
| 2:11.2 | 2:14.3 | A professora revisa e envia direto para a aluna. |

## 06 · Portal do aluno (2:15.0 – 2:40.0)

**Visual:** Computador e celular lado a lado: atividade no portal, envio, correção imediata (questão 3 incorreta com a resposta certa), discursiva aguardando, comentário da professora, 'Lançar notas no boletim', notas e desempenho no celular.

| Início | Fim | Narração |
|---|---|---|
| 2:15.6 | 2:22.1 | Do outro lado, Laura recebe a atividade no portal, no computador ou no celular. |
| 2:22.4 | 2:26.4 | Ela responde e, ao enviar, as questões objetivas são corrigidas na hora. |
| 2:26.8 | 2:33.3 | As discursivas seguem para a professora, que corrige com um comentário e lança a nota no boletim. |
| 2:33.7 | 2:36.7 | Laura acompanha suas notas e o seu desempenho. |

## 07 · Relatórios, administração e segurança (2:40.0 – 3:00.0)

**Visual:** Relatórios com exportação (PDF, XLSX e CSV saltando do botão), perfis Professor / Aluno / Administrador, aprovação de professores pendentes e histórico com antes 4,5 → depois 6,0.

| Início | Fim | Narração |
|---|---|---|
| 2:40.6 | 2:47.8 | Boletins e relatórios saem em PDF, em Excel ou em CSV, com os mesmos filtros da tela. |
| 2:48.2 | 2:50.4 | Cada perfil vê apenas o que deve. |
| 2:50.7 | 2:58.0 | O administrador aprova novos professores, e o histórico registra cada operação: quem, quando, o antes e o depois. |

## 08 · OpenCL, processamento e otimização (3:00.0 – 3:30.0)

**Visual:** Definição do OpenCL com grade de núcleos; registros por aluno em formato CSR, itens de trabalho, soma em árvore; trecho real do grade_stats.cl; decisão ≥ 50.000 registros; gráfico do benchmark da Sprint 08 em escala log.

**Fonte do que é exibido:** PlusEduc-BE-Python/app/compute/grade_stats.cl; docs/sprint-08/resultados/benchmark_opencl.txt; docs/MANUAL_TECNICO.md

| Início | Fim | Narração |
|---|---|---|
| 3:00.6 | 3:07.9 | OpenCL é um padrão aberto para executar o mesmo cálculo em paralelo, na GPU ou em CPUs compatíveis. |
| 3:08.3 | 3:17.8 | No PlusEduc, um kernel processa milhares de notas de uma vez: cada grupo de trabalho calcula a média e a frequência de um aluno. |
| 3:18.2 | 3:23.8 | Abaixo de cinquenta mil registros, ou sem dispositivo, o mesmo cálculo segue em Python. |
| 3:24.2 | 3:29.1 | O ganho medido foi de um vírgula dois vezes, com um milhão de registros. |

## 09 · Resultados e diferenciais (3:30.0 – 3:50.0)

**Visual:** Cinco entregas funcionando; contadores 100 rotas e 194 testes (111 unitários aprovados nesta máquina, 83 de integração dependem do banco real da equipe); benefícios esperados; próximos passos RF19, RF21, RF22 (não implementados).

**Fonte do que é exibido:** OpenAPI do backend (100 rotas); pytest --collect-only (194 testes)

| Início | Fim | Narração |
|---|---|---|
| 3:30.6 | 3:38.9 | O resultado: gestão centralizada, professor e aluno conectados, atividades personalizadas, correção automática e rastreabilidade. |
| 3:39.3 | 3:44.0 | Cem rotas documentadas e cento e noventa e quatro testes automatizados. |
| 3:44.4 | 3:49.7 | Predição de risco e grupos de reforço otimizados são os próximos passos. |

## 10 · Encerramento (3:50.0 – 4:00.0)

**Visual:** Mosaico 3D das telas reais; cadeia dados → conhecimento → decisões → novas oportunidades de aprendizagem; cartão final PlusEduc · 'Tecnologia que transforma a aprendizagem.'; fade para preto em 4:00.

| Início | Fim | Narração |
|---|---|---|
| 3:50.4 | 3:58.4 | Transformando dados em conhecimento, conhecimento em decisões, e decisões em novas oportunidades de aprendizagem. |

## Pronúncia aplicada na síntese

| Termo | Como foi lido |
|---|---|
| PlusEduc | Plus Éduc |
| UNINASSAU | Uninassáu |
| TypeScript | Taipiscript |
| React | Riéct |
| FastAPI | Fést a pê i |
| API REST | a pê i rést |
| MongoDB | Mongo dê bê |
| Google Gemini | Gúgol Jêmini |
| OpenCL | Ópen cê éle |
| Electron | Eléctron |
| Ultra Motion | Ultra Môuchon |
| GPU | gê pê u |
| CPUs | cê pê us |
| PDF | pê dê éfe |
| CSV | cê ésse vê |
| Excel | Éksel |
| backend | béquend |
| kernel | kérnel |
| desktop | désktop |
| IA | i á |
