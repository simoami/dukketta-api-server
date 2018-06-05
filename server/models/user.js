// const request = require('request');
// const debug = require('debug')('app:models:user');

module.exports = (UserModel) => {
  // const debug = require('debug')('app:models:user');

  // const emailRe = /^([a-zA-Z0-9_\-.]+)@([a-zA-Z0-9_\-.]+)\.([a-zA-Z]{2,})$/;

  // UserModel.disableRemoteMethodByName('login');
  // UserModel.disableRemoteMethodByName('logout');
  // UserModel.disableRemoteMethodByName('exists');
  // UserModel.disableRemoteMethodByName('replaceById');
  // UserModel.disableRemoteMethodByName('patchOrCreate');
  // UserModel.disableRemoteMethodByName('replaceOrCreate');
  // UserModel.disableRemoteMethodByName('create');
  // UserModel.disableRemoteMethodByName('upsert');
  // UserModel.disableRemoteMethodByName('updateAll');
  // UserModel.disableRemoteMethodByName('updateAttributes');

  // UserModel.disableRemoteMethodByName('find');
  // UserModel.disableRemoteMethodByName('findById');
  // UserModel.disableRemoteMethodByName('findOne');
  // UserModel.disableRemoteMethodByName('deleteById');
  // UserModel.disableRemoteMethodByName('confirm');
  // UserModel.disableRemoteMethodByName('count');
  // UserModel.disableRemoteMethodByName('exists');
  // UserModel.disableRemoteMethodByName('resetPassword');
  // AccessTokens
  // UserModel.disableRemoteMethodByName('prototype.__get__accessTokens');
  // UserModel.disableRemoteMethodByName('prototype.__create__accessTokens');
  // UserModel.disableRemoteMethodByName('prototype.__delete__accessTokens');
  // UserModel.disableRemoteMethodByName('prototype.__updateById__accessTokens');
  // UserModel.disableRemoteMethodByName('prototype.__destroyById__accessTokens');
  // UserModel.disableRemoteMethodByName('prototype.__count__accessTokens');

  UserModel.validatesUniquenessOf('username', {
    message: 'Username already exists',
    allowBlank: true,
    allowNull: true
  });
  UserModel.validatesUniquenessOf('email', {
    message: 'email already exists',
    allowBlank: false,
    allowNull: false
  });

  // Remote method after hooks

  // Add stats to returned users


  // UserModel.getProjectEntities = (projectId) => {
  //
  //   Customer.deleteById = function(id, cb) {
  //     Customer.update({id: id}, {deleted: true}, cb);
  //   }
  //
  // };

  // UserModel.beforeRemote('getTokens', (ctx, user, next) => {
  //   if (ctx.req.accessToken.userId !== ctx.args.userId)  {
  //     const err = new Error();
  //     err.statusCode = 401;
  //     err.code = 'AUTHORIZATION_REQUIRED'
  //     next(err);
  //   }
  //   else {
  //     next();
  //   }
  // });

  // Strip off protected properties from overrides

  UserModel.observe('before save', (ctx, next) => {
    if (ctx.isNewInstance) {
      // skip new instance
      return next();
    }
    if (!ctx.where && !ctx.instance) {
      return next();
    }

    // protect the following properties from change
    if (ctx.data) {
      delete ctx.data.password;
    } else {
      const user = ctx.instance;
      user.password = undefined;
    }

    return next();
  });

  // Auto insert a default project on user creation

/*  UserModel.observe('after save', (ctx, next) => {

    if (!ctx.isNewInstance) {
      // skip existing users
      return next();
    }

    debug('Creating default project for new user', ctx.instance.id);
    return ctx.instance.projects.create({
      name: 'Default Project',
      description: 'Empty project structure',
      userId: ctx.instance.id
    }, next);
  });
*/

  // Validation Hook

  UserModel.beforeRemote('create', (ctx, user, next) => {
    const {
      body
    } = ctx.req;
    if (body && body.emailVerified) {
      body.emailVerified = false;
    }
    if (body.facebookId || body.twitterId) {
      next();
      return;
    }
    let err;
    if (!body.email && !body.username) {
      err = new Error('email or username is required');
      err.statusCode = 400;
      err.code = 'EMAIL_USERNAME_REQUIRED';
      next(err);
      return;
    }
    if (!body.password) {
      err = new Error('password is required');
      err.statusCode = 400;
      err.code = 'PASSWORD_REQUIRED';
      next(err);
      return;
    }
    if (!body.firstName) {
      err = new Error('firstName is required');
      err.statusCode = 400;
      err.code = 'FIRSTNAME_REQUIRED';
      next(err);
      return;
    }
    if (!body.lastName) {
      err = new Error('lastName is required');
      err.statusCode = 400;
      err.code = 'LASTNAME_REQUIRED';
      next(err);
      return;
    }
    // allow id generator to create new uuid
    delete body.id;
    next();
  });

  // Helper functions

  // Email related hooks
  // ref: https://github.com/strongloop/loopback-example-user-management/blob/master/common/models/user.js

  // send password reset link when requested
  UserModel.on('resetPasswordRequest', ( /* info */ ) => {
    // const url = 'http://' + config.host + ':' + config.port + '/reset-password';
    // const html = `Click <a href="' + url + '?access_token=${info.accessToken.id}">here</a> to reset your password`;
    //
    // User.app.models.Email.send({
    //   to: info.email,
    //   from: info.email,
    //   subject: 'Password reset',
    //   html: html
    // }, (err) => {
    //   if (err) {
    //     return console.log('> error sending password reset email');
    //   }
    //   console.log('> sending password reset email to:', info.email);
    // });
  });

  // render UI page after password change
  UserModel.afterRemote('changePassword', ( /* context, user, next */ ) => {
    // context.res.render('response', {
    //   title: 'Password changed successfully',
    //   content: 'Please login again with new password',
    //   redirectTo: '/',
    //   redirectToLinkText: 'Log in'
    // });
  });

  // render UI page after password reset
  UserModel.afterRemote('setPassword', ( /* context, user, next */ ) => {
    // context.res.render('response', {
    //   title: 'Password reset success',
    //   content: 'Your password has been reset successfully',
    //   redirectTo: '/',
    //   redirectToLinkText: 'Log in'
    // });
  });

};
