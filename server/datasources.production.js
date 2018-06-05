module.exports = {
  nosqlDS: {
    host: process.env.MONGODB_HOST || 'localhost',
    port: process.env.MONGODB_PORT || 27017,
    database: process.env.MONGODB_DATABASE || 'dukketta',
    user: process.env.MONGODB_USER || 'dukketta-user',
    password: process.env.MONGODB_PASSWORD || '***REMOVED***',
    name: 'nosqlDS',
    connector: 'mongodb'
  }
};
