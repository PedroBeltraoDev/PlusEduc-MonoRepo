"""Gera o texto REAL do pedido que o backend envia ao Google Gemini para a aluna da demonstração.

    MONGODB_DATABASE=pluseduc_video_demo python pedido_gemini.py <saida.json>   (a partir de PlusEduc-BE-Python)

Usa as mesmas funções do serviço (ActivityService.learning_gaps_text e GeminiService.build_prompt), sem chamar
o Gemini: o vídeo mostra exatamente o que seria enviado, sem inventar a resposta da IA.
"""
import json
import sys

from pymongo import MongoClient

from app.core.config import get_settings
from app.services.activity_service import ActivityService
from app.services.gemini_service import GeminiGenerationRequest, GeminiService

s = get_settings()
db = MongoClient(s.mongodb_uri)[s.mongodb_database]
aluna = db.students.find_one({"name": "Laura Mendes"})
turma = db.classrooms.find_one({"name": "6º Ano A"})
gaps = ActivityService.learning_gaps_text(aluna)
req = GeminiGenerationRequest(subject="Matemática", topic="Frações equivalentes", difficulty_level="FACIL", questions_count=5,
                              format="MISTO", learning_gaps=gaps, disability_adaptations=("Dislexia",),
                              grade_level=str(turma.get("grade_level") or turma.get("gradeLevel")))
prompt = GeminiService.build_prompt(req)
json.dump({"prompt": prompt, "modelo": s.gemini_model}, open(sys.argv[1], "w", encoding="utf-8"), ensure_ascii=False, indent=1)
print(prompt)
