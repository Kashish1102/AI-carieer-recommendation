# CareerAI Backend

## Endpoints
- POST /api/auth/signup
- POST /api/auth/login
- GET /api/skills
- GET /api/skills/user
- POST /api/skills/user
- POST /api/upload/resume (multipart form-data, file field: `file`)
- POST /api/recommendations/generate
- GET /api/recommendations/latest
- GET /api/recommendations/history
- GET /api/insights
- GET /api/insights/:title
- GET /api/profile
- PUT /api/profile
- GET /api/trends

## Env
See `.env.example` (SQLite + in-memory cache).
