const statusCodes = require('node-status-codes');

function getUserId(req) {
  return req && req.accessToken && req.accessToken.userId;
}

function errorResponse(status) {
  const err = new Error(statusCodes[status]);
  err.statusCode = status;
  return Promise.reject(err);
}

function toBase64(s) {
  return Buffer.from(s).toString('base64');
}

function fromBase64(s) {
  return Buffer.from(s, 'base64').toString('ascii');
}

function copy(obj, include = [], exclude = []) {

  return Object.keys(obj || {}).reduce((target, k) => {

    if (exclude.length) {
      if (exclude.indexOf(k) < 0) {
        target[k] = obj[k];
      }
    } else if (include.indexOf(k) > -1) {
      target[k] = obj[k];
    }
    return target;
  }, {});
}

module.exports = {
  getUserId,
  errorResponse,
  fromBase64,
  toBase64,
  copy
};
