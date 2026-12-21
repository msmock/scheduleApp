const express = require('express');
const model = require('../lib/model');
const algorithm = require('../lib/algorithm');

const router = express.Router();

/**
 *
 */
router.get('/', function (req, res) {

    const {name, action, date, time, mode} = req.query;

    if (!name) {
        return res.render('index', {title: 'Schedule App'});
    }

    const container = model.getContainer();
    const {activities} = container;
    const activity = activities.get(name);

    return res.render('activity', {title: `Activity: ${name}`, activity});

});

/**
 *
 */
router.get('/schedule', function (req, res) {

    const {name, date, time, mode} = req.query;

    if (!name) {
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
 *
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
 *
 */
router.get('/dialog', function (req, res) {

    const {name, date, time, mode} = req.query;

    if (!name) {
        return res.render('index', {title: 'Schedule App'});
    }

    const container = model.getContainer();
    const {activities, actors} = container;
    const activity = activities.get(name);

    return res.render('scheduleForm', {title: `Activity: ${name}`, activity});
});


module.exports = router;