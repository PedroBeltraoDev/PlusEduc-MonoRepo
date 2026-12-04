"""Monta um banco ISOLADO de demonstração para o vídeo cinematográfico, só com dados fictícios e só pela API real.

    PLUSEDUC_VIDEO_PASSWORD=... python dados_demo.py

Requer a API em PLUSEDUC_API (padrão http://127.0.0.1:8093) apontando para um banco descartável
(ex.: MONGODB_DATABASE=pluseduc_video_demo) e um ADMIN criado com scripts/create_admin.py
(coordenacao@pluseduc.local, com a mesma senha). Nada é gravado no escola_db.

Tudo passa pelas rotas da API (cadastros, notas, atividades, respostas, correções), então o histórico de
operações, as regras de negócio e os indicadores ficam exatamente como no uso real. Os nomes são inventados.
A senha vem só da variável de ambiente e nunca é impressa.
"""
from __future__ import annotations

import json
import os
import random
import urllib.error
import urllib.request
from datetime import datetime, timedelta, timezone

API = os.environ.get("PLUSEDUC_API", "http://127.0.0.1:8093")
PW = os.environ["PLUSEDUC_VIDEO_PASSWORD"]
ADMIN = "coordenacao@pluseduc.local"
RNG = random.Random(20261204)
YEAR = 2026


def api(method: str, path: str, body=None, token: str | None = None):
    data = json.dumps(body).encode() if body is not None else None
    headers = {"Content-Type": "application/json"}
    if token:
        headers["Authorization"] = f"Bearer {token}"
    req = urllib.request.Request(API + path, method=method, data=data, headers=headers)
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            raw = resp.read()
            return json.loads(raw) if raw else {}
    except urllib.error.HTTPError as exc:
        raise SystemExit(f"{method} {path} -> {exc.code}: {exc.read().decode()[:400]}")


def login(email: str) -> str:
    return api("POST", "/api/auth/login", {"email": email, "password": PW})["accessToken"]


admin = login(ADMIN)

# ------------------------------------------------------------------ catálogo de matérias (ADMIN)
EF = ["Língua Portuguesa", "Matemática", "Ciências", "História", "Geografia", "Arte", "Educação Física", "Língua Inglesa"]
EM = ["Língua Portuguesa", "Matemática", "Língua Inglesa", "História", "Geografia", "Sociologia", "Filosofia", "Biologia",
      "Física", "Química", "Arte", "Educação Física"]
for nome in dict.fromkeys(EF + EM):
    api("POST", "/api/subjects", {"name": nome}, admin)

# ------------------------------------------------------------------ professores (cadastrados pelo ADMIN)
TEACHERS = [
    ("Helena Duarte", "helena.duarte@pluseduc.local", ["Matemática"]),
    ("Ricardo Menezes", "ricardo.menezes@pluseduc.local", ["Língua Portuguesa"]),
    ("Camila Rocha", "camila.rocha@pluseduc.local", ["Ciências", "Biologia"]),
    ("Tiago Nunes", "tiago.nunes@pluseduc.local", ["História", "Geografia"]),
    ("Juliana Prado", "juliana.prado@pluseduc.local", ["Física", "Química"]),
]
teacher_ids: dict[str, str] = {}
for name, email, subjects in TEACHERS:
    t = api("POST", "/api/teachers", {"name": name, "email": email, "password": PW, "subjects": subjects}, admin)
    teacher_ids[email] = t["id"]
print("professores:", len(teacher_ids))

# ------------------------------------------------------------------ turmas
CLASSES = [
    ("6º Ano A", "6º Ano do Ensino Fundamental", "helena.duarte@pluseduc.local"),
    ("6º Ano B", "6º Ano do Ensino Fundamental", "helena.duarte@pluseduc.local"),
    ("7º Ano A", "7º Ano do Ensino Fundamental", "helena.duarte@pluseduc.local"),
    ("8º Ano A", "8º Ano do Ensino Fundamental", "ricardo.menezes@pluseduc.local"),
    ("9º Ano A", "9º Ano do Ensino Fundamental", "camila.rocha@pluseduc.local"),
    ("1ª Série A", "1º Ano do Ensino Médio", "juliana.prado@pluseduc.local"),
    ("2ª Série A", "2º Ano do Ensino Médio", "juliana.prado@pluseduc.local"),
]
classrooms: dict[str, dict] = {}
for name, level, titular in CLASSES:
    c = api("POST", "/api/classrooms", {"name": name, "year": YEAR, "gradeLevel": level, "teacherId": teacher_ids[titular],
                                        "subjects": EM if "Médio" in level else EF}, admin)
    classrooms[name] = c
print("turmas:", len(classrooms))

# ------------------------------------------------------------------ matérias e professores por turma (cada professor se atribui)
subjects = {s["name"]: s["id"] for s in api("GET", "/api/subjects", token=admin)}
ASSIGN = {
    "helena.duarte@pluseduc.local": [("6º Ano A", "Matemática"), ("6º Ano B", "Matemática"), ("7º Ano A", "Matemática"),
                                     ("8º Ano A", "Matemática"), ("9º Ano A", "Matemática")],
    "ricardo.menezes@pluseduc.local": [(c, "Língua Portuguesa") for c in ("6º Ano A", "6º Ano B", "7º Ano A", "8º Ano A", "9º Ano A")],
    "camila.rocha@pluseduc.local": [(c, "Ciências") for c in ("6º Ano A", "6º Ano B", "7º Ano A", "8º Ano A", "9º Ano A")],
    "tiago.nunes@pluseduc.local": [("6º Ano A", "História"), ("6º Ano B", "História"), ("7º Ano A", "Geografia"),
                                   ("1ª Série A", "História"), ("2ª Série A", "Geografia")],
    "juliana.prado@pluseduc.local": [("1ª Série A", "Física"), ("2ª Série A", "Física"), ("1ª Série A", "Química"),
                                     ("2ª Série A", "Química"), ("1ª Série A", "Matemática")],
}
tokens = {email: login(email) for _, email, _ in TEACHERS}
for email, pairs in ASSIGN.items():
    for cname, sname in pairs:
        if sname in subjects:
            api("POST", "/api/subjects/assignments", {"classroomId": classrooms[cname]["id"], "subjectId": subjects[sname]}, tokens[email])

# tópicos por matéria (usados na tela Gerar com IA)
TOPICS = {"helena.duarte@pluseduc.local": ("Matemática", ["Frações equivalentes", "Números decimais", "Porcentagem",
                                                         "Interpretação de problemas", "Equações do 1º grau"]),
          "ricardo.menezes@pluseduc.local": ("Língua Portuguesa", ["Interpretação de texto", "Concordância verbal", "Produção textual"]),
          "camila.rocha@pluseduc.local": ("Ciências", ["Cadeias alimentares", "Estados físicos da matéria"]),
          "juliana.prado@pluseduc.local": ("Física", ["Movimento uniforme", "Leis de Newton"])}
for email, (subj, topics) in TOPICS.items():
    for t in topics:
        api("POST", "/api/subject-topics", {"subject": subj, "topic": t}, tokens[email])

# ------------------------------------------------------------------ alunos (nomes inventados)
FIRST = ["Laura", "Miguel", "Sofia", "Rafael", "Helena", "Arthur", "Beatriz", "Lucas", "Gustavo", "Valentina", "Bernardo",
         "Isabela", "Samuel", "Lívia", "Enzo", "Mariana", "Theo", "Alice", "Davi", "Clara", "Heitor", "Luiza", "Nicolas",
         "Cecília", "Lorenzo", "Júlia", "Matheus", "Yasmin", "Breno", "Lorena", "Caio", "Heloísa", "Eduardo", "Maria",
         "Vítor", "Sarah", "Leonardo", "Ana", "Guilherme", "Maitê", "Vinícius", "Esther", "Pedro", "Nicole", "Felipe",
         "Amanda", "Rodrigo", "Carolina", "Diego", "Bárbara", "André", "Rebeca", "Bruno", "Letícia", "Daniel", "Isadora",
         "Otávio", "Melissa", "Henrique", "Antonella", "Joaquim", "Pietra", "Murilo"]
LAST = ["Almeida", "Barbosa", "Cardoso", "Dias", "Freitas", "Gomes", "Lima", "Mendes", "Nogueira", "Ramos", "Teixeira",
        "Moreira", "Castro", "Pires", "Rezende", "Araújo", "Campos", "Vasconcelos"]
GAPS = {
    "Matemática": ["Frações equivalentes", "Interpretação de problemas", "Números decimais", "Porcentagem"],
    "Língua Portuguesa": ["Interpretação de texto", "Concordância verbal", "Produção textual"],
    "Ciências": ["Cadeias alimentares", "Estados físicos da matéria"],
    "Física": ["Movimento uniforme", "Leis de Newton"],
}
CLASS_SUBJECTS = {
    "EF": ["Matemática", "Língua Portuguesa", "Ciências", "História"],
    "EM": ["Matemática", "Física", "Química", "História"],
}
STUDENTS_PER_CLASS = 9
students: list[dict] = []
used = set()
n = 0
for cname, c in classrooms.items():
    stage = "EM" if "Série" in cname else "EF"
    for k in range(STUDENTS_PER_CLASS):
        if cname == "6º Ano A" and k == 0:
            first, last = "Laura", "Mendes"  # aluna protagonista da demonstração
        else:
            while True:
                first, last = RNG.choice(FIRST), RNG.choice(LAST)
                if (first, last) not in used and first != "Laura":
                    break
        used.add((first, last))
        n += 1
        email = f"aluno.{n:03d}@aluno.pluseduc.local"
        gaps = []
        profile = "protagonista" if (cname == "6º Ano A" and k == 0) else RNG.choices(
            ["forte", "regular", "atencao_nota", "atencao_freq"], weights=[30, 45, 17, 8])[0]
        if profile == "protagonista":
            gaps = [{"subject": "Matemática", "topic": "Frações equivalentes", "severityLevel": "ALTA",
                     "description": "Dificuldade em reconhecer e gerar frações equivalentes em situações-problema."},
                    {"subject": "Língua Portuguesa", "topic": "Interpretação de texto", "severityLevel": "BAIXA",
                     "description": "Precisa reler enunciados longos."}]
        elif profile != "forte" and RNG.random() < 0.55:
            subj = RNG.choice([s for s in CLASS_SUBJECTS[stage] if s in GAPS])
            gaps = [{"subject": subj, "topic": RNG.choice(GAPS[subj]),
                     "severityLevel": RNG.choice(["ALTA", "MEDIA", "BAIXA"]) if profile != "regular" else "BAIXA",
                     "description": "Lacuna observada nas avaliações do bimestre."}]
        s = api("POST", "/api/students", {"name": f"{first} {last}", "email": email,
                                          "birthDate": f"{2014 - (0 if stage == 'EF' else 4) - RNG.randint(0, 3)}-0{RNG.randint(1, 9)}-1{RNG.randint(0, 9)}",
                                          "classId": c["id"], "learningGaps": gaps}, admin)
        api("POST", f"/api/students/{s['id']}/enable-access", {"password": PW}, admin)
        students.append({**s, "classroom": cname, "stage": stage, "profile": profile})
print("alunos:", len(students))

# ------------------------------------------------------------------ notas e frequência (agosto a novembro)
SUBJECT_TEACHER = {"Matemática": "helena.duarte@pluseduc.local", "Língua Portuguesa": "ricardo.menezes@pluseduc.local",
                   "Ciências": "camila.rocha@pluseduc.local", "História": "tiago.nunes@pluseduc.local",
                   "Física": "juliana.prado@pluseduc.local", "Química": "juliana.prado@pluseduc.local"}
DATES = [datetime(YEAR, 8, 12), datetime(YEAR, 9, 9), datetime(YEAR, 10, 7), datetime(YEAR, 11, 4), datetime(YEAR, 11, 25)]
TYPES = ["Prova", "Trabalho", "Prova", "Atividade", "Prova"]
grades = 0
for s in students:
    base = {"forte": 8.6, "regular": 7.1, "atencao_nota": 5.0, "atencao_freq": 6.9, "protagonista": 6.6}[s["profile"]]
    for subj in CLASS_SUBJECTS[s["stage"]]:
        email = SUBJECT_TEACHER[subj]
        if s["stage"] == "EM" and subj == "Matemática":
            email = "juliana.prado@pluseduc.local"
        tok = admin
        sbase = base + RNG.uniform(-0.8, 0.8)
        if s["profile"] == "protagonista" and subj == "Matemática":
            sbase = 4.9
        for i, (d, typ) in enumerate(zip(DATES, TYPES)):
            trend = (i - 2) * (0.18 if s["profile"] in ("regular", "forte") else -0.05)
            if s["profile"] == "protagonista" and subj == "Matemática":
                trend = [0.4, -0.1, -0.4, -0.2, 0.0][i]
            g = round(max(1.0, min(10.0, sbase + trend + RNG.uniform(-0.7, 0.7))) * 2) / 2
            absent_p = 0.42 if s["profile"] == "atencao_freq" else 0.06
            api("POST", "/api/grades", {"studentId": s["id"], "classroomId": classrooms[s["classroom"]]["id"], "grade": g,
                                        "attendance": RNG.random() > absent_p, "subject": subj, "activityType": typ,
                                        "date": (d + timedelta(days=RNG.randint(0, 3), hours=13)).replace(tzinfo=timezone.utc).isoformat()}, tok)
            grades += 1
print("lançamentos:", grades)

# ------------------------------------------------------------------ atividades criadas pela professora e respostas no portal
helena = tokens["helena.duarte@pluseduc.local"]
FRACOES = [
    {"questionText": "Qual fração é equivalente a 2/3?", "questionType": "MULTIPLA_ESCOLHA",
     "options": ["A) 4/6", "B) 3/4", "C) 2/6", "D) 5/9"], "correctAnswer": "A",
     "explanation": "Multiplicando numerador e denominador por 2, obtemos 4/6."},
    {"questionText": "Uma pizza foi dividida em 8 fatias iguais e Ana comeu 4. Que fração da pizza ela comeu, na forma mais simples?",
     "questionType": "MULTIPLA_ESCOLHA", "options": ["A) 4/4", "B) 1/2", "C) 1/4", "D) 8/4"], "correctAnswer": "B",
     "explanation": "4/8 simplificada (dividindo por 4) é 1/2."},
    {"questionText": "Qual das frações abaixo NÃO é equivalente a 1/2?", "questionType": "MULTIPLA_ESCOLHA",
     "options": ["A) 2/4", "B) 5/10", "C) 3/5", "D) 6/12"], "correctAnswer": "C",
     "explanation": "3/5 corresponde a 0,6; as demais valem 0,5."},
    {"questionText": "Complete: 3/5 = ?/20", "questionType": "MULTIPLA_ESCOLHA",
     "options": ["A) 9", "B) 12", "C) 15", "D) 6"], "correctAnswer": "B",
     "explanation": "O denominador foi multiplicado por 4; o numerador também: 3 × 4 = 12."},
    {"questionText": "Explique, com suas palavras, como você descobre se duas frações são equivalentes.",
     "questionType": "DISCURSIVA", "options": [], "correctAnswer": None,
     "explanation": "Espera-se: simplificar as duas ou comparar os produtos cruzados."},
]
activities = {}
for cname in ("6º Ano A", "6º Ano B", "7º Ano A"):
    a = api("POST", "/api/activities", {
        "title": "Frações equivalentes — revisão do 4º bimestre", "subject": "Matemática", "topic": "Frações equivalentes",
        "difficultyLevel": "MEDIO", "questionsCount": len(FRACOES), "format": "MISTO",
        "classroomId": classrooms[cname]["id"], "questions": FRACOES}, helena)
    activities[cname] = a
DECIMAIS = [
    {"questionText": "Quanto é 0,5 + 0,25?", "questionType": "MULTIPLA_ESCOLHA", "options": ["A) 0,30", "B) 0,75", "C) 0,525", "D) 7,5"],
     "correctAnswer": "B", "explanation": "Alinhe as vírgulas: 0,50 + 0,25 = 0,75."},
    {"questionText": "Qual número é maior: 0,8 ou 0,75?", "questionType": "MULTIPLA_ESCOLHA", "options": ["A) 0,8", "B) 0,75", "C) São iguais", "D) Não dá para comparar"],
     "correctAnswer": "A", "explanation": "0,80 > 0,75."},
    {"questionText": "Descreva uma situação do dia a dia em que você usa números decimais.", "questionType": "DISCURSIVA",
     "options": [], "correctAnswer": None, "explanation": "Ex.: troco, medidas, preços."},
]
dec = api("POST", "/api/activities", {"title": "Números decimais no cotidiano", "subject": "Matemática", "topic": "Números decimais",
                                       "difficultyLevel": "FACIL", "questionsCount": len(DECIMAIS), "format": "MISTO",
                                       "classroomId": classrooms["6º Ano B"]["id"], "questions": DECIMAIS}, helena)

WRITTEN = ["Eu simplifico as duas frações até a forma mais simples; se ficarem iguais, são equivalentes.",
           "Multiplico em cruz: se os produtos forem iguais, as frações são equivalentes.",
           "Desenho as duas frações em barras do mesmo tamanho e comparo as partes pintadas.",
           "Divido o numerador pelo denominador e comparo os resultados."]
submissions = []
for cname, a in activities.items():
    members = [s for s in students if s["classroom"] == cname]
    for i, s in enumerate(members):
        if s["profile"] == "protagonista" or i % 4 == 3:
            continue  # alguns ainda não responderam (e a protagonista responde na gravação)
        stok = login(s["email"])
        answers = []
        for qi, q in enumerate(FRACOES):
            if q["options"]:
                right = q["correctAnswer"]
                wrong = RNG.random() < (0.35 if s["profile"].startswith("atencao") else 0.12)
                pick = next(o for o in q["options"] if o.startswith(right + ")")) if not wrong else RNG.choice(
                    [o for o in q["options"] if not o.startswith(right + ")")])
                answers.append({"questionIndex": qi, "selectedAnswer": pick})
            else:
                answers.append({"questionIndex": qi, "selectedAnswer": RNG.choice(WRITTEN)})
        r = api("POST", f"/api/student-portal/activities/{a['id']}/submissions", {"answers": answers}, stok)
        submissions.append((cname, r))
print("respostas:", len(submissions))

# a professora corrige parte das discursivas (o resto fica pendente para o sino de notificações)
pend = api("GET", "/api/teacher/activity-corrections/pending", token=helena)
for k, p in enumerate(pend):
    if k % 2 == 0:
        sid = p.get("submissionId")
        for q in p.get("questions", []) or p.get("pendingQuestions", []) or []:
            api("PUT", f"/api/teacher/activity-corrections/{sid}/questions/{q['questionIndex']}",
                {"correct": True, "feedback": "Ótima estratégia! Explique também com um exemplo."}, helena)
# uma nota revisada depois da recuperação paralela (o histórico guarda o antes e o depois)
alvo = next(s for s in students if s["classroom"] == "6º Ano B" and s["profile"] == "atencao_nota")
nota = next(g for g in api("GET", f"/api/grades/student/{alvo['id']}", token=helena) if g.get("subject") == "Matemática")
api("PUT", f"/api/grades/{nota['id']}", {"grade": min(10.0, float(nota["grade"]) + 1.5),
                                         "observations": "Nota revista após a recuperação paralela."}, helena)

# ------------------------------------------------------------------ cadastro público pendente (para a aprovação pelo ADMIN)
api("POST", "/api/auth/register/teacher", {"name": "Marcos Vieira", "email": "marcos.vieira@pluseduc.local", "password": PW,
                                           "subjects": ["Geografia"]})
api("POST", "/api/auth/register/teacher", {"name": "Patrícia Lopes", "email": "patricia.lopes@pluseduc.local", "password": PW,
                                           "subjects": ["Arte"]})
laura = next(s for s in students if s["profile"] == "protagonista")
print(json.dumps({"protagonista": laura["name"], "email": laura["email"], "turma": laura["classroom"],
                  "atividade_fracoes": activities["6º Ano A"]["id"]}, ensure_ascii=False))
