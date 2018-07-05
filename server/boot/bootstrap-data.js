// const debug = require('debug')('app:boot:bootstrapData');

module.exports = (/* server */) => {

/*
  const { Role, RoleMapping, User } = server.models;
  if (server.get('env') === 'production') {
    return;
  }
  User.create([
    {
      firstName: 'Simo', lastName: 'Moujami', email: 'smoujami@dukketta.com', password: '***REMOVED***'
    },
    {
      firstName: 'Steve', lastName: 'Grevemeyer', email: 'sgrevemeyer@dukketta.com', password: '***REMOVED***'
    }
  ], (err, users) => {
    if (err) {
      debug('%j', err);
      return;
    }

    // Create projects, assign project owners and project team members

    // Create the admin role
    Role.create({
      name: 'admin'
    }, (err1, role) => {
      if (err1) {
        debug(err1);
        return;
      }
      debug('created role', role);

      // Make Simo an admin
      role.principals.create({
        principalType: RoleMapping.USER,
        principalId: users[0].id
      }, (err2, principal) => {
        if (err2) {
          debug(err2);
          return;
        }
        debug('Added user acl', principal);
      });
    });
  });
*/

};
