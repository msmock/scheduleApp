const { describe, it, before } = require('node:test');
const assert = require('node:assert/strict');
const algorithm = require('../../lib/algorithm');
const { model, createActors } = require('./helpers');


describe('book an activity with no child activities to actors', () => {

  let facility;
  let product;

  before(() => {

    const activity = model.createActivity('Test Activity', 'Series');
    activity.buildAction('Produce Product 1', ['Product 1'], { quantity: 5, duration: 0 });
    activity.buildAction('Use Facility 1', ['Facility 1'], { quantity: 1, duration: 3000 });

    const actors = createActors([
      ['Facility 1', 1, [[0, 0]]],
      ['Product 1', 20, [[0, 0]]]
    ]);
    facility = actors.get('Facility 1');
    product = actors.get('Product 1');

    algorithm.schedule(activity, actors, 20000, 'ASAP');
  });

  describe('facility', () => {
    it('is booked from 20000', () => {
      const value = facility.states[0].getAt(20000);
      assert.equal(value.time, 20000);
      assert.equal(value.value, 1);
    });

    it('is released at 23000', () => {
      const value = facility.states[0].getAt(23000);
      assert.equal(value.time, 23000);
      assert.equal(value.value, 0);
    });

    it('stays released afterwards', () => {
      const value = facility.states[0].getAt(25000);
      assert.equal(value.time, 23000);
      assert.equal(value.value, 0);
    });
  });

  describe('product', () => {
    it('is empty at 20000', () => {
      const value = product.states[0].getAt(20000);
      assert.equal(value.time, 0);
      assert.equal(value.value, 0);
    });

    it('is still empty just before 23000', () => {
      const value = product.states[0].getAt(22999);
      assert.equal(value.time, 0);
      assert.equal(value.value, 0);
    });

    it('holds 5 units from 23000', () => {
      const value = product.states[0].getAt(23000);
      assert.equal(value.time, 23000);
      assert.equal(value.value, 5);
    });

    it('keeps 5 units afterwards', () => {
      const value = product.states[0].getAt(25000);
      assert.equal(value.time, 23000);
      assert.equal(value.value, 5);
    });
  });
});
