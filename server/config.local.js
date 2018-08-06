module.exports = {
  restApiRoot: '/api/v1',
  host: process.env.HOST || '0.0.0.0',
  port: process.env.PORT || 3000,
  publicUrl: process.env.PUBLIC_URL || 'https://localhost:3000',
  passwordResetUrl: process.env.PW_RESET_URL || '/#/reset-password',
  sendgrid: {
    key: process.env.SENDGRID_API_KEY || 'no key provided'
  }
};
