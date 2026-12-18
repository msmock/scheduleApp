const { describe, it, before } = require('node:test');
const assert = require('node:assert/strict');
const _model = require('../../lib/model');

const condition = (changeValue, bound) =>
  (item, index, timeline) =>
    item.value + changeValue >= 0 && item.value + changeValue <= bound;

describe('jamASAP(time, condition, duration)', () => {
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

  it('places immediately when the slot is free', () => {
    assert.equal(state.jamASAP(100, condition(1, 1), 500), 100);
  });

  it('places immediately when the slot ends exactly at the block', () => {
    assert.equal(state.jamASAP(500, condition(1, 1), 500), 500);
  });

  it('moves after the first block when the slot would overlap it', () => {
    assert.equal(state.jamASAP(501, condition(1, 1), 500), 2000);
  });

  it('moves after the second block when the slot does not fit in the gap', () => {
    assert.equal(state.jamASAP(501, condition(1, 1), 1000), 3000);
  });

  it('places at the start of the open-ended gap', () => {
    assert.equal(state.jamASAP(3000, condition(1, 1), 2000), 3000);
  });

  it('returns undefined when the slot does not fit before the final block', () => {
    assert.equal(state.jamASAP(3001, condition(1, 1), 2000), undefined);
  });

  it('returns undefined when starting inside a gap that is too short', () => {
    assert.equal(state.jamASAP(4500, condition(1, 1), 1000), undefined);
  });
});
