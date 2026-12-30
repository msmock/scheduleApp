const { describe, it, before } = require('node:test');
const assert = require('node:assert/strict');
const _model = require('../../lib/model');

/**
 * The condition used in the search on the states. Return true or false depending on whether
 * the condition is fulfilled or not.
 *
 * Factory function that builds a predicate (a true/false test). The predicate checks whether
 * applying a change to an item's value would keep it within the range 0 to bound.
 *
 * valueOfChange - the value of the change to be applied
 * bound - the state value upper bound
 *
 * returns - the condition to be evaluated
 **/
const condition = (valueOfChange, bound) => {
  return (item) => ((item.value + valueOfChange >= 0) && (item.value + valueOfChange <= bound));
}

describe('jamASAP(time, condition, duration)', () => {

  let state;

  before(() => {

    state = _model.createState('capacity');
    state.setValue(0, 0);

    // free from 0 to 1000

    // blocked from 1000 to 2000
    state.setValue(1000, 1);
    state.setValue(2000, 0);

    // free from 2000 to 2500

    // blocked from 2500 to 3000
    state.setValue(2500, 1);
    state.setValue(3000, 0);

    // free from 3000 to 5000

    // blocked after 5000
    state.setValue(5000, 1);
  });

  it('keeps the requested time when the target is available starting from 100 for duration 500', () => {
    assert.equal(state.jamASAP(100, condition(1, 1), 500), 100);
  });

  it('schedule to 2000 when starting from 501 with duration 500', () => {
    assert.equal(state.jamASAP(501, condition(1, 1), 500), 2000);
  });

  it('schedule to 2000 when starting from 1500 with duration 500', () => {
    assert.equal(state.jamASAP(1500, condition(1, 1), 500), 2000);
  });

  it('schedule to 3000 when starting from 501 with duration 1000', () => {
    assert.equal(state.jamASAP(501, condition(1, 1), 1000), 3000);
  });

  it('schedule to 3000 when starting from 1000 with duration 2000', () => {
    assert.equal(state.jamASAP(1000, condition(1, 1), 2000), 3000);
  });

  it('returns undefined when the slot does not fit at all', () => {
    assert.equal(state.jamASAP(3001, condition(1, 1), 2000), undefined);
  });

  it('returns undefined when starting inside a gap that is too short', () => {
    assert.equal(state.jamASAP(4500, condition(1, 1), 1000), undefined);
  });
});
