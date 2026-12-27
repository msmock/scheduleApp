const express = require('express');
const router = express.Router();

/**
* GET home page.
*/
router.get('/', function(req, res, next) {
  res.render('index', { title: 'Schedule App' });
});

/**
 * GET home page.
 */
router.get('/index', function(req, res, next) {
  res.render('index', { title: 'Schedule App' });
});

/**
 * GET gantt chart.
 */
router.get('/gantt', function(req, res, next) {
  res.render('gantt', { title: 'Gantt Chart' });
});

module.exports = router;
