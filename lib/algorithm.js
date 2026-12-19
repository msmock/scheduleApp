/**
 * core library used for scheduling
 */
'use strict';

// load the modules
const debug = require('debug')('schedule:algorithm')

/**
 * Check whether a schedule result is better than another one.
 *
 * JIT:  the best result is the one that starts as late as possible
 *       (the action runs closest to its deadline).
 * ASAP: the best result is the one that ends as early as possible.
 *
 * @candidate - the result to check (start, end)
 * @best - the currently best result (start, end), may be undefined
 * @mode - either 'JIT' or 'ASAP'
 **/
function isBetter(candidate, best, mode) {

    if (!best) {
        return true;
    }

    if (mode === 'JIT') {
        // latest start wins
        if (candidate.start !== best.start) {
            return candidate.start > best.start;
        }
        return (candidate.end - candidate.start) < (best.end - best.start);
    }

    // ASAP: earliest end wins
    if (candidate.end !== best.end) {
        return candidate.end < best.end;
    }

    // tie-break on shortest duration
    return (candidate.end - candidate.start) < (best.end - best.start);
}

/**
 * Evaluate all actor options of an action and return the best one.
 *
 * NOTE: actor.schedule() is used as a pure "what-if" call here.
 * Only the winning actor is charged afterward.
 *
 * @action - the action to schedule
 * @actors - a map of actors to schedule to
 * @time - the scheduling target time
 * @mode - either 'JIT' or 'ASAP'
 * @return {actorName, actor, result} or undefined if no actor can do it
 **/
function chooseActor(action, actors, time, mode) {

    let best;

    action.actorOptions.forEach((actorName) => {

        const actor = actors.get(actorName);

        if (!actor) {
            debug('WARN: Actor \'%s\' of action \'%s\' not found.', actorName, action.name);
            return;
        }

        const result = actor.schedule(actor, action, time, mode);

        if (!result || result.start === undefined || result.end === undefined) {
            debug('Actor \'%s\' cannot schedule action \'%s\'.', actorName, action.name);
            return;
        }

        debug('Actor \'%s\' offers %s - %s for action \'%s\'.', actorName, result.start, result.end, action.name);

        if (isBetter(result, best && best.result, mode)) {
            best = { actorName: actorName, actor: actor, result: result };
        }
    });

    return best;
}

/**
 * Schedule an Activity to the actors
 *
 * @activity - the activity to schedule
 * @actors - a map of actors to schedule to
 * @time - the scheduling target time. The latest end for JIT or the earliest start for ASAP.
 * @mode - either 'JIT' or 'ASAP'
 **/
function schedule(activity, actors, time, mode) {

    debug('Schedule activity \'%s\'.', activity.name);

    if (activity.start || activity.end) {
        debug('WARN: Activity \'%s\' is already scheduled.', activity.name);
        return;
    }

    let children = (mode === 'JIT') ? activity.children : Array.from(activity.children).reverse();

    // iterate the child elements
    children.forEach((item, index) => {

        if (item.type === 'Activity') {

            schedule(item, actors, time, mode); // recursive call on items
            activity.update(item); // track start and end on activity

        } else if (item.type === 'Action') {

            debug('Schedule action \'%s\'.', item.name);

            // iterate the actor options and pick the best for the mode
            const best = chooseActor(item, actors, time, mode);

            if (!best) {
                debug('ERROR: No actor available for action \'%s\'!', item.name);
                return; // skip this item, keep time unchanged
            }

            // charge the action changes to the chosen actor
            best.actor.charge(best.actor, item, best.result);

            activity.update(item); // track start and end on activity
            item.actorChosen = best.actorName; // register the actor to the action

        } else {
            debug('ERROR: Unknown type \'%s\' of activity child element!', activity.type);
        }

        // adjust the time for adjacent calls
        if (mode === 'JIT') {
            time = (activity.ordering === 'Series') ? item.start : item.end;
        } else if (mode === 'ASAP') {
            time = (activity.ordering === 'Series') ? item.end : item.start;
        } else {
            debug('ERROR: unknown mode \'%s\' schedule algorithm!', mode);
        }
    });
}

/**
 * Release an activity by undo all changes made during scheduling trials
 *
 * @activity - the activity to schedule
 * @actors - a map of actors to schedule to
 **/
function release(activity, actors) {

    debug('Release activity \'%s\'.', activity.name);

    if (!activity.start || !activity.end) {
        debug('WARN: Activity \'%s\' is already released.', activity.name);
        return;
    }

    // iterate the child elements
    activity.children.forEach((item, index) => {

        activity.end = undefined;
        activity.start = undefined;

        if (item.type === 'Activity') {

            release(item, actors);
            item.end = undefined;
            item.start = undefined;

        } else if (item.type === 'Action') {

            // undo changes on actor states
            const actorName = item.actorChosen;
            const actor = actors.get(actorName);
            actor.release(actor, item);

            // remove the changes build during scheduling
            item.changes = [];
            item.end = undefined;
            item.start = undefined;
            item.actorChosen = undefined;

            debug('Released action \'%s\' from actor \'%s\'', item.name, actor.name);

        } else {
            debug('ERROR: Unknown type \'%s\'of activity child element!', activity.type);
        }

    });
}

// the module definition
module.exports = {
    schedule: schedule,
    release: release
};