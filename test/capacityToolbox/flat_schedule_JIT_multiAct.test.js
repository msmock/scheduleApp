const { describe, it, before } = require('node:test');
const assert = require('node:assert/strict');
const algorithm = require('../../lib/algorithm');
const { model, createActors, actionsByName } = require('./helpers');

function activity(name) {
  const act = model.createActivity(name, 'Series');
  act.buildAction('Use Facility 1', ['Facility 1'], { quantity: 1, duration: 100 });
  act.buildAction('Use Facility 2', ['Facility 2'], { quantity: 1, duration: 200 });
  act.buildAction('Use Facility 3', ['Facility 3'], { quantity: 1, duration: 100 });
  return act;
}

/**
 * test with an activities with have no child activities
 */
describe('schedule two activities with no child activities sharing actors JIT', () => {

  let first;
  let second;

  before(() => {

    const act1 = activity('Test Activity 1');
    const act2 = activity('Test Activity 2');

    const actors = createActors([
      ['Facility 1', 1, [[0, 0]]],
      ['Facility 2', 2, [[0, 0]]],
      ['Facility 3', 1, [[0, 0]]]
    ]);

    algorithm.schedule(act1, actors, 1000, 'JIT');
    algorithm.schedule(act2, actors, 1000, 'JIT');

    first = actionsByName(act1);
    second = actionsByName(act2);
  });


  describe('first activity', () => {

    it('schedules Facility 1 last', () => {
      const a = first.get('Use Facility 1');
      assert.equal(a.end, 1000);
      assert.equal(a.start, 900);
    });

    it('schedules Facility 2 before Facility 1', () => {
      const a = first.get('Use Facility 2');
      assert.equal(a.end, 900);
      assert.equal(a.start, 700);
    });

    it('schedules Facility 3 first', () => {
      const a = first.get('Use Facility 3');
      assert.equal(a.end, 700);
      assert.equal(a.start, 600);
    });
  });

  describe('second activity (pushed earlier by the first)', () => {

    it('schedules Facility 1 before the first activity uses it', () => {
      const a = second.get('Use Facility 1');
      assert.equal(a.end, 900);
      assert.equal(a.start, 800);
    });

    it('schedules Facility 2 in parallel capacity', () => {
      const a = second.get('Use Facility 2');
      assert.equal(a.end, 700);
      assert.equal(a.start, 500);
    });

    it('schedules Facility 3 before the first activity uses it', () => {
      const a = second.get('Use Facility 3');
      assert.equal(a.end, 500);
      assert.equal(a.start, 400);
    });

  });

});
