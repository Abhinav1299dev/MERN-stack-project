// Controller tests with the Mongoose model stubbed out, so no database is needed.
const { test, beforeEach } = require('node:test')
const assert = require('node:assert/strict')
const Workout = require('../models/Workout')
const c = require('../controllers/workoutControllers')

const VALID_ID = '64b7f0c2a1b2c3d4e5f60718'

function mockRes() {
  return {
    statusCode: 0,
    body: undefined,
    status(code) { this.statusCode = code; return this },
    json(payload) { this.body = payload; return this }
  }
}

const original = {}
beforeEach(() => {
  for (const k of ['find', 'findById', 'create', 'findByIdAndDelete', 'findByIdAndUpdate']) {
    original[k] ??= Workout[k]
    Workout[k] = original[k]
  }
})

test('getWorkouts returns workouts newest first', async () => {
  let sortArg
  Workout.find = () => ({ sort: async (s) => { sortArg = s; return [{ title: 'Squat' }] } })
  const res = mockRes()
  await c.getWorkouts({}, res)
  assert.equal(res.statusCode, 200)
  assert.deepEqual(sortArg, { createdAt: -1 })
  assert.deepEqual(res.body, [{ title: 'Squat' }])
})

test('getWorkout rejects a malformed id with 404 without querying', async () => {
  let called = false
  Workout.findById = async () => { called = true }
  const res = mockRes()
  await c.getWorkout({ params: { id: 'not-an-id' } }, res)
  assert.equal(res.statusCode, 404)
  assert.equal(called, false)
})

test('getWorkout returns 404 when the workout does not exist', async () => {
  Workout.findById = async () => null
  const res = mockRes()
  await c.getWorkout({ params: { id: VALID_ID } }, res)
  assert.equal(res.statusCode, 404)
})

test('createWorkout requires title, load and reps', async () => {
  let created = false
  Workout.create = async () => { created = true }
  const res = mockRes()
  await c.createWorkout({ body: { title: 'Bench' } }, res)
  assert.equal(res.statusCode, 400)
  assert.equal(created, false)
})

test('createWorkout returns 201 with the new workout', async () => {
  Workout.create = async (doc) => ({ _id: VALID_ID, ...doc })
  const res = mockRes()
  await c.createWorkout({ body: { title: 'Bench', load: 60, reps: 8 } }, res)
  assert.equal(res.statusCode, 201)
  assert.equal(res.body.title, 'Bench')
})

test('updateWorkout runs schema validators', async () => {
  let opts
  Workout.findByIdAndUpdate = async (_id, _upd, o) => { opts = o; return { _id } }
  const res = mockRes()
  await c.updateWorkout({ params: { id: VALID_ID }, body: { reps: 10 } }, res)
  assert.equal(res.statusCode, 200)
  assert.equal(opts.runValidators, true)
})

test('deleteWorkout returns 404 for a missing workout', async () => {
  Workout.findByIdAndDelete = async () => null
  const res = mockRes()
  await c.deleteWorkout({ params: { id: VALID_ID } }, res)
  assert.equal(res.statusCode, 404)
})
