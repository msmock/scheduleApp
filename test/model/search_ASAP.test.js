const { describe, it, before } = require('node:test');
const assert = require('node:assert/strict');
const _model = require('../../lib/model');

/**
 * Condition used when searching: the sum of the value and the change must be
 * >= 0 (lower bound) and <= bound (upper bound).
 */
const condition = (changeValue, bound) =>
  (item, index, timeline) =>
    item.value + changeValue >= 0 && item.value + changeValue <= bound;

describe('searchASAP(time, condition)', () => {
  let state;

  before(() => {
    const actor = _model.createActor('res_1');
    state = actor.buildState('capacity');
    state.setValue(0, 0);
    state.setValue(100, 5);
    state.setValue(200, 15);
    state.setValue(300, 0);
  });

  it('finds the first time a -5 change is possible', () => {
    assert.equal(state.searchASAP(50, condition(-5, 20)), 100);
  });

  it('finds the first time a -15 change is possible', () => {
    assert.equal(state.searchASAP(50, condition(-15, 20)), 200);
  });

  it('returns undefined when the change is never possible', () => {
    assert.equal(state.searchASAP(50, condition(-20, 20)), undefined);
  });

  it('returns the requested time when immediately possible', () => {
    assert.equal(state.searchASAP(50, condition(20, 20)), 50);
  });

  it('waits until the value drops when the change does not fit yet', () => {
    assert.equal(state.searchASAP(150, condition(20, 20)), 300);
  });

  it('returns the requested time when the change fits at that time', () => {
    assert.equal(state.searchASAP(150, condition(5, 20)), 150);
  });

  it('returns undefined when the change exceeds the bound on its own', () => {
    assert.equal(state.searchASAP(150, condition(21, 20)), undefined);
  });
});
