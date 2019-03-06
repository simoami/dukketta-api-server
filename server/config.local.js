module.exports = {
  restApiRoot: '/api/v1',
  host: process.env.HOST || '0.0.0.0',
  port: process.env.PORT || 3000,
  publicUrl: process.env.PUBLIC_URL || 'https://localhost:3000',
  publicServerUrl: process.env.PUBLIC_SERVER_URL || 'http://localhost:5000',
  passwordResetUrl: process.env.PW_RESET_URL || '/#/reset-password',
  verifiedUrl: process.env.VERIFIED_URL || '/#/verified',
  sendgrid: {
    key: process.env.SENDGRID_API_KEY || 'no key provided'
  },
  reportingService: {
    url: process.env.REPORTING_SERVICE_URL || 'http://reporting-service:8080'
  }
};
