const {describe, it, before} = require('node:test');
const assert = require('node:assert/strict');
const algorithm = require('../../lib/algorithm');
const {model, createActors, actionsByName} = require('./helpers');


describe('schedule an activity with child activities ASAP', () => {

    let actions;

    before(() => {

        const activity = model.createActivity('Test Activity', 'Series');

        const child1 = activity.buildActivity('Child 1', 'Series');

        child1.buildAction('Produce Product 1', ['Product 1'], {
          quantity: 5,
          duration: 0
        });

        child1.buildAction('Use Facility 1', ['Facility 1'], {
          quantity: 1,
          duration: 3000
        });

        const child2 = activity.buildActivity('Child 2', 'Series');

        child2.buildAction('Consume Ingredient 1', ['Ingredient 1'], {
          quantity: -5,
          duration: 0
        });

        child2.buildAction('Consume Ingredient 2', ['Ingredient 2'], {
          quantity: -10,
          duration: 0
        });

        const actors = createActors([
            ['Ingredient 1', 20, [[0, 0], [2000, 10]]],
            ['Ingredient 2', 20, [[0, 0], [3000, 15]]],
            ['Facility 1', 1, [[0, 0]]],
            ['Product 1', 20, [[0, 15]]]
        ]);

        // starts at time 1000
        algorithm.schedule(activity, actors, 1000, 'ASAP');
        actions = actionsByName(activity);
    });

    it('consumes ingredient 1 when it becomes available', () => {
        assert.equal(actions.get('Consume Ingredient 1').start, 3000);
    });

    it('consumes ingredient 2 asap to ingredient 1', () => {
        assert.equal(actions.get('Consume Ingredient 2').start, 3000);
    });

    it('uses the facility once the ingredients are there', () => {
        const action = actions.get('Use Facility 1');
        assert.equal(action.start, 3000);
        assert.equal(action.end, 6000);
    });

    it('produces the product after the facility is done', () => {
        assert.equal(actions.get('Produce Product 1').start, 6000);
    });
});
