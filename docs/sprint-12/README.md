# Sprint 12 — Versão final do sistema (28/11/2026)

**Versão:** PlusEduc **1.0.0** (code freeze, tag `v1.0.0`) · Grupo 08 · executada em 28/11/2026

A Sprint 12 fechou o desenvolvimento: revisão geral dos fluxos, correção dos defeitos encontrados, congelamento do
código na versão 1.0.0, ensaio técnico completo da apresentação e planejamento dos dois vídeos.

Toda a verificação rodou contra bancos descartáveis, cópias do `escola_db` (`pluseduc_sprint12_final` para o sistema em
execução e `pluseduc_teste_s12` para o `pytest`). O `escola_db` só foi lido.

## 1. Versão final do sistema

O PlusEduc 1.0.0 é uma plataforma web de gestão pedagógica para escolas de educação básica, com três perfis
(professor, administrador e aluno). Todos os módulos abaixo estão integrados à mesma API e ao mesmo banco e foram
exercitados nesta sprint com o sistema em execução (seções 2 e 5).

| Módulo | O que faz | Verificado em |
|---|---|---|
| Autenticação e sessão | login por perfil, cadastro de aluno e de professor (com aprovação do ADMIN), recuperação e troca de senha, sessão com refresh token rotativo, limite de tentativas | regressão AUT, APR, SES, SEN, SEG; ensaio blocos 1 e 8 |
| Turmas, alunos e professores | turmas por série (BNCC), matérias por série com professor por matéria, matrícula, liberação de acesso ao portal, escopo do professor por turma | regressão TUR, ALU, PRO, MAT; ensaio bloco 3 |
| Atividades | criação manual, **geração com IA (Google Gemini)** a partir da recomendação pedagógica do aluno, adaptações inclusivas (dislexia, baixa visão, TDAH), PDF | regressão ATI; ensaio bloco 4 |
| Portal do aluno | atividades da turma, resposta com rascunho, correção automática das objetivas, notas, desempenho | regressão POR, SUB; ensaio bloco 5 |
| Correção e boletim | correção das discursivas com feedback, lançamento das notas da atividade no boletim, notificações | regressão SUB; ensaio bloco 6 |
| Notas e frequência | lançamentos de nota e presença, médias e frequência por turma e por aluno | regressão NOT; ensaio bloco 7 |
| Dashboard e relatórios | indicadores reais com filtros, alunos em atenção, relatórios exportáveis em CSV, Excel e PDF | regressão REL; ensaio blocos 2 e 7 |
| Histórico de operações | quem, quando, o quê, antes e depois de cada alteração | regressão HIS; ensaio bloco 8 |
| Processamento avançado | estatísticas de notas em lote com **OpenCL** na GPU (AMD Radeon "Ellesmere"), com alternativa em Python/NumPy | `/health` no ensaio bloco 9 |
| API documentada | 100 rotas, Swagger (`/docs`), ReDoc e `docs/API.md` | ensaio bloco 9 |

**Componente de IA e otimização** (integrado com Tópicos Avançados):

1. **Recomendação pedagógica explicável** (`GET /api/students/{id}/pedagogical-recommendation`): escolhe matéria,
   tópico, dificuldade e quantidade de questões a partir das notas, da frequência e das lacunas de aprendizagem do
   aluno, e mostra a justificativa e as evidências.
2. **Geração de atividades com o Google Gemini**: o professor aplica a recomendação e gera a atividade; o Gemini recebe
   matéria, tópico, **série da turma**, dificuldade, formato, lacunas do aluno e adaptações inclusivas. No ensaio, o
   Gemini respondeu em 3,5 s com 4 questões adequadas ao 7º ano. Sem chave ou sem rede, um gerador de reserva entra e
   a tela avisa (isso é uma contingência, não a forma normal de uso).
3. **Processamento paralelo com OpenCL**: média, desvio e distribuição das notas calculados em lote na GPU.

**Banco de dados:** MongoDB local, 10 coleções, índices criados pela API ao iniciar. O banco da Sprint 12 foi
preparado pelo mesmo procedimento da apresentação (`scripts/preparar_banco.py`): cópia, migração de segurança
(aplicada duas vezes para mostrar que é idempotente) e reparo. Verificação de consistência: **22 verificações, 0 erros**
(antes do reparo havia 2 erros de órfãos). Resta 1 aviso de dados (seção 3.3).

## 2. Evidências da versão final

### 2.1 Testes automatizados

| Conjunto | Resultado | Arquivo |
|---|---|---|
| `pytest` (backend) | **193 aprovados** (192 + 1 teste novo do prompt da IA) | `resultados/testes_backend.txt` |
| Regressão da API com o sistema em execução | **111/111** | `resultados/regressao_api.txt` |
| Navegação pela interface (Selenium) | **91/91** | `resultados/regressao_navegacao.txt` |
| Validação pela interface (Selenium) | **15/15** | `resultados/regressao_validacao_ui.txt` |
| Frontend | `type-check` sem erros; `build` de produção ok | `resultados/frontend_typecheck_build.txt` |
| Ensaio técnico da apresentação | **9/9 blocos** (seção 5) | `resultados/ensaio_apresentacao.json` |
| Consistência do banco | 22 verificações, 0 erros | `resultados/banco_depois.txt` |

### 2.2 Telas da versão 1.0.0 em funcionamento

Capturadas pelo ensaio técnico (`scripts/ensaio_apresentacao.py`), na ordem da apresentação, com a IA real.

| | |
|---|---|
| ![Login](evidencias/e01_login.png) **Login** | ![Dashboard](evidencias/e02_dashboard.png) **Dashboard da professora** |
| ![Turma](evidencias/e03_turma.png) **Detalhe da turma** | ![Recomendação](evidencias/e04_recomendacao.png) **Recomendação pedagógica aplicada** |
| ![Atividade gerada](evidencias/e05_atividade_gerada.png) **Atividade gerada pelo Gemini** | ![Portal](evidencias/e06_portal_atividades.png) **Portal do aluno** |
| ![Resultado](evidencias/e07_resultado_aluno.png) **Correção automática** | ![Atividade](evidencias/e08_atividade_professor.png) **Atividade vista pela professora** |
| ![Boletim](evidencias/e09_notas_lancadas.png) **Notas lançadas no boletim** | ![Notas](evidencias/e10_notas.png) **Notas e Frequência** |
| ![Relatórios](evidencias/e11_relatorios.png) **Relatórios e exportação** | ![ADMIN](evidencias/e12_admin_turmas.png) **ADMIN: escola inteira** |
| ![Histórico](evidencias/e13_historico.png) **Histórico de operações** | ![Configurações](evidencias/e14_admin_configuracoes.png) **Configurações do ADMIN** |
| ![Swagger](evidencias/e15_swagger.png) **Swagger da API** | ![Health](evidencias/e16_health.png) **/health: banco ok, OpenCL ativo, versão 1.0.0** |

## 3. Correção de bugs

### 3.1 Defeitos encontrados e corrigidos nesta sprint

| ID | Defeito | Gravidade | Como foi encontrado | Correção | Verificação |
|---|---|---|---|---|---|
| S12-01 | **Nenhum professor de demonstração conseguia gerar atividade com IA pela tela.** O botão "Gerar e enviar" ficava desabilitado, sem aviso, quando o professor não tinha tópicos cadastrados no catálogo, embora o tópico seja texto livre. Os tópicos são por professor, e no banco de demonstração só existe um registro de teste ("Exemplo") de outro professor. | **alta** (fluxo central da apresentação) | ensaio técnico, bloco 4 | o botão só fica desabilitado enquanto turmas e catálogo carregam; turma, matéria e tópico continuam validados ao clicar (`GerarAtividade.tsx`) | ensaio bloco 4: atividade gerada pelo Gemini e enviada ao aluno |
| S12-02 | **IA gerava conteúdo de outra série:** para um aluno do 7º ano, o Gemini criou questões de função quadrática, trigonometria e matrizes (Ensino Médio). O prompt não informava a série da turma. | **alta** (qualidade do componente de IA) | ensaio técnico, captura da atividade gerada | o prompt passa a levar a série da turma (`grade_level`) e a regra de seguir a BNCC sem conteúdos de séries posteriores (`gemini_service.py`, `activity_service.py`) | ensaio repetido: questões de frações, porcentagem, expressões e plano cartesiano; teste novo `test_generation_prompt_carries_the_classroom_grade_and_forbids_latex` |
| S12-03 | **Fórmulas em LaTeX cru na atividade** (`(2 + \sqrt{3}) / 4`), ilegíveis para o aluno e no PDF. | média | mesma captura | o prompt exige fórmulas em texto simples (x², √3, 3/4), sem LaTeX | ensaio repetido: `2x² - 5x + 3`; mesmo teste |
| S12-04 | Teste `test_valid_teacher_login_has_exact_base_contract` dependia do `.env` da máquina (esperava token de 8 h; o padrão é 30 min desde a atualização de segurança). Falhava em uma instalação limpa. | média (confiabilidade da suíte) | `pytest` na instalação limpa da Sprint 12 | os testes unitários ignoram o `.env` (`_env_file=None`) e fixam 30 min (`tests/conftest.py`, `tests/test_auth.py`) | `pytest`: 193 aprovados |
| S12-05 | `docs/API.md` e `openapi.json` sem o campo `hasPortalAccess` (criado na Sprint 11) e com a versão antiga | baixa | regeneração da documentação | `scripts/export_api_docs.py` | arquivos regenerados |
| S12-06 | Roteiros de regressão instáveis: SEG-02/03 escolhiam ao acaso uma turma alheia que podia estar vazia; VAL-UI-10 lia o aviso do caso anterior; AUT-17 precisava rodar a partir da pasta do backend | baixa (só os roteiros; o sistema estava certo) | regressões da Sprint 12 | turma alheia com aluno; espera o aviso anterior sumir; instrução de execução documentada (seção 7) | 111/111 e 15/15 |
| S12-07 | **Justificativa da recomendação com códigos internos:** a tela da IA mostrava "priorizada com nível high" e "dificuldade facil". Encontrado ao capturar as telas dos vídeos, depois do congelamento. | média (texto visível no componente de IA) | revisão das telas dos vídeos | rótulos em português: prioridade alta/média/baixa, dificuldade fácil/média/difícil (`pedagogical_recommendation_service.py`) | teste novo `test_rationale_uses_portuguese_labels_instead_of_internal_codes`; `pytest`: 194 aprovados. Entra na versão **1.0.1** (seção 4) |

### 3.2 Defeitos das sprints anteriores

Os defeitos registrados nas Sprints 08 a 11 estão corrigidos e cobertos pelas regressões acima, que reexecutam os
casos daquelas sprints (por exemplo S11-01, aluno cadastrado pela escola sem acesso ao portal; S11-02, data de
nascimento um dia antes; S11-03, PDF de baixa visão sem fonte ampliada). Nenhum caso das regressões anteriores falhou
na versão 1.0.0.

### 3.3 Limitações registradas (não comprometem as funcionalidades essenciais)

| Limitação | Justificativa | Tratamento |
|---|---|---|
| Predição de risco, agrupamento por perfil e grupos de reforço otimizados (RF19, RF21, RF22) não implementados | exigem histórico de notas por vários bimestres que o banco de demonstração não tem; o componente de IA entregue é a recomendação explicável + geração com o Gemini + OpenCL | trabalho futuro no Manual Técnico (seção 10.4) |
| Banco de demonstração: um professor com 12 turmas, acima do limite de 5 (aviso DOM-04) | dado anterior à regra; a API já impede novas atribuições acima do limite | a coordenação redistribui as turmas pela tela de Turmas (ADMIN) |
| Matéria de teste "Exemplo" no catálogo do `escola_db` | resíduo de um teste antigo | desativar em **Matérias** (ADMIN) na preparação (seção 6) |
| Speedup de 4× do OpenCL (RNF07) não atingido | o volume de notas da escola é pequeno; abaixo de 50.000 lançamentos o Python é mais rápido | registrado desde a Sprint 08 |
| Integração contínua e testes automatizados de frontend | fora do tempo da disciplina | testes rodam manualmente; roteiros Selenium cobrem a interface |
| Instalador do aplicativo de desktop sem verificação | não entra na apresentação | a apresentação usa a versão web |

## 4. Code freeze — versão congelada

| Item | Valor |
|---|---|
| Versão | **1.0.0** (`APP_VERSION`, `/health`, OpenAPI, `package.json`) |
| Tag | **`v1.0.0`**, no commit de integração da Sprint 12 na `main` |
| Release no GitHub | **PlusEduc 1.0.0** (<https://github.com/PedroBeltraoDev/PlusEduc-MonoRepo/releases/tag/v1.0.0>) |
| Repositório | <https://github.com/PedroBeltraoDev/PlusEduc-MonoRepo> — branch `main` |
| Branch da sprint | `claude/sprint-12-final-version-803abb`, integrada por pull request |

Regras a partir do congelamento:

1. nenhuma funcionalidade nova entra na `main`;
2. só entram correções críticas (algo que impeça a demonstração ou corrompa dados) e ajustes de documentação, cada um
   por pull request, com o `pytest` e as regressões rodados antes;
3. qualquer correção depois da tag gera uma versão `1.0.x` com nova tag; a `v1.0.0` não é movida.

Mudanças da Sprint 12 no código da aplicação: só as correções S12-01 a S12-03 e o número da versão. Depois do
congelamento entrou uma única correção (S12-07, texto da recomendação), seguindo a regra 3: versão **1.0.1**, com tag
própria, sem mover a `v1.0.0`. O restante são
testes, roteiros e documentação.

## 5. Ensaio completo da apresentação

### 5.1 Ensaio técnico (executado em 28/11/2026)

O roteiro `scripts/ensaio_apresentacao.py` repete a demonstração do vídeo, na mesma ordem do
[roteiro de apresentação](../DEMO_AND_PRESENTATION.md), com o sistema em execução, e cronometra cada bloco.

**Preparação do ambiente verificada:** MongoDB como serviço do Windows; banco preparado (cópia, migração, reparo,
contas de teste e ADMIN); API em `:8093` com `/health` = banco ok, OpenCL ativo e versão 1.0.0; interface em `:5193`;
chave do Gemini lida do `.env`.

| Bloco | Tempo no roteiro | Cliques (automatizado) | Resultado |
|---|---:|---:|---|
| 1. Abertura e login | 0:45 | 12,5 s | ok |
| 2. Dashboard com filtros e alunos em atenção | 1:15 | 5,4 s | ok |
| 3. Turmas, matérias por série e cadastro | 1:15 | 7,4 s | ok |
| 4. Geração com IA a partir da recomendação | 1:30 | 16,5 s | ok — Gemini em 3,5 s, 4 questões |
| 5. Aluno responde no portal | 1:30 | 18,0 s | ok — correção automática |
| 6. Professora acompanha e lança no boletim | 1:00 | 11,1 s | ok — nota no boletim |
| 7. Notas e Frequência e Relatórios | 1:00 | 9,6 s | ok |
| 8. ADMIN: escola inteira e histórico | 1:00 | 16,0 s | ok |
| 9. API documentada e saúde do sistema | 0:45 | 8,0 s | ok |
| **Total** | **10:00** | **1:49** | **9/9** |

Os cliques levam menos de 2 minutos; o restante dos 10 minutos é a fala. Isso deixa folga para a explicação e para
um eventual atraso da IA (o Gemini respondeu entre 1,9 s e 3,5 s nos testes do dia).

**Problemas técnicos identificados no ensaio:** S12-01, S12-02 e S12-03 (seção 3.1), todos corrigidos e
verificados repetindo o ensaio. Riscos para o dia da apresentação e o que fazer:

| Risco | Prevenção |
|---|---|
| Sem internet, o Gemini não responde | o gerador de reserva entra e a tela avisa; ter uma atividade já gerada para mostrar |
| 5 logins errados bloqueiam o e-mail por 15 min | testar as senhas antes; se acontecer, reiniciar a API |
| Conta de professora com poucos dados deixa o dashboard vazio | usar `demo.matematica@professor.local` (2 turmas, 10 alunos) ou a professora preparada com mais dados |
| Matéria "Exemplo" aparece nas listas | desativar antes (seção 6) |

### 5.2 Sequência, distribuição das falas e ensaio falado

A sequência da apresentação e a divisão das falas estão no [roteiro dos vídeos](../ROTEIRO_VIDEOS.md#11-divisão-das-falas),
com o texto completo de cada bloco. A mesma sequência serve para a banca.

| Tempo | Bloco | Quem fala |
|---|---|---|
| 0:00–1:00 | Problema e solução | Evandro |
| 1:00–1:45 | Arquitetura e tecnologias | Pedro |
| 1:45–2:45 | Login e dashboard | Evandro |
| 2:45–3:45 | Turmas e cadastro | André |
| 3:45–5:15 | IA: recomendação e geração com o Gemini | Pedro |
| 5:15–6:30 | Portal do aluno | André |
| 6:30–7:30 | Correção, boletim e relatórios | Evandro |
| 7:30–8:30 | ADMIN, segurança e histórico | André |
| 8:30–9:15 | Processamento (OpenCL) e API | Pedro |
| 9:15–9:45 | Encerramento | todos |

Cada integrante fala cerca de 3 minutos; o total previsto é 9:45, dentro do limite de 10 minutos.

**Situação:** o ensaio técnico (5.1) foi feito em 28/11. O **ensaio falado** da equipe, lendo o roteiro com o
sistema em execução e cronometrando cada bloco, foi marcado para 29/11, antes da gravação, e serve só para a equipe
treinar as falas da apresentação ao vivo.

## 6. Ajustes finais necessários antes da entrega (05/12)

| Ajuste | Responsável | Situação |
|---|---|---|
| Preparar o `escola_db` para a gravação: backup, migração, reparo, desativar "Exemplo" ([checklist](../DEMO_AND_PRESENTATION.md#5-checklist)) | equipe | **feito em 28/11**: backup (cópia `escola_db_backup_20261128` e arquivos BSON), migração aplicada, 3 atividades e 3 respostas órfãs removidas, "Exemplo" desativada; verificação: 22 itens, 0 erros |
| Criar o administrador no `escola_db` (`scripts/create_admin.py`; a senha é definida por quem cria) | Scrum Master | pendente (conferido em 04/12: o `escola_db` ainda não tem ADMIN) |
| Vídeos (seção 7) | equipe | **versão preliminar pronta em 28/11**; revisão da equipe até 04/12 |
| Ensaio falado com cronômetro (seção 5.2) | equipe | marcado para 29/11 |
| Publicar a tag `v1.0.0` e a release | Scrum Master | **feito em 28/11**: releases PlusEduc 1.0.0 (`v1.0.0`) e PlusEduc 1.0.1 (`v1.0.1`, a mais recente) no GitHub |
| Conferir o checklist da entrega final | Scrum Master | **feito em 04/12**: `pytest` com 194 aprovados (cópia do `escola_db`), `type-check` e `build` do frontend sem erros, documentação sem links quebrados; a instrução de testes do README passou a criar a cópia do banco com `clonar_banco.py` |

## 7. Vídeos

**Andamento:** a **versão preliminar dos dois vídeos foi produzida em 28/11**, no formato de pitch animado e narrado.
Os vídeos são gerados por código a partir de telas reais do sistema em execução: a professora gera uma atividade com
o Gemini, a aluna responde e a nota vai ao boletim. Como foram feitos, e como gerá-los de novo, está em
[`docs/videos/`](../videos/README.md). O roteiro falado com as falas da equipe ([`ROTEIRO_VIDEOS.md`](../ROTEIRO_VIDEOS.md))
continua valendo para a apresentação ao vivo na banca.

### 7.1 Vídeo horizontal (16:9) — `Grupo_08_PlusEduc_Pitch_16x9.mp4`

- **Formato:** 1920×1080, 30 fps, **4:47** (limite: 10 min); pitch animado com narração em duas vozes neurais pt-BR,
  legendas sincronizadas com a fala e trilha de fundo original (sintetizada pelo script, sem músicas de terceiros).
- **Sequência, na ordem pedida:** pergunta de abertura → **problema** (dados espalhados, diagnóstico tardio, reforço
  caro) → **solução** (gestão, diagnóstico e IA) → ciclo de uso → **sistema funcionando** com zoom e destaques nas telas
  reais (dashboard, turmas, recomendação, geração com o Gemini, portal do aluno no computador e no celular, boletim,
  relatórios, ADMIN e histórico) → **componente de IA por dentro** (contexto enviado ao Gemini, gerador de reserva,
  OpenCL na GPU) → **arquitetura e tecnologias** → números de qualidade → equipe e encerramento.

### 7.2 Vídeo vertical (9:16, Instagram) — `Grupo_08_PlusEduc_Reels_9x16.mp4`

- **Formato:** 1080×1920, 30 fps, **34 s**; legendas grandes palavra a palavra, telas do celular e da IA.
- **Sequência:** gancho ("Professor, você só descobre a dificuldade do aluno na prova?") → painel com quem precisa de
  ajuda → a IA cria o reforço em segundos → correção na hora no celular → evolução de cada aluno → PlusEduc, Grupo 08,
  UNINASSAU, com **@pryscillabgoncalves** e **@antenorparnaiba** na tela final.
- **Publicação:** legenda do post e marcações em [`ROTEIRO_VIDEOS.md`](../ROTEIRO_VIDEOS.md) (seção 2.1).

### 7.3 Próximos passos dos vídeos

| Data | Atividade | Responsáveis |
|---|---|---|
| 29/11 | ensaio falado da apresentação ao vivo (seção 5.2) | equipe |
| até 01/12 | a equipe assiste e pede ajustes (texto, ordem, tempo); os vídeos são gerados de novo pelo script | equipe |
| 04/12 | versão final dos vídeos e publicação do Reels | equipe |
| 05/12 | entrega final | Scrum Master |

## 8. Como reproduzir

Com o MongoDB local, a partir de `PlusEduc-BE-Python` (`PY` = `.venv\Scripts\python.exe`). Os roteiros de regressão
devem rodar a partir desta pasta (eles leem o `.env` do backend), e a API deve ser reiniciada antes de cada roteiro
(o limite de tentativas fica em memória).

```powershell
$env:PLUSEDUC_EVAL_PASSWORD = "<senha de teste>"
$PY ..\docs\sprint-12\scripts\preparar_banco.py pluseduc_sprint12_final
$env:MONGODB_DATABASE = "pluseduc_sprint12_final"
$PY -m uvicorn app.main:app --port 8093            # outro terminal; interface: npx vite --port 5193 com VITE_DEV_PROXY_TARGET=http://127.0.0.1:8093
$PY ..\docs\sprint-10\scripts\regressao_entrega.py http://127.0.0.1:8093 pluseduc_sprint12_final ..\docs\sprint-12\resultados\regressao_api.json
$env:PLUSEDUC_EVAL_DB = "pluseduc_sprint12_final"
python ..\docs\sprint-10\scripts\regressao_ui.py testes_navegacao.py ..\docs\sprint-12\resultados\regressao_navegacao.json
python ..\docs\sprint-10\scripts\regressao_ui.py testes_validacao_ui.py ..\docs\sprint-12\resultados\regressao_validacao_ui.json
python ..\docs\sprint-12\scripts\ensaio_apresentacao.py
$env:MONGODB_DATABASE = "<outra cópia descartável>"; $PY -m pytest -q
```
