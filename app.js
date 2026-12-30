const createError = require('http-errors');
const express = require('express');
const path = require('path');

const cookieParser = require('cookie-parser');
const logger = require('morgan');

// the HTTP routes
const indexRouter = require('./routes/ui');
const actorsRouter = require('./routes/ui/actors');
const actorRouter = require('./routes/ui/actor');
const activitiesRouter = require('./routes/ui/activities');
const activityRouter = require('./routes/ui/activity');

// api
const activityApi = require('./routes/api/activity');
const actorApi = require('./routes/api/actor');

// the app
const app = express();

// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'ejs');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));

// the HTTP routes for the UI
app.use('/', indexRouter);
app.use('/actors', actorsRouter);
app.use('/actor', actorRouter);
app.use('/activities', activitiesRouter);
app.use('/activity', activityRouter);

// the api
app.use('/api/v1/activity', activityApi);
app.use('/api/v1/actor', actorApi);

// initialize the world model
const initializer = require('./bugModel');
initializer.init();

// catch 404 and forward to error handler
app.use(function(req, res, next) {
  next(createError(404));
});


/**
 * error handler
 */
app.use((err, req, res, next) => {

  const isDev = true;

  // if a response is already streaming, let Express close it
  if (res.headersSent) return next(err);

  const status = err.status || err.statusCode || 500;
  if (status >= 500) console.error(err);

  // don't leak internal error details outside development
  const message = isDev || status < 500 ? err.message : 'Internal Server Error';
  res.status(status);

  if (req.originalUrl.startsWith('/api/')) {
    return res.json({error: {status, message}});
  }

  res.render('error', {message, error: isDev ? err : {}});
});

module.exports = app;
