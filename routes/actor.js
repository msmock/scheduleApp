const express = require('express');
const model = require('../lib/model');

const router = express.Router();

/**
 * get the state of an actor
 */
router.get('/', function(req, res) {

  const { name: actorName, state } = req.query;

  if (!actorName) return;

  const actor = model.getContainer().actors.get(actorName);

  if (state) {
    res.render('state', {
      title: `State: ${actorName}/${state}`,
      state: actor.state(state)
    });
  } else {
    res.render('actor', {
      title: `Actor: ${actorName}`,
      actor
    });
  }
});

module.exports = router;
