import csv
import json
import os
import math
import re

BASE_DIR = os.path.dirname(__file__)
DATA_DIR = os.path.join(BASE_DIR, 'data')
CAREERS_JSON = os.path.join(DATA_DIR, 'careers.json')
CAREERS_CSV = os.path.join(DATA_DIR, 'careers.csv')
MODEL_PATH = os.path.join(DATA_DIR, 'model.json')


def load_careers():
    if os.path.exists(CAREERS_CSV):
        careers = []
        with open(CAREERS_CSV, 'r', encoding='utf-8-sig') as f:
            reader = csv.DictReader(f)
            for row in reader:
                title = row.get('title') or row.get('\ufefftitle') or row.get('Title')
                skills_raw = row.get('skills') or row.get('Skills') or ''
                learning_raw = row.get('learning_path') or row.get('Learning_Path') or row.get('learningPath') or ''
                skills = [s.strip() for s in skills_raw.split('|') if s.strip()]
                learning_path = [s.strip() for s in learning_raw.split('|') if s.strip()]
                careers.append({
                    'title': title,
                    'skills': skills,
                    'learningPath': learning_path
                })
        return careers

    with open(CAREERS_JSON, 'r', encoding='utf-8-sig') as f:
        return json.load(f)


def tokenize(text: str):
    return re.findall(r"[a-z0-9]+", text.lower())


def build_corpus(careers):
    docs = []
    for career in careers:
        docs.append(f"{career['title']} {' '.join(career['skills'])}")
    return docs


def train():
    careers = load_careers()
    docs = build_corpus(careers)

    tokens_list = [tokenize(doc) for doc in docs]
    df = {}
    for tokens in tokens_list:
        for token in set(tokens):
            df[token] = df.get(token, 0) + 1

    n_docs = len(tokens_list)
    idf = {token: (1 + (n_docs / (count + 1))) for token, count in df.items()}

    vectors = []
    norms = []
    for tokens in tokens_list:
        tf = {}
        for token in tokens:
            tf[token] = tf.get(token, 0) + 1
        vec = {token: count * idf.get(token, 1.0) for token, count in tf.items()}
        norm = math.sqrt(sum(v * v for v in vec.values()))
        vectors.append(vec)
        norms.append(norm)

    payload = {
        'idf': idf,
        'vectors': vectors,
        'norms': norms,
        'careers': careers
    }
    with open(MODEL_PATH, 'w', encoding='utf-8') as f:
        json.dump(payload, f)
    print(f"Saved model to {MODEL_PATH}")


if __name__ == '__main__':
    train()
