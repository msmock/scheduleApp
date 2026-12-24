const express = require('express');
const model = require('../lib/model');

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

module.exports = router;
