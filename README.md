The apps toolbox uses debug for logging. To activate use the debug prefix on the command
line:

DEBUG=schedule:* npm start   

http://localhost:3000


# Tasks

- DONE: Write a initializer which adds all actors and activities;
- DONE: Build the core views;
- DONE: Add actions to schedule and release activities;
- DONE: Add Gantt Chart
- DONE: adjust timelines in Gantt to fill the whole area

- TBD: make activities selectable and implement a 'schedule all' function;
- TBD: Make header mobile collapse for small screen width;

- TBD functional: Adapt capacity planning to select from actors which fit best!
- TBD write a test for it


# Review results

## Medium priority

- **Unnecessary export wrapping** — `algorithm.js` and `capacityPlanning.js` do:
  ```js
  schedule: function(activity, actors, time, mode) {
    return schedule(activity, actors, time, mode);
  }
  ```
  This just re-wraps the existing named function for no behavioral reason — `schedule: schedule` (or exporting the
  function directly) is equivalent and simpler.

- **Redundant reset in `release()`** (`algorithm.js:80-81`) — `activity.end`/`activity.start` are set to `undefined`
  *inside* the `forEach` over children, so it happens once per child instead of once per activity. Harmless but worth
  hoisting above the loop for clarity.

- **Silent error handling** — cases like `debug('ERROR: unknown mode ...')` only surface if `DEBUG=schedule:*` is set.
  For genuine programmer errors (unknown `mode`, unknown child `type`), consider `throw new Error(...)` instead of a
  debug log that can be invisible in production.## Nice-to-haves
- Consider extracting the repeated "sort changes by time, apply, compact affected states" logic in `capacityPlanning.js`
  's `charge()`/`release()` into a shared helper — they're near-mirror images of each other (`+` vs `-`).


