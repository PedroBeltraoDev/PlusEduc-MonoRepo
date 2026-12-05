# Publicação no YouTube

## Título

PlusEduc — gestão pedagógica com IA explicável e OpenCL | Grupo 08 · UNINASSAU

(opções mais curtas: "PlusEduc: do dado à atividade personalizada" · "PlusEduc — apresentação do produto (Grupo 08, UNINASSAU)")

## Descrição

O PlusEduc reúne a gestão pedagógica num só lugar: turmas, notas, frequência, atividades e relatórios, com um portal
para o aluno no computador e no celular.

Neste vídeo mostramos o sistema funcionando de verdade (telas reais, com dados fictícios de demonstração):

• Painel da professora com indicadores calculados a partir dos lançamentos e alunos em atenção
  (média abaixo de 6,0 ou frequência abaixo de 75%).
• Recomendação pedagógica por uma regra explicável: 3 × gravidade da lacuna + máx(0; 7 − média) − 1,5 se a lacuna já foi superada.
  Isso é cálculo, não inteligência artificial.
• Geração de atividades com o Google Gemini a partir do pedido montado pelo backend (série, tópico, dificuldades
  e adaptações inclusivas), com validação da resposta. Sem chave ou sem conexão, um gerador de reserva assume e a
  tela avisa. Nesta gravação as questões vieram do gerador de reserva.
• Portal do aluno: correção automática das questões objetivas e comentário da professora nas discursivas.
• Relatórios em PDF, Excel e CSV, perfis de acesso, aprovação de professores e histórico com antes e depois.
• OpenCL: um kernel de redução segmentada calcula média e frequência por aluno em paralelo. Medição da Sprint 08
  (GPU Radeon RX 580): 1,21× mais rápido com 1 milhão de registros e mais lento abaixo de 100 mil, por isso o
  kernel só entra a partir de 50 mil registros. A meta de 4× (RNF07) não foi atingida.
• 100 rotas documentadas (OpenAPI) e 194 testes automatizados (pytest).
• Próximos passos, ainda não implementados: predição de risco (RF19), agrupamento por perfil (RF21) e grupos de
  reforço otimizados (RF22).

Tecnologias: React + TypeScript, Python + FastAPI, MongoDB, Google Gemini, OpenCL, Electron e PlusEduc Ultra Motion.

Capítulos
0:00 Abertura e equipe
0:15 O problema e a solução
0:35 Arquitetura e tecnologias
1:00 Gestão pedagógica
1:30 Inteligência artificial
2:15 Portal do aluno
2:40 Relatórios, administração e segurança
3:00 OpenCL: processamento paralelo
3:30 Resultados e próximos passos
3:50 Encerramento

Equipe (Grupo 08 · Ciência da Computação · UNINASSAU)
Pedro Antônio Silva Pedroso Beltrão · André Marcílio da Silva Ferreira · Evandro Albuquerque do Rêgo Lima
Disciplinas: Fábrica de Software e Tópicos Avançados

Créditos de produção
Narração: voz sintética original em português (Chatterbox Multilingual, licença MIT), sem clonagem de voz real.
Trilha e efeitos: compostos e sintetizados para este vídeo (originais).
Fontes: Inter e JetBrains Mono (SIL Open Font License). Vídeo montado com Remotion.
Todos os nomes de alunos e professores exibidos são fictícios.

## Tags

PlusEduc, gestão escolar, gestão pedagógica, educação, inteligência artificial, Gemini, OpenCL, FastAPI, React,
TypeScript, MongoDB, Electron, UNINASSAU, Ciência da Computação, Fábrica de Software

## Arquivos

* Vídeo: `PlusEduc_Cinematic_Presentation_1080p.mp4` (e `_4K.mp4`, se disponível)
* Legendas: `PlusEduc_Cinematic_Presentation.pt-BR.srt` (enviar como legenda "Português (Brasil)"; sincronizadas com a narração)
* Versão sem narração, para dublagem: `PlusEduc_Cinematic_Presentation_1080p_sem_narracao.mp4`
* Miniatura: `PlusEduc_Thumbnail.jpg` (1280×720)
* Idioma do vídeo: Português (Brasil) · Categoria sugerida: Educação ou Ciência e tecnologia
