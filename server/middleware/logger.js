const bunyan = require('bunyan');
const bunyanMiddleware = require('bunyan-middleware');
const {
  name
} = require('../../package.json');
const app = require('../server');

module.exports = () => {

  function requestFilter(req) {

    return (req.url.indexOf('/api') === -1);

    // if (['/readiness', '/liveness', '/healthcheck', '/healthz', '/api']
    //   .indexOf(req.url) === -1) {
    //   return true;
    // }
    // return false;
  }

  function additionalParams(req) {
    const props = {};
    if (req.accessToken) {
      props.accessToken = req.accessToken.id;
      props.userId = req.accessToken.userId;
    }
    if (req.userId) {
      props.userId = req.userId;
    }
    return props;
  }

  const logger = bunyan.createLogger({
    name
  });
  app.log = logger;

  // log unhandled execpetions
  process.on('uncaughtException', (err) => {
    logger.fatal(err, 'Unhandled Exception');
    throw err;
  });

  process.on('uncaughtRejection', (err) => {
    logger.fatal(err, 'Unhandled Rejection');
    throw err;
  });

  return bunyanMiddleware({
    headerName: 'X-Request-Id',
    propertyName: 'txnId',
    logName: 'txnId',
    requestStart: false,
    obscureHeaders: [],
    logger: logger,
    filter: requestFilter,
    additionalRequestFinishData: additionalParams
  });
};
