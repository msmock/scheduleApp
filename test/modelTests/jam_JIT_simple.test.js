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

describe('jamJIT(time, condition, duration)', () => {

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

  it('schedule end to 5000 when starting from 5500 with duration 500', () => {
    assert.equal(state.jamJIT(5500, condition(1, 1), 500), 5000);
  });

  it('keeps the requested time when the target is available starting from 4500 for duration 500', () => {
    assert.equal(state.jamJIT(4500, condition(1, 1), 500), 4500);
  });

  it('keeps the requested time when the target is available starting from 4500 for duration 1000', () => {
    assert.equal(state.jamJIT(4500, condition(1, 1), 1000), 4500);
  });

  it('keeps the requested time when the target is available starting from 4000 for duration 1000', () => {
    assert.equal(state.jamJIT(4000, condition(1, 1), 1000), 4000);
  });

  it('keeps the requested time when the target is available starting from 3500 for duration 500', () => {
    assert.equal(state.jamJIT(3500, condition(1, 1), 500), 3500);
  });

  it('schedule end to 1000 when starting from 3500 with duration 1000', () => {
    assert.equal(state.jamJIT(3500, condition(1, 1), 1000), 1000);
  });

  it('schedule end to 2500 when starting from 3000 with duration 500', () => {
    assert.equal(state.jamJIT(3000, condition(1, 1), 500), 2500);
  });

});
