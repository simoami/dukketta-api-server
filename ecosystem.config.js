module.exports = {
  apps: [{
    name: 'app',
    script: './server/server.js',
    port: 3000,
    instances: 'max',
    exec_mode: 'cluster'
  }]
};
