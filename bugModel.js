/**
 * Example world modelTests for capacity planning
 */
const model = require('./lib/model');
const toolbox = require('./lib/capacityPlanning');

// ----- time constants (ms) -----
const SECOND = 1000;
const MINUTE = 60 * SECOND;
const HOUR = 60 * MINUTE;

/**
 * sort of template to create an activity
 *
 * @param name
 * @returns {Activity}
 */
function buildActivity(name) {

    const activity = model.createActivity(name, 'Series');

    // first child activity
    const child_1 = activity.buildActivity('Child 1', 'Series');

    child_1.buildAction("Use Facility 1", ["Facility 1", "Facility 2"], {
        quantity: 1,
        duration: 10*MINUTE
    });

    child_1.buildAction('Use Facility 3', ['Facility 3'], {
        quantity: 1,
        duration: 2 * HOUR// 2 hours
    });

    return activity;
}


function init() {

    /**
     * activities
     */
    let activity = buildActivity('Act 1');
    model.getContainer().activities.set(activity.name, activity);

    activity = buildActivity('Act 2');
    model.getContainer().activities.set(activity.name, activity);

    activity = buildActivity('Act 3');
    model.getContainer().activities.set(activity.name, activity);

    activity = buildActivity('Act 4');
    model.getContainer().activities.set(activity.name, activity);

    activity = buildActivity('Act 5');
    model.getContainer().activities.set(activity.name, activity);

    activity = buildActivity('Act 6');
    model.getContainer().activities.set(activity.name, activity);

    /**
     * actors
     */
    const actors = model.getContainer().actors;

    let actor, state;

    // new actor
    actor = model.createActor('Facility 1');
    state = actor.buildState('capacity');
    state.bound = 1;
    state.setValue(0, 0);

    // set actor's policies
    actor.schedule = toolbox.schedule;
    actor.charge = toolbox.charge;
    actor.release = toolbox.release;

    actors.set(actor.name, actor);

    // new actor
    actor = model.createActor('Facility 2');
    state = actor.buildState('capacity');
    state.bound = 1;
    state.setValue(0, 0);

    // set actor's policies
    actor.schedule = toolbox.schedule;
    actor.charge = toolbox.charge;
    actor.release = toolbox.release;

    actors.set(actor.name, actor);

    // new actor
    actor = model.createActor('Facility 3');
    state = actor.buildState('capacity');
    state.bound = 2;
    state.setValue(0, 0);

    // set actor's policies
    actor.schedule = toolbox.schedule;
    actor.charge = toolbox.charge;
    actor.release = toolbox.release;

    actors.set(actor.name, actor);

}

// the module definition
module.exports = {
    init: init
}
