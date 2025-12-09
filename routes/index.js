var express = require('express');
var router = express.Router();
var {appLogger} = require('../utils/logger.js')

/* GET home page. */
router.get('/', function(req, res, next) {
  // appLogger.log('info', 'Index Route');
  res.render('index', { title: 'Express' });
});


module.exports = router;
