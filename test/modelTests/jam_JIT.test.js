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

    // blocked from 1000 - 2000
    state.setValue(1000, 1);
    state.setValue(2000, 0);

    // blocked from 2500 - 3000
    state.setValue(2500, 1);
    state.setValue(3000, 0);

    // blocked after 5000
    state.setValue(5000, 1);
  });

  it('keeps the requested time when the target is free (5500)', () => {
    assert.equal(state.jamJIT(5500, condition(1, 1), 500), 5500);
  });

  it('keeps the requested time when the target is free (4500, 500)', () => {
    assert.equal(state.jamJIT(4500, condition(1, 1), 500), 4500);
  });

  it('keeps the requested time when the target is free (4500, 1000)', () => {
    assert.equal(state.jamJIT(4500, condition(1, 1), 1000), 4500);
  });

  it('keeps the requested time at 6000 with duration 1000', () => {
    assert.equal(state.jamJIT(6000, condition(1, 1), 1000), 6000);
  });

  it('moves earlier when the duration would overlap the block at 5000', () => {
    assert.equal(state.jamJIT(6000, condition(1, 1), 2000), 5000);
  });

  it('moves earlier to fit before the block at 1000', () => {
    assert.equal(state.jamJIT(1500, condition(1, 1), 1000), 1000);
  });

  it('supports a bound greater than 1', () => {
    assert.equal(state.jamJIT(3500, condition(1, 2), 1000), 3500);
  });
});
