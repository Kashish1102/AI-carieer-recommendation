# CareerAI - Intelligent Career Recommendation Platform

Full-stack AI powered web app to recommend careers based on skills and resume data.

## Stack
- Frontend: React + Tailwind (Vite)
- Backend: Node.js + Express
- AI Service: Python FastAPI (NLP + ML)
- Database: MySQL
- Cache: Redis

## Structure
- frontend/
- backend/
- ai-service/
- db/

## Quick Start (Local)
1) Copy env files
```
cp backend\.env.example backend\.env
cp ai-service\.env.example ai-service\.env
cp frontend\.env.example frontend\.env
```

2) Run services
```
# Backend
cd backend
npm install
npm run dev

# AI service
cd ..\ai-service
python -m venv .venv
.\.venv\Scripts\activate
pip install -r requirements.txt
python train.py
uvicorn app.main:app --reload --port 8001

# Frontend
cd ..\frontend
npm install
npm run dev
```

Open:
- Frontend: http://localhost:5173
- Backend: http://localhost:8000
- AI Service: http://localhost:8001

## Notes
- Seed data in db/seed.sql
- API docs: backend/README.md, ai-service/README.md
