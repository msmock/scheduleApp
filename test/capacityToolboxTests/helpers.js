// Shared helpers for the scheduling tests.
const model = require('../../lib/model');
const toolbox = require('../../lib/capacityPlanning');

/**
 * Creates an actor with a 'capacity' state and the capacity planning policies.
 * @param {string} name
 * @param {number} bound upper bound of the capacity state
 * @param {Array<[number, number]>} values [time, value] pairs to set
 */
function createActor(name, bound, values) {

  const actor = model.createActor(name);
  const state = actor.buildState('capacity');
  state.bound = bound;

  for (const [time, value] of values) {
    state.setValue(time, value);
  }

  actor.schedule = toolbox.schedule;
  actor.charge = toolbox.charge;
  actor.release = toolbox.release;
  return actor;
}

/** Creates a Map name -> actor from a list of [name, bound, values] definitions. */
function createActors(definitions) {
  const actors = new Map();
  for (const [name, bound, values] of definitions) {
    const actor = createActor(name, bound, values);
    actors.set(actor.name, actor);
  }
  return actors;
}

/** Collects all leaf nodes (actions) of an activity tree, recursing into child activities. */
function leafActions(node) {
  if (Array.isArray(node.children) && node.children.length > 0) {
    return node.children.flatMap(leafActions);
  }
  return [node];
}

/** Returns a Map name -> action for all actions in the tree. */
function actionsByName(activity) {
  return new Map(leafActions(activity).map(action => [action.name, action]));
}

module.exports = { model, createActor, createActors, leafActions, actionsByName };
