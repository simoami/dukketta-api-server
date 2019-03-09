module.exports = (server) => {
  // Install a `/` route that returns server status
  const router = server.loopback.Router();
  router.get('/', server.loopback.status());
  // const commitRef = process.env.APP_COMMIT_REF || 'N/A'
  // const buildDate = process.env.APP_BUILD_DATE || new Date().toISOString()
  server.use(router);

  console.log('>> SENDGRID_API_KEY', process.env.SENDGRID_API_KEY);
  console.log('>> MONGODB_HOST', process.env.MONGODB_HOST);
  console.log('>> MONGODB_PASSWORD', process.env.MONGODB_PASSWORD);
};
