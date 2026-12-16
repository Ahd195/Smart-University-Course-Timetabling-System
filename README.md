# SAMT-CMS

Smart Academic Master Timetabling platform for Elsewedy University of Technology.

## Run locally

Frontend:

```powershell
npm install
npm run dev
```

Backend:

```powershell
& .\.venv\Scripts\python.exe -m pip install -r backend\requirements.txt
& .\.venv\Scripts\python.exe -m uvicorn backend.main:app --reload --host 127.0.0.1 --port 8000
```

API documentation: `http://127.0.0.1:8000/docs`

## Demo accounts

| Role | Email | Password |
|---|---|---|
| Administrator | admin@samt.edu | Admin123! |
| Instructor | instructor@samt.edu | Instructor123! |
| Student | student@samt.edu | Student123! |

## Docker

```powershell
docker compose up --build
```

- Web: http://localhost:5173
- API: http://localhost:8000
