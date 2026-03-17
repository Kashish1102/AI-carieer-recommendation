# CareerAI AI Service

FastAPI service for resume skill extraction and TF-IDF similarity based career recommendation.

## Train Model
```
python train.py
```
This creates `data/model.pkl` from `data/careers.csv` (or falls back to `data/careers.json`).

## Run
```
python -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
uvicorn app.main:app --reload --port 8001
```

## Endpoints
- GET /health
- POST /extract-skills (multipart form-data, file field: `file`)
- POST /recommend (JSON: skills, educationLevel, interests, resumeText)
