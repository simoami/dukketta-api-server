module.exports = () => {
  return function logError(err, req, res, next) {
    if (req.log) {
      req.log.error(err);
    }
    next(err);
  };
};
