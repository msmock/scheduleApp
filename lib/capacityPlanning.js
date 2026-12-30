/**
 * core library used for scheduling
 */
'use strict';

// load the modules
const debug = require('debug')('schedule:capacity')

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

/**
 * The policy defining how to book the tasks changes on the actor states.
 * All changes of the action are created here, based on the schedule found.
 *
 * @actor - the actor to charge the action to
 * @action - the action to be charged
 * @schedule - the result of schedule(): an object { start, end }
 **/
function charge(actor, action, schedule) {

    if (!schedule) {
        debug('ERROR in Capacity Planning: Cannot charge action \'%s\' without a schedule', action.name);
        return;
    }

    const { start, end } = schedule;

    // bookkeeping
    action.start = start;
    action.end = end;

    // by contract the action must serve the quantity and the duration in the target
    const quantity = action.target.quantity;
    const duration = action.target.duration;

    // create the changes: a consume or produce if the duration is zero,
    // otherwise a temporary booking of the capacity for the duration
    action.buildChange('capacity', quantity, start);
    if (duration !== 0) {
        action.buildChange('capacity', -quantity, end);
    }

    // in capacity planning the time ordering of the changes is essential
    action.changes.sort((a, b) => (a.time - b.time));

    const states2Compact = [];

    action.changes.forEach((change, index) => {

        const state = actor.state(change.state);
        const value = state.getAt(change.time);

        // set value at change time
        if (value.time === change.time) {
            value.value = value.value + change.value
        } else {
            state.setValue(change.time, value.value + change.value);
        }

        // update future values
        const head = state.getHead(change.time);
        head.forEach((item, index) => {
            if (item.time > change.time)
                item.value = item.value + change.value;
        });
        states2Compact.push(state);
    });
    // compact all states touched by the changes of the action
    states2Compact.forEach(item => item.compact());
}

/**
 * TBD: Refactor such, that no update of states is required
 *
 * The policy defining how to release the task changes from the actor states
 *
 * @actor - the actor to release the action from
 * @action - the action to be released
 *
 **/
function release(actor, action) {

    // in capacity planning the time ordering of the changes is essential
    action.changes.sort((a, b) => (a.time - b.time));

    const states2Compact = [];

    debug('Release action \'%s\' from actor \'%s\'.', action.name, actor.name);

    action.changes.forEach((change, index) => {

        const state = actor.state(change.state);
        const value = state.getAt(change.time);

        if (value.time === change.time)
            value.value = value.value - change.value;
        else
            state.setValue(change.time, value.value - change.value);

        // update future values
        const head = state.getHead(change.time);
        head.forEach((item, index) => {
            if (item.time > change.time)
                item.value = item.value - change.value;
        });
        states2Compact.push(state);
    });

    // compact all states touched by the changes of the action
    states2Compact.forEach(item => item.compact());
}


/**
 * A scheduling algorithm for planning problems with a capacity tracking
 * on the actors states. It does not modify the action or the actor.
 *
 * @actor - the actor of the world model this algorithm is applied to.
 * @action - the action to be scheduled on the actor
 * @time - the target time to start the schedule
 *
 * returns - { start, end } or undefined if no schedule was found
 **/
function scheduleASAP(actor, action, time) {

    if (!time) {
        debug('ERROR in Capacity Planning: Stopped since time is undefined');
        return undefined;
    }

    // by contract the action must serve the quantity and the duration in the target
    const quantity = action.target.quantity;
    const duration = action.target.duration;

    // get the capacity state
    const state = actor.state('capacity');
    const bound = state.bound;

    // by contract, we make a consume or produce, if the duration is zero
    const start = (duration === 0)
        ? state.searchASAP(time, condition(quantity, bound))
        : state.jamASAP(time, condition(quantity, bound), duration);

    if (!start) {
        return undefined;
    }

    const result = { start: start, end: start + duration };

    debug('Scheduled action \'%s\' to actor \'%s\' from start %s to end %s in ASAP mode',
        action.name, actor.name, result.start, result.end);

    return result;

} // scheduleASAP


/**
 * A simple scheduling algorithm for planning problems with a capacity tracking
 * on the actors states. It does not modify the action or the actor.
 *
 * @actor - the actor of the world model this algorithm is applied to.
 * @action - the action to be scheduled on the actor
 * @time - the target time to end the schedule
 *
 * returns - { start, end } or undefined if no schedule was found
 **/
function scheduleJIT(actor, action, time) {

    if (!time) {
        debug('ERROR in Capacity Planning: Stopped since time is undefined');
        return undefined;
    }

    // by contract, the action must serve the quantity and the duration in the target
    const quantity = action.target.quantity;
    const duration = action.target.duration;

    // get the capacity state
    const state = actor.state('capacity');
    const bound = state.bound;

    // by contract, we make a consume or produce, if the duration is zero
    const end = (duration === 0)
        ? state.searchJIT(time, condition(quantity, bound))
        : state.jamJIT(time, condition(quantity, bound), duration);

    if (!end) {
        return undefined;
    }

    const result = { start: end - duration, end: end };

    debug('Scheduled action \'%s\' to actor \'%s\' from start %s to end %s in JIT mode',
        action.name, actor.name, result.start, result.end);

    return result;

} // scheduleJIT


/**
 * A wrapper function to schedule according to the mode set.
 *
 * @actor - the actor to schedule to
 * @action - the action to schedule
 * @time - the scheduling target time. The latest end for JIT or the earliest start for ASAP.
 * @mode - either 'JIT' or 'ASAP'
 *
 * returns - { start, end } or undefined if no schedule was found
 **/
function schedule(actor, action, time, mode) {

    if (mode === 'JIT') {
        return scheduleJIT(actor, action, time);
    } else if (mode === 'ASAP') {
        return scheduleASAP(actor, action, time);
    } else {
        debug('ERROR: Unknown mode %s', mode);
        return undefined;
    }
}

// the module definition
module.exports = {
    charge: charge,
    release: release,
    schedule: schedule
}