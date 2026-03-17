from fastapi import FastAPI, UploadFile, File
from pydantic import BaseModel
from typing import List, Optional, Dict
import json
import re
import io
import os
import pdfplumber
import docx

app = FastAPI(title="CareerAI AI Service", version="1.1")

BASE_DIR = os.path.dirname(__file__)
DATA_DIR = os.path.join(BASE_DIR, '..', 'data')
MODEL_PATH = os.path.join(DATA_DIR, 'model.json')
CAREERS_JSON = os.path.join(DATA_DIR, 'careers.json')
SKILLS_JSON = os.path.join(DATA_DIR, 'skills.json')

with open(CAREERS_JSON, 'r', encoding='utf-8-sig') as f:
    CAREERS = json.load(f)

with open(SKILLS_JSON, 'r', encoding='utf-8-sig') as f:
    SKILL_TAXONOMY = json.load(f)

CANONICAL_SKILLS = [s["name"] for s in SKILL_TAXONOMY["skills"]]


def build_skill_patterns() -> Dict[str, List[re.Pattern]]:
    patterns: Dict[str, List[re.Pattern]] = {}
    for entry in SKILL_TAXONOMY["skills"]:
        name = entry["name"]
        aliases = [name] + entry.get("synonyms", [])
        compiled = []
        for alias in aliases:
            alias_norm = re.escape(alias.lower())
            compiled.append(re.compile(r'\b' + alias_norm + r'\b'))
        patterns[name] = compiled
    return patterns


SKILL_PATTERNS = build_skill_patterns()


def tokenize(text: str) -> List[str]:
    return re.findall(r"[a-z0-9]+", text.lower())


def build_career_corpus():
    docs = []
    for career in CAREERS:
        skills_text = " ".join(career["skills"])
        docs.append(f'{career["title"]} {skills_text}')
    return docs


def build_tfidf_model(docs: List[str]):
    tokens_list = [tokenize(doc) for doc in docs]
    df = {}
    for tokens in tokens_list:
        for token in set(tokens):
            df[token] = df.get(token, 0) + 1

    n_docs = len(tokens_list)
    idf = {token: (1 + (n_docs / (df_count + 1))) for token, df_count in df.items()}

    vectors = []
    norms = []
    for tokens in tokens_list:
        tf = {}
        for token in tokens:
            tf[token] = tf.get(token, 0) + 1
        vec = {}
        for token, count in tf.items():
            vec[token] = count * idf.get(token, 1.0)
        norm = sum(v * v for v in vec.values()) ** 0.5
        vectors.append(vec)
        norms.append(norm)

    return {"idf": idf, "vectors": vectors, "norms": norms}


def load_or_build_model():
    if os.path.exists(MODEL_PATH):
        with open(MODEL_PATH, 'r', encoding='utf-8') as f:
            payload = json.load(f)
            return payload

    docs = build_career_corpus()
    model = build_tfidf_model(docs)
    return {
        "idf": model["idf"],
        "vectors": model["vectors"],
        "norms": model["norms"],
        "careers": CAREERS
    }


MODEL = load_or_build_model()


class RecommendRequest(BaseModel):
    skills: Optional[List[str]] = []
    educationLevel: Optional[str] = None
    interests: Optional[List[str]] = []
    resumeText: Optional[str] = None


def normalize(text: str) -> str:
    return re.sub(r'\s+', ' ', text.lower()).strip()


def extract_skills_from_text(text: str) -> List[str]:
    text_n = normalize(text)
    found = []
    for skill, patterns in SKILL_PATTERNS.items():
        for pattern in patterns:
            if pattern.search(text_n):
                found.append(skill)
                break
    return sorted(set(found))


def read_pdf(file_bytes: bytes) -> str:
    with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
        pages = [page.extract_text() or '' for page in pdf.pages]
    return '\n'.join(pages)


def read_docx(file_bytes: bytes) -> str:
    doc = docx.Document(io.BytesIO(file_bytes))
    return '\n'.join([p.text for p in doc.paragraphs])


@app.get('/health')
def health():
    return {"status": "ok"}


@app.post('/extract-skills')
async def extract_skills(file: UploadFile = File(...)):
    file_bytes = await file.read()
    filename = file.filename.lower() if file.filename else ''

    text = ''
    if filename.endswith('.pdf'):
        text = read_pdf(file_bytes)
    elif filename.endswith('.docx'):
        text = read_docx(file_bytes)
    else:
        try:
            text = file_bytes.decode('utf-8', errors='ignore')
        except Exception:
            text = ''

    skills = extract_skills_from_text(text)
    return {"skills": skills}


@app.post('/recommend')
def recommend(req: RecommendRequest):
    resume_skills = extract_skills_from_text(req.resumeText or '') if req.resumeText else []
    user_skills = sorted(set((req.skills or []) + resume_skills))
    user_skills_lower = {s.lower() for s in user_skills}

    user_doc = " ".join(user_skills) + " " + " ".join(req.interests or [])
    tokens = tokenize(user_doc)
    tf = {}
    for token in tokens:
        tf[token] = tf.get(token, 0) + 1
    user_vec = {token: count * MODEL["idf"].get(token, 1.0) for token, count in tf.items()}
    user_norm = sum(v * v for v in user_vec.values()) ** 0.5 or 1.0

    recommendations = []
    for idx, career in enumerate(MODEL['careers']):
        career_skills = career['skills']
        career_vec = MODEL["vectors"][idx]
        career_norm = MODEL["norms"][idx] or 1.0
        dot = 0.0
        for token, value in user_vec.items():
            dot += value * career_vec.get(token, 0.0)
        similarity = dot / (user_norm * career_norm)
        match_score = round(float(similarity) * 100, 2)
        missing = [s for s in career_skills if s.lower() not in user_skills_lower]

        recommendations.append({
            "title": career['title'],
            "matchScore": match_score,
            "missingSkills": missing,
            "learningPath": career['learningPath']
        })

    recommendations.sort(key=lambda x: x['matchScore'], reverse=True)
    top = recommendations[:5]

    return {
        "inputSkills": user_skills,
        "recommendations": top
    }
