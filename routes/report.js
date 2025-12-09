var express = require('express');
var router = express.Router();
var {appLogger} = require('../utils/logger.js')

/* GET report page. */
router.get('/', function(req, res, next) {
  // appLogger.log('info', 'Index Route');
  res.render('report');
});

module.exports = router;
