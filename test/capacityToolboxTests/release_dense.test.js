const { describe, it, before } = require('node:test');
const assert = require('node:assert/strict');
const algorithm = require('../../lib/algorithm');
const { model, createActors } = require('./helpers');

function activity(name) {
  const act = model.createActivity(name, 'Series');
  act.buildAction('Produce Product 1', ['Product 1'], { quantity: 5, duration: 0 });
  act.buildAction('Use Facility 1', ['Facility 1'], { quantity: 1, duration: 1000 });
  return act;
}

describe('release, dense (all due at the same time)', () => {
  let facility;
  let product;

  before(() => {
    const actors = createActors([
      ['Facility 1', 1, [[0, 0]]],
      ['Product 1', 200, [[0, 0]]]
    ]);
    facility = actors.get('Facility 1');
    product = actors.get('Product 1');

    const acts = [activity('Act 1'), activity('Act 2'), activity('Act 3')];
    const dueDates = [10000, 10000, 10000];

    acts.forEach((act, i) => algorithm.schedule(act, actors, dueDates[i], 'ASAP'));
    acts.forEach(act => algorithm.release(act, actors));
  });

  it('removes all product changes from the timeline', () => {
    assert.equal(product.states[0].timeline.length, 1);
  });

  it('removes all facility changes from the timeline', () => {
    assert.equal(facility.states[0].timeline.length, 1);
  });

  // TBD: verify that all start and end dates as well as the changes are removed
});
