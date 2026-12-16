# Workouts API

[![CI](https://github.com/Abhinav1299dev/MERN-stack-project/actions/workflows/ci.yml/badge.svg)](https://github.com/Abhinav1299dev/MERN-stack-project/actions/workflows/ci.yml)

A REST API for a workout tracker, built with Express and MongoDB (Mongoose). It is the backend half of a MERN app: it stores workouts and exposes create, read, update and delete endpoints with input validation.

## Endpoints

All routes are under `/api/workouts`.

| Method | Path | Description | Success |
| --- | --- | --- | --- |
| GET | `/` | List workouts, newest first | 200 |
| GET | `/:id` | Get one workout | 200 |
| POST | `/` | Create a workout (`title`, `load`, `reps` required) | 201 |
| PATCH | `/:id` | Update fields; schema validators run on update | 200 |
| DELETE | `/:id` | Delete a workout | 200 |

Malformed or unknown ids return `404`; missing or invalid fields return `400`.

A workout looks like:

```json
{ "title": "Bench press", "load": 60, "reps": 8 }
```

## Project structure

```text
backend/
  server.js                      Express app and MongoDB connection
  routes/workouts.js             Route table
  controllers/workoutControllers.js  Request handling and validation
  models/Workout.js              Mongoose schema (timestamps on)
  test/                          Controller tests (node:test, no database needed)
```

## Run it locally

Requires Node.js 18+ and a MongoDB instance (local or Atlas).

```bash
cd backend
cp .env.example .env        # then set MONGO_URI
npm install
npm run dev                 # or: npm start
```

## Tests

```bash
cd backend
npm test
```

The tests stub the Mongoose model, so they run without a database. CI runs them on every push.

## License

MIT
