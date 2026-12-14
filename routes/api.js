const express = require('express');
const model = require('../lib/model');

const router = express.Router();

router.get('/', function(req, res, next) {
  res.json({
    message: 'Welcome to the schedule App api!'
  });
});

/**
 * get all activities
 */
router.get('/activities', function(req, res, next) {
  const container = model.getContainer();
  res.json(Array.from(container.activities.values()));
});

/**
 * get all actors
 */
router.get('/actors', function(req, res, next) {
  const container = model.getContainer();
  res.json(Array.from(container.actors.values()));
});

/**
 * return all actions which have a start and end date
 */
router.get('/actions', function(req, res) {
  const container = model.getContainer();

  const actions = Array.from(container.activities.values())
      .filter(activity => activity.start && activity.end)
      .flatMap(activity => activity.actions());

  res.json(actions);
});


module.exports = router;
