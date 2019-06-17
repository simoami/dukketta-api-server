module.exports = {
  apps: [{
    name: 'app',
    script: './server/server.js',
    port: 8080,
    instances: 'max',
    exec_mode: 'cluster'
  }]
};
