const { describe, it, before } = require('node:test');
const assert = require('node:assert/strict');
const algorithm = require('../../lib/algorithm');
const { model, createActors } = require('./helpers');


describe('booking an activity that has child activities', () => {

  let facility;

  before(() => {

    const activity = model.createActivity('Act 1', 'Series');

    const child1 = activity.buildActivity('Child 1', 'Series');
    child1.buildAction('Produce Product 1', ['Product 1'], { quantity: 5, duration: 0 });
    child1.buildAction('Use Facility 1', ['Facility 1'], { quantity: 1, duration: 3000 });

    const child2 = activity.buildActivity('Child 2', 'Series');
    child2.buildAction('Consume Ingredient 1', ['Ingredient 1'], { quantity: -5, duration: 0 });
    child2.buildAction('Consume Ingredient 2', ['Ingredient 2'], { quantity: -10, duration: 0 });

    const actors = createActors([
      ['Ingredient 1', 20, [[0, 0], [2000, 20]]],
      ['Ingredient 2', 20, [[0, 0], [3000, 20]]],
      ['Facility 1', 1, [[0, 0]]],
      ['Product 1', 20, [[0, 0]]]
    ]);

    algorithm.schedule(activity, actors, 20000, 'JIT');
    facility = actors.get('Facility 1');
  });

  it('is idle at the beginning', () => {
    const value = facility.states[0].getAt(1);
    assert.equal(value.time, 0);
    assert.equal(value.value, 0);
  });

  it('is booked from 17000', () => {
    const value = facility.states[0].getAt(17000);
    assert.equal(value.time, 17000);
    assert.equal(value.value, 1);
  });

  it('is released at 20000', () => {
    const value = facility.states[0].getAt(20000);
    assert.equal(value.time, 20000);
    assert.equal(value.value, 0);
  });

  it('stays released afterwards', () => {
    const value = facility.states[0].getAt(20001);
    assert.equal(value.time, 20000);
    assert.equal(value.value, 0);
  });
});
