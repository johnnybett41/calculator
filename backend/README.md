# Calculator Backend

## Setup
1. Install dependencies:
   npm install
2. Copy `.env.example` to `.env` and update values.
3. Run development server:
   npm run dev

## API Endpoints
- `GET /api/health`
- `POST /api/calculate`
  - Preferred body: `{ "expression": "12+3*4" }`
  - Also supported: `{ "num1": 10, "num2": 5, "operator": "+" }`
- `GET /api/history`
