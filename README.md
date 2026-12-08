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
npm run seed   # seeds 3 hubs (1 non-operational) and agent@swiftparcel.in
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

### Task 3: Richardson Maturity Model
- **Level Reached:** **Level 2 (Resources + HTTP Verbs + Status Codes)**
- **Justification:** The API organizes endpoints around distinct resource URIs (`/api/v1/auth`, `/api/v1/hubs`, `/api/v1/parcels`) and uses appropriate HTTP verbs (`GET`, `POST`, `PATCH`) with semantic status codes (`200`, `201`, `400`, `401`, `403`, `404`, `409`, `500`). It does not reach Level 3 because responses return JSON data without HATEOAS hypermedia action links.

### Task 5: Cache Timing Evidence & Scaling Analysis

#### `GET /api/v1/hubs` Response-Time Comparison (`node-cache`, 60s TTL)
| Request # | `X-Cache: MISS` (MongoDB) | `X-Cache: HIT` (In-Memory Cache) |
| --- | --- | --- |
| Run 1 | `8 ms` | `1 ms` |
| Run 2 | `3 ms` | `1 ms` |
| Run 3 | `4 ms` | `1 ms` |
| **Average** | **`5.0 ms`** | **`1.0 ms`** |

Cache hits are ~5× faster because `node-cache` serves the serialized hubs list directly from RAM, avoiding a MongoDB query round-trip and document hydration on every request.

#### Scaling Analysis (3 Instances Behind a Load Balancer)
Running 3 backend instances behind a load balancer breaks both `node-cache` and the in-process `EventEmitter` because each instance has isolated process memory: `PATCH /api/v1/hubs/:id` only invalidates `node-cache` on the single instance that handled the request, leaving stale hub data on the other two instances, while `EventEmitter` fires notifications inside the same process that may restart or crash before the 2-second SMS job completes. To keep the API instances truly **stateless**, replace `node-cache` with a shared external cache such as **Redis** (so all 3 instances read and invalidate the same cache) and replace the in-process `EventEmitter` with a durable **message broker/queue** (such as RabbitMQ, Redis Streams/BullMQ, or AWS SQS) consumed by separate background worker processes.
