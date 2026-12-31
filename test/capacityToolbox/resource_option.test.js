const {describe, it, before} = require('node:test');

const assert = require('node:assert/strict');

const algorithm = require('../../lib/algorithm');
const {model, createActors} = require('./helpers');

function activity(name) {
    const act = model.createActivity(name, 'Series');
    act.buildAction('Produce Product', ['Product'], {quantity: 5, duration: 0});
    act.buildAction('Use Facility', ['Facility 1', 'Facility 2'], {quantity: 1, duration: 1000});
    return act;
}

describe('test selection from actor options', () => {

    let act_1;
    let act_2;

    before(() => {

        const actors = createActors([
            ['Facility 1', 1, [[0, 0]]],
            ['Facility 2', 1, [[0, 0]]],
            ['Product', 200, [[0, 0]]]
        ]);

        act_1 = activity('Act 1');
        act_2 = activity('Act 2');

        algorithm.schedule(act_1, actors, 10000, 'JIT');
        algorithm.schedule(act_2, actors, 10000, 'JIT');

    });

    it('use first resource option for act 1', () => {
        assert.equal(act_1.children[1].actorChosen, 'Facility 1', 'act 1: actor chosen should be facility 1');
    });

    it('use second resource option for act 2', () => {
        assert.equal(act_2.children[1].actorChosen, 'Facility 2', 'act 1: actor chosen should be facility 2');
    });

});