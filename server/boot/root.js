module.exports = (server) => {
  // Install a `/` route that returns server status
  const router = server.loopback.Router();
  router.get('/', server.loopback.status());
  // const commitRef = process.env.APP_COMMIT_REF || 'N/A'
  // const buildDate = process.env.APP_BUILD_DATE || new Date().toISOString()
  server.use(router);
};
