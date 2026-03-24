# TechFest Nexus (React + Express + MongoDB)

This project uses a full-stack setup:

- Frontend: React + Vite (`client`)
- Backend: Express (`server`)
- Database: MongoDB (via `MONGODB_URI`)

## 1) Install dependencies

```bash
npm install
npm install --prefix client
npm install --prefix server
```

## 2) Configure backend env

Copy `server/.env.example` to `server/.env` and update values.

## 3) Run in development

```bash
npm run dev
```

- Client: `http://localhost:5173`
- Server: `http://localhost:5000`

## API endpoints

- `GET /api/health`
- `GET /api/events`
- `GET /api/events/:eventId`
- `GET /api/registrations`
- `POST /api/registrations`

## Notes

- Event seed data is inserted automatically when the database is empty.
