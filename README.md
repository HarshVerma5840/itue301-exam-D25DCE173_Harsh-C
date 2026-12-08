# SwiftParcel — Courier Booking & Tracking System

ITUE301: Advanced Web Development Frameworks (Set A)

## Tech Stack
- **Frontend:** React (Vite), React Router
- **Backend:** Node.js, Express.js, JWT, bcrypt, node-cache, Node.js EventEmitter
- **Database:** MongoDB with Mongoose

## Setup & Run Instructions

### 1. MongoDB Setup
Ensure MongoDB is running locally on `mongodb://127.0.0.1:27017/swiftparcel` (or set `MONGO_URI` in `backend/.env` using `.env.example` as a template).

### 2. Backend
```bash
cd backend
npm install
npm start
```

### 3. Frontend
```bash
cd frontend
npm install
npm run dev
```

## Measurements & Analysis

### Task 2: Lazy Loading Bundle Size Comparison
| Build State | Main JS Bundle (`index-*.js`) | Separate `AgentPanel` Chunk |
| --- | --- | --- |
| Before `React.lazy` (Task 1) | `265.67 kB` (gzip: `84.09 kB`) | None (bundled into main) |
| After `React.lazy` (Task 2) | `270.38 kB` (gzip: `85.61 kB`) | `0.36 kB` (gzip: `0.25 kB`) |

- **Task 3 (Richardson Maturity Model):** _To be added after Task 3_
- **Task 5 (Cache Timing Table & Scaling Analysis):** _To be added after Task 5_
