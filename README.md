# Calculator App (React + Node.js + MongoDB)

This project has two apps:
- `backend`: Express API + MongoDB persistence
- `frontend`: React (Vite) client

## 1. Backend Setup

```powershell
cd backend
Copy-Item .env.example .env
npm install
npm run dev
```

### Backend environment variables (`backend/.env`)
- `PORT`: API port (default: `5000`)
- `MONGO_URI`: MongoDB connection string
- `CLIENT_URL`: frontend origin for CORS (default: `http://localhost:3000`)

## 2. Frontend Setup

```powershell
cd frontend
Copy-Item .env.example .env
npm install
npm run dev
```

### Frontend environment variables (`frontend/.env`)
- `VITE_API_URL`: backend API base URL (default: `http://localhost:5000/api`)

## 3. API endpoints
- `GET /api/health`
- `POST /api/calculate`
  - Preferred body: `{ "expression": "12+3*4" }`
  - Also supported: `{ "num1": 10, "num2": 4, "operator": "*" }`
- `GET /api/history`

## Notes
- Keep MongoDB running locally, or set `MONGO_URI` to MongoDB Atlas.
- Calculation history stores the latest results in MongoDB.
