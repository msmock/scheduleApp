# Schedule App

The library uses debug for logging. To activate use the debug prefix on the command line:
```
DEBUG=schedule:* npm start  
```

The UI is provided as browser app at
```
http://localhost:3000
```

## Tests 

### Run all test files in the test directory
node --test

### Run a specific test file 

### DEBUG a specific test file
DEBUG=schedule:* node --test test/modelTests/jam_JIT_simple.test.js

## API 

### Actors

#### Query 

To query an actor, do:
```
curl -X POST http://localhost:3000/actor -H "Content-Type: application/json" -d '{"name":"Ingredient 1"}'
```

To query an actor state, do:
```
curl -X POST http://localhost:3000/actor -H "Content-Type: application/json" -d '{"name":"Ingredient 1", "state":"capacity"}'
```

### Activity

#### Query

```
curl -X POST http://localhost:3000/activity -H "Content-Type: application/json" -d '{"name":"Act 2"}'
```

#### Schedule

```
curl -X POST http://localhost:3000/activity/schedule -H "Content-Type: application/json" -d '{"name":"Act 2","date":"2027-01-15","time":"14:30","mode":"ASAP"}'
```

#### Release

```
curl -X POST http://localhost:3000/activity/release -H "Content-Type: application/json" -d '{"name":"Act 2"}'
```

## Tasks

### DONE: 
- DONE: Write a initializer which adds all actors and activities;
- DONE: Build the core views;
- DONE: Add actions to schedule and release activities;
- DONE: Add Gantt Chart
- DONE: adjust timelines in Gantt to fill the whole area
- DONE: Adapt capacity planning to select from actors which fit best.
- DONE: make activities selectable and implement a 'schedule selected' function
- DONE: fixed bug in JIT planning

### TODO
- TBD: fix new bug in JIT planning
- TBD: add a calendar to actors


## Review results

### Medium priority

- **Redundant reset in `release()`** (`algorithm.js:80-81`) — `activity.end`/`activity.start` are set to `undefined`
  *inside* the `forEach` over children, so it happens once per child instead of once per activity. Harmless but worth
  hoisting above the loop for clarity.

- **Silent error handling** — cases like `debug('ERROR: unknown mode ...')` only surface if `DEBUG=schedule:*` is set.
  For genuine programmer errors (unknown `mode`, unknown child `type`), consider `throw new Error(...)` instead of a
  debug log that can be invisible in production.## Nice-to-haves
- Consider extracting the repeated "sort changes by time, apply, compact affected states" logic in `capacityPlanning.js`
  's `charge()`/`release()` into a shared helper — they're near-mirror images of each other (`+` vs `-`).


