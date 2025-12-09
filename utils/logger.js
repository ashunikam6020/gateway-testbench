const { createLogger, transports, format } = require("winston");
const { combine, timestamp, printf } = format;
const path = require('path');
const DailyRotateFile = require('winston-daily-rotate-file');
require("dotenv").config();

const appLogger = createLogger({
  level: 'info',
  transports: [
    new DailyRotateFile({
      level: 'info',
      dirname: path.join(__dirname, '../logs'),
      filename: 'app-%DATE%.log',
      datePattern: 'YYYY-MM-DD',
      maxFiles: '14d', // Retain logs for 14 days
      format: combine(
        timestamp({format: 'YYYY-MM-DD HH:mm:ss.SSS'}),
        printf(info => `${info.timestamp} ${info.level}: ${info.message}`)
      ),
    }),
    new DailyRotateFile({
      level: 'error',
      dirname: path.join(__dirname, '../logs'),
      filename: 'error-%DATE%.log',
      datePattern: 'YYYY-MM-DD',
      maxFiles: '14d', // Retain logs for 14 days
      
      format: combine(
        // format.label({ label: path.basename(process.argv[1]) }),
        timestamp({format: 'YYYY-MM-DD HH:mm:ss.SSS'}),
        printf(info => `${info.timestamp} ${info.level}: ${info.message}`)
      ),
    }),
    ...(process.env.NODE_ENV === "production"
      ? []
      : [
          new transports.Console({
            level: "debug",
            format: combine(
              format.colorize(),
              timestamp({format: 'YYYY-MM-DD HH:mm:ss.SSS'}),
              printf(info => `${info.timestamp} ${info.level}: ${info.message}`)
            ),
          }),
        ]),
  ],
});

module.exports = {appLogger};
