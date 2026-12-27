const express = require('express');
const model = require('../lib/model');
const algorithm = require('../lib/algorithm');

const router = express.Router();
const parseJson = express.json();

const MODES = ['JIT', 'ASAP'];

const debug = require('debug')('schedule:activity')

/**
 * Serialize a value object to JSON. It converts Maps and Sets to JSON friendly values and
 * cuts circular references.
 */
function serialize(value, ancestors = new Set()) {

    if (value === null || typeof value !== 'object')
        return value;

    if (typeof value.toJSON === 'function')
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
 * looks up the activity named in the JSON body, answering 400/404 if that fails
 */
function loadActivity(req, res, next) {

    const {name} = req.body || {};

    if (!name)
        return res.status(400).json({error: 'name is required'});

    const {activities, actors} = model.getContainer();
    const activity = activities.get(name);

    if (!activity)
        return res.status(404).json({error: `activity not found: ${name}`});

    Object.assign(res.locals, {activity, activities, actors});
    return next();
}

/**
 * get the details of an activity by name
 *
 * @param name the activity's name
 */
router.get('/', function (req, res) {

    const {name} = req.query;

    if (!name)
        return res.render('index', {title: 'Schedule App'});

    const container = model.getContainer();
    const {activities} = container;
    const activity = activities.get(name);

    return res.render('activity', {title: `Activity: ${name}`, activity});
});

/**
 * schedule a named activity
 *
 * @param name the activity's name
 * @param date the date to schedule to
 * @param time the time to schedule to
 * @param mode either JIT or ASAP
 */
router.get('/schedule', function (req, res) {

    const {name, date, time, mode} = req.query;

    if (!name || !date || !time || !mode)
        return res.render('index', {title: 'Schedule App'});

    const container = model.getContainer();
    const {activities, actors} = container;
    const activity = activities.get(name);

    algorithm.schedule(activity, actors, new Date(`${date}T${time}`).getTime(), mode);

    return res.render('activities', {
        title: 'Activities: ',
        activities: Array.from(activities.values())
    });
});

/**
 * release (unplan) a scheduled  activity
 *
 * @param name the activity's name
 */
router.get('/release', function (req, res) {

    const {name} = req.query;

    if (!name)
        return res.render('index', {title: 'Schedule App'});

    const container = model.getContainer();
    const {activities, actors} = container;
    const activity = activities.get(name);

    algorithm.release(activity, actors);

    return res.render('activities', {
        title: 'Activities: ',
        activities: Array.from(activities.values())
    });
});

/**
 * open the schedule dialog for an activity
 *
 * @param name the activity's name
 */
router.get('/dialog', function (req, res) {

    const {name} = req.query;

    if (!name)
        return res.render('index', {title: 'Schedule App'});

    const container = model.getContainer();
    const {activities} = container;
    const activity = activities.get(name);

    return res.render('scheduleBatchForm', {title: `Activity: ${name}`, activity});
});

/**
 *
 */
router.get('/dialog/batch', function (req, res) {

    const {names} = req.query;
    return res.render('scheduleBatchForm', {title: 'Schedule', names: names});
});

/**
 * schedule several activities
 *
 * query: names (JSON array), date, time, mode
 */
router.get('/schedule/batch', function (req, res) {

    const {date, time, mode} = req.query;

    names = JSON.parse(req.query.names);

    if (!names || !date || !time || !mode)
        return res.status(400).json({error: 'names, date, time and mode are required'});

    if (!Array.isArray(names) || names.length === 0 ||
        !names.every(n => typeof n === 'string' && n))
        return res.status(400).json({error: 'names must be a non-empty array of strings'});

    if (!MODES.includes(mode))
        return res.status(400).json({error: `mode must be one of: ${MODES.join(', ')}`});

    const timestamp = new Date(`${date}T${time}`).getTime();
    if (Number.isNaN(timestamp))
        return res.status(400).json({error: 'invalid date or time'});

    const {activities, actors} = model.getContainer();
    const uniqueNames = [...new Set(names)];

    // check every name before scheduling anything
    const missing = uniqueNames.filter(n => !activities.get(n));
    if (missing.length)
        return res.status(404).json({error: `activities not found: ${missing.join(', ')}`});

    const selected = uniqueNames.map(n => activities.get(n));
    selected.forEach(a => algorithm.schedule(a, actors, timestamp, mode));

    return res.render('activities', {
        title: 'Activities: ',
        activities: Array.from(activities.values())
    });
});

// ------------------------------------------ POST


/**
 * validates the input and schedules several activities, in the order given
 */
function scheduleBatch(res, {names, date, time, mode}) {

    try {
        names = req.query.names && JSON.parse(req.query.names);
    } catch (e) {
        return res.status(400).json({error: 'names must be valid JSON'});
    }

    if (!names || !date || !time || !mode)
        return res.status(400).json({error: 'names, date, time and mode are required'});

    if (!Array.isArray(names) || names.length === 0 ||
        !names.every(n => typeof n === 'string' && n))
        return res.status(400).json({error: 'names must be a non-empty array of strings'});

    if (!MODES.includes(mode))
        return res.status(400).json({error: `mode must be one of: ${MODES.join(', ')}`});

    const timestamp = new Date(`${date}T${time}`).getTime();
    if (Number.isNaN(timestamp))
        return res.status(400).json({error: 'invalid date or time'});

    const {activities, actors} = model.getContainer();
    const uniqueNames = [...new Set(names)];

    // check every name before scheduling anything
    const missing = uniqueNames.filter(n => !activities.get(n));
    if (missing.length)
        return res.status(404).json({error: `activities not found: ${missing.join(', ')}`});

    const selected = uniqueNames.map(n => activities.get(n));
    selected.forEach(a => algorithm.schedule(a, actors, timestamp, mode));

    return res.json({activities: selected.map(a => serialize(a))});
}

/**
 * schedule several activities via api
 *
 * body: {"names": ["..."], "date": "YYYY-MM-DD", "time": "HH:mm", "mode": "JIT" | "ASAP"}
 */
router.post('/schedule/batch', parseJson, function (req, res) {
    return scheduleBatch(res, req.body || {});
});

/**
 * return an activity as json
 *
 * body: {"name": "..."}
 */
router.post('/', parseJson, loadActivity, function (req, res) {
    return res.json({activity: serialize(res.locals.activity)});
});

/**
 * schedule an activity via api.
 *
 * body: {"name": "...", "date": "YYYY-MM-DD", "time": "HH:mm", "mode": "JIT" | "ASAP"}
 */
router.post('/schedule', parseJson, loadActivity, function (req, res) {

    const {date, time, mode} = req.body;
    const {activity, actors} = res.locals;

    if (!date || !time || !mode)
        return res.status(400).json({error: 'date, time and mode are required'});

    if (!MODES.includes(mode))
        return res.status(400).json({error: `mode must be one of: ${MODES.join(', ')}`});

    const timestamp = new Date(`${date}T${time}`).getTime();
    if (Number.isNaN(timestamp))
        return res.status(400).json({error: 'invalid date or time'});

    algorithm.schedule(activity, actors, timestamp, mode);

    return res.json({activity: serialize(res.locals.activity)});
});

/**
 * release an activity by name
 *
 * body: {"name": "..."}
 */
router.post('/release', parseJson, loadActivity, function (req, res) {

    const {activity, actors} = res.locals;

    algorithm.release(activity, actors);

    return res.json({activity: serialize(res.locals.activity)});
});

module.exports = router;