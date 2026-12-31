const {describe, it, before} = require('node:test');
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


describe('searchJIT(time, condition)', () => {

    describe('with a decreasing timeline', () => {

        let state;

        before(() => {
            state = _model.createState('capacity');
            state.setValue(0, 20);
            state.setValue(100, 15);
            state.setValue(200, 5);
            state.setValue(300, 0);
        });

        it('returns the requested time when a +5 change fits', () => {
            assert.equal(state.searchJIT(500, condition(5, 20)), 500);
        });

        it('returns the requested time when a +15 change fits', () => {
            assert.equal(state.searchJIT(250, condition(15, 20)), 250);
        });

        it('returns the requested time when a +16 change fits', () => {
            assert.equal(state.searchJIT(350, condition(16, 20)), 350);
        });
    });

    describe('with an increasing timeline', () => {

        let state;

        before(() => {
            state = _model.createState('capacity');
            state.setValue(0, 0);
            state.setValue(100, 20);
            state.setValue(200, 15);
            state.setValue(300, 5);
        });

        it('returns the requested time when a -5 change fits', () => {
            assert.equal(state.searchJIT(500, condition(-5, 20)), 500);
        });

        it('searches backwards for a -15 change', () => {
            assert.equal(state.searchJIT(500, condition(-15, 20)), 300);
        });

        it('searches backwards for a -20 change', () => {
            assert.equal(state.searchJIT(500, condition(-20, 20)), 200);
        });

        it('returns undefined when the change is never possible', () => {
            assert.equal(state.searchJIT(500, condition(-22, 20)), undefined);
        });
    });
});
