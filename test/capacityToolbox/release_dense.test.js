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

// Treat both undefined and null as "not set"
const isUnset = value => value === undefined || value === null;

describe('release activity with all the same due date', () => {

  let facility;
  let product;
  let activities;

  before(() => {

    const actors = createActors([
      ['Facility 1', 1, [[0, 0]]],
      ['Product 1', 200, [[0, 0]]]
    ]);

    facility = actors.get('Facility 1');
    product = actors.get('Product 1');

    activities = [activity('Act 1'), activity('Act 2'), activity('Act 3')];
    const dueDates = [10000, 10000, 10000];

    activities.forEach((act, i) => algorithm.schedule(act, actors, dueDates[i], 'ASAP'));
    activities.forEach(act => algorithm.release(act, actors));

  });

  it('removes all product changes from the timeline', () => {
    assert.equal(product.states[0].timeline.length, 1);
  });

  it('removes all facility changes from the timeline', () => {
    assert.equal(facility.states[0].timeline.length, 1);
  });

  it('removes the start and end dates of all activities', () => {
    activities.forEach(act => {
      assert.ok(isUnset(act.startDate), `${act.name}: startDate should be unset`);
      assert.ok(isUnset(act.endDate), `${act.name}: endDate should be unset`);
    });
  });

  it('removes the start and end dates of all actions', () => {
    activities.forEach(act => {
      assert.ok(act.children.length > 0, `${act.name}: expected actions to be present`);
      act.children.forEach(action => {
        assert.ok(isUnset(action.startDate), `${act.name}/${action.name}: startDate should be unset`);
        assert.ok(isUnset(action.endDate), `${act.name}/${action.name}: endDate should be unset`);
      });
    });
  });

  it('removes the changes recorded on all actions', () => {
    activities.forEach(act => {
      act.children.forEach(action => {
        const changes = action.changes;
        assert.ok(
            isUnset(changes) || changes.length === 0,
            `${act.name}/${action.name}: changes should be removed`
        );
      });
    });
  });

  it('leaves the timelines with only their initial entry', () => {
    assert.deepEqual(product.states[0].timeline[0].time ?? 0, 0);
    assert.deepEqual(facility.states[0].timeline[0].time ?? 0, 0);
  });

});