const express = require('express');
const model = require('../lib/model');
const algorithm = require('../lib/algorithm');

const router = express.Router();

router.get('/', function(req, res) {

  const { name, action, date, time, mode } = req.query;

  if (!name) {
    return res.render('index', { title: 'Schedule App' });
  }

  const container = model.getContainer();
  const { activities, actors } = container;
  const activity = activities.get(name);

  const renderList = () => res.render('activities', {
    title: 'Activities: ',
    activities: Array.from(activities.values())
  });

  switch (action) {

    case 'scheduleDialog':
      return res.render('scheduleForm', { title: `Activity: ${name}`, activity });

    case 'schedule':
      algorithm.schedule(activity, actors, new Date(`${date}T${time}`).getTime(), mode);
      return renderList();

    case 'release':
      algorithm.release(activity, actors);
      return renderList();

    default:
      return res.render('activity', { title: `Activity: ${name}`, activity });

  }
});

module.exports = router;