const express = require('express');
const model = require('../lib/model');
const algorithm = require('../lib/algorithm');

const router = express.Router();

/**
 * get the details of an activity by name
 * @param name the activity's name
 */
router.get('/', function (req, res) {

    const {name} = req.query;

    if (!name) {
        return res.render('index', {title: 'Schedule App'});
    }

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

    if (!name || !date || !time || !mode) {
        return res.render('index', {title: 'Schedule App'});
    }

    const container = model.getContainer();
    const {activities, actors} = container;
    const activity = activities.get(name);

    algorithm.schedule(activity, actors, new Date(`${date}T${time}`).getTime(), mode);

    const renderList = () => res.render('activities', {
        title: 'Activities: ',
        activities: Array.from(activities.values())
    });

    return renderList();
});

/**
 * release (unplan) a scheduled  activity
 * @param name the activity's name
 */
router.get('/release', function (req, res) {

    const {name} = req.query;

    if (!name) {
        return res.render('index', {title: 'Schedule App'});
    }

    const container = model.getContainer();
    const {activities, actors} = container;
    const activity = activities.get(name);

    algorithm.release(activity, actors);

    const renderList = () => res.render('activities', {
        title: 'Activities: ',
        activities: Array.from(activities.values())
    });

    return renderList();

});

/**
 * open the schedule dialog for an activity
 * @param name the activity's name
 */
router.get('/dialog', function (req, res) {

    const {name} = req.query;

    if (!name) {
        return res.render('index', {title: 'Schedule App'});
    }

    const container = model.getContainer();
    const {activities, actors} = container;
    const activity = activities.get(name);

    return res.render('scheduleForm', {title: `Activity: ${name}`, activity});
});


module.exports = router;