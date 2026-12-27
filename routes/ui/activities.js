const express = require('express');
const model = require('../../lib/model');

const router = express.Router();

/**
 * get all activities
 */
router.get('/', function(req, res, next) {

  const container = model.getContainer();

    res.render('activities', {
      title: 'Activities',
      activities: Array.from(container.activities.values())
    });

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
