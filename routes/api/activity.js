const express = require('express');
const model = require('../../lib/model');
const algorithm = require('../../lib/algorithm');

const router = express.Router();
const parseJson = express.json();

const MODES = ['JIT', 'ASAP'];
const DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

/**
 * Convert a value to a JSON friendly structure. Maps become objects, Sets become arrays
 * and circular references are cut.
 */
function serialize(value, ancestors = new Set()) {

    if (value === null || typeof value !== 'object')
        return value;

    if (ancestors.has(value))
        return '[Circular]';

    ancestors.add(value);

    // the output of toJSON may still contain Maps, Sets or cycles
    const source = typeof value.toJSON === 'function' ? value.toJSON() : value;
    const recurse = v => serialize(v, ancestors);

    let result;

    if (source === null || typeof source !== 'object')
        result = source;
    else if (source instanceof Map)
        result = Object.fromEntries(Array.from(source, ([k, v]) => [k, recurse(v)]));
    else if (Array.isArray(source) || source instanceof Set)
        result = Array.from(source, recurse);
    else
        result = Object.fromEntries(Object.entries(source).map(([k, v]) => [k, recurse(v)]));

    ancestors.delete(value);
    return result;
}

/**
 * Parse a local date and time.
 *
 * @returns the timestamp in milliseconds, or NaN if the input is invalid
 */
function parseTimestamp(date, time) {

    if (typeof date !== 'string' || typeof time !== 'string' ||
        !DATE_PATTERN.test(date) || !TIME_PATTERN.test(time))
        return NaN;

    const parsed = new Date(`${date}T${time}`);

    // reject days that roll over into the next month, such as 2026-02-30
    return parsed.getDate() === Number(date.slice(8)) ? parsed.getTime() : NaN;
}

const isName = value => typeof value === 'string' && value !== '';

/**
 * get an activity by name
 *
 * query: ?name=...
 */
router.get('/', function (req, res) {

    const {name} = req.query;

    if (!name)
        return res.render('index', {title: 'Schedule App'});

    const activity = isName(name) && model.getContainer().activities.get(name);

    if (!activity)
        return res.status(404).json({error: `activity not found: ${name}`});

    return res.json({activity: serialize(activity)});
});

/**
 * schedule activities by names
 *
 * body: {"names": ["..."], "date": "YYYY-MM-DD", "time": "HH:mm", "mode": "JIT" | "ASAP"}
 */
router.post('/schedule', parseJson, function (req, res) {

    const {names, date, time, mode} = req.body || {};

    if (!Array.isArray(names) || names.length === 0 || !names.every(isName))
        return res.status(400).json({error: 'names must be a non-empty array of strings'});

    if (!MODES.includes(mode))
        return res.status(400).json({error: `mode must be one of: ${MODES.join(', ')}`});

    const timestamp = parseTimestamp(date, time);
    if (Number.isNaN(timestamp))
        return res.status(400).json({error: 'date (YYYY-MM-DD) and time (HH:mm) must be valid'});

    const {activities, actors} = model.getContainer();
    const uniqueNames = [...new Set(names)];

    // check every name before scheduling anything
    const missing = uniqueNames.filter(n => !activities.get(n));
    if (missing.length)
        return res.status(404).json({error: `activities not found: ${missing.join(', ')}`});

    const selected = uniqueNames.map(n => activities.get(n));
    selected.forEach(a => algorithm.schedule(a, actors, timestamp, mode));

    return res.json({activities: selected.map(a => serialize(a))});
});

/**
 * release an activity by name
 *
 * body: {"name": "..."}
 */
router.post('/release', parseJson, function (req, res) {

    const {name} = req.body || {};

    if (!isName(name))
        return res.status(400).json({error: 'name is required'});

    const {activities, actors} = model.getContainer();
    const activity = activities.get(name);

    if (!activity)
        return res.status(404).json({error: `activity not found: ${name}`});

    algorithm.release(activity, actors);
    return res.json({activity: serialize(activity)});
});

/**
 * answer errors, including malformed JSON bodies, as JSON
 */
router.use(function (err, req, res, next) {

    if (res.headersSent)
        return next(err);

    const status = err.status || 500;

    if (status >= 500)
        console.error(err);

    return res.status(status).json({error: status >= 500 ? 'internal server error' : err.message});
});

module.exports = router;