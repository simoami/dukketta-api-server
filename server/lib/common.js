const statusCodes = require('node-status-codes');

function getUserId(req) {
  return req && req.accessToken && req.accessToken.userId;
}

function errorResponse(status) {
  const err = new Error(statusCodes[status]);
  err.statusCode = status;
  return Promise.reject(err);
}

module.exports = {
  getUserId,
  errorResponse
};
