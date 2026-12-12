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



# Review results:

## Priority

### No real test runner

`package.json` has no `"scripts"` section, and `test/capacityToolbox/suite.js` shells out to `node <test>.js` per file
via `child_process.exec`, only `console.log`-ing errors rather than failing the run:

```js
if (error) {
  // console.log(error.stack);   <-- commented out!
}
```

Right now a broken test (like #1 above) **won't fail CI or `npm test`** — it'll silently pass the suite runner. I'd
recommend:

- Adding `"test": "node --test"` (Node's built-in test runner, zero new deps) or pulling in `mocha`/`tap`.
- Converting the plain `assert` scripts into real `test()`/`it()` blocks so failures actually propagate a non-zero exit
  code.

---

## Medium priority

- **Typo**: `object.algoritm` → should be `algorithm` (`model.js:15`).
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
  debug log that can be invisible in production.
- **Packaging**: the zip you sent includes `node_modules/`, even though it's in `.gitignore` — probably fine, just
  flagging in case that wasn't intentional.

## Nice-to-haves

- The domain model (`Value`, `Change`, `State`, `Actor`, `Activity`, `Action`) is a great candidate for JSDoc `@typedef`
  s or a light TypeScript pass — a lot of the trickiness in `jamJIT`/`jamASAP` would become much easier to verify with
  types.
- Consider extracting the repeated "sort changes by time, apply, compact affected states" logic in `capacityPlanning.js`
  's `charge()`/`release()` into a shared helper — they're near-mirror images of each other (`+` vs `-`).


