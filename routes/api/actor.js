const express = require('express');
const model = require('../../lib/model');

const router = express.Router();

/**
 * Serialize a value object to JSON. It converts Maps and Sets to JSON friendly values and
 * cuts circular references.
 */
function serialize(value, ancestors = new Set()) {

    if (value === null || typeof value !== 'object')
        return value;

    if (typeof value === 'function')
        return value.toJSON();

    if (ancestors.has(value))
        return '[Circular]';

    ancestors.add(value);

    let result;

    if (value instanceof Map) {
        result = Object.fromEntries(Array.from(value, ([k, v]) => [k, serialize(v, ancestors)]));
    } else if (Array.isArray(value) || value instanceof Set) {
        result = Array.from(value, v => serialize(v, ancestors));
    } else {
        result = Object.fromEntries(Object.entries(value).map(([k, v]) => [k, serialize(v, ancestors)]));
    }

    ancestors.delete(value);
    return result;
}

/**
 * get an actor, or one of its states
 * body: {"name": "...", "state": "..."} (state is optional)
 */
router.get('/', express.json(), function (req, res) {

    const {name: name, state} = req.body || {};

    if (!name)
        return res.status(400).json({error: 'name of actor is required'});

    const actor = model.getContainer().actors.get(name);
    if (!actor)
        return res.status(404).json({error: `actor not found: ${name}`});

    // return actor, if state is not set
    if (!state)
        return res.json({actor: serialize(actor)});

    const actorState = actor.state(state);

    if (actorState === undefined)
        return res.status(404).json({error: `state not found: ${state}`});

    // else return the actor state
    return res.json({state: serialize(actorState)});
});

module.exports = router;