# Student Management (MERN)

A full-stack CRUD app for managing student records.

- **Frontend:** React 19 + Vite + Tailwind CSS v4 (root folder)
- **Backend:** Node.js + Express + Mongoose (`server/`)
- **Database:** MongoDB

## Features

- Add students with a validated form (name, email, age, course, optional phone)
- List all students: a table on tablet/desktop, cards on mobile, plus search
- Edit a student inline; the form switches to edit mode
- Delete with confirmation
- Validation runs in the browser and is enforced again by the Mongoose schema;
  server field errors (e.g. duplicate email) appear under the matching input
- Errors are handled for network failures, bad ids, 404s and malformed JSON

## Prerequisites

- Node.js 18+
- MongoDB running locally (`mongodb://127.0.0.1:27017`) **or** a MongoDB Atlas connection string

## Setup & run

```bash
# 1. Backend
cd server
npm install
cp .env.example .env      # edit MONGODB_URI if needed
npm run dev               # http://localhost:5000

# 2. Frontend (new terminal, project root)
npm install
npm run dev               # http://localhost:5173
```

During development, Vite proxies `/api/*` to `http://localhost:5000`.

### Single link (backend serves the UI)

```bash
npm run build             # builds the React app into dist/
cd server && npm start    # open http://localhost:5000 – UI + API on one port
```

Or from the project root: `npm start` (builds, then starts the server).
Rebuild (`npm run build`) after changing frontend code to see changes on port 5000.
For a separately hosted backend, build the frontend with `VITE_API_URL=https://your-api.example.com`.

## API

| Method | Endpoint             | Description          |
| ------ | -------------------- | -------------------- |
| GET    | `/api/students`      | List all students    |
| GET    | `/api/students/:id`  | Get one student      |
| POST   | `/api/students`      | Create a student     |
| PUT    | `/api/students/:id`  | Update a student     |
| DELETE | `/api/students/:id`  | Delete a student     |
| GET    | `/api/health`        | Server + DB status   |

Error responses look like `{ "message": "...", "errors": { "field": "..." } }`
with status `400` (validation / bad id), `404`, `409` (duplicate email) or `500`.

## Project structure

```
├── server/
│   ├── index.js                 # Express app + Mongo connection
│   ├── models/Student.js        # Mongoose schema & validation
│   ├── routes/students.js       # CRUD routes
│   └── middleware/errorHandler.js
└── src/
    ├── api/students.js          # fetch wrapper for the API
    ├── components/StudentForm.jsx
    ├── components/StudentList.jsx
    └── App.jsx
```
