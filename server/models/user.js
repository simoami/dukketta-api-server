// const request = require('request');
// const debug = require('debug')('app:models:user');
const Promise = require('bluebird');
const sgMail = require('@sendgrid/mail');
const app = require('../server');


module.exports = (UserModel) => {

  const sgConfig = app.get('sendgrid');
  sgMail.setApiKey(sgConfig.key);
  sgMail.setSubstitutionWrappers('{{', '}}');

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


  // user exists custom api call fet per mi
  UserModel.isRegistered = (username) => {

    if (!username) {
      return Promise.reject(new Error('username field is required'));
    }
    return UserModel.findOne({
        where: {
          or: [
            { username: username },
            { email: username }
          ]
        }
    })
      .then(user => !!user);
  };

  UserModel.verifyEmail = (userId) => {
    return UserModel.findById(userId)
      .then((user) => {
        if (!user) {
          const err = new Error(`User not found: ${userId}`);
          err.statusCode = 404;
          err.code = 'USER_NOT_FOUND';
          return Promise.reject(err);
        }
        if (user.emailVerified) {
          const err = new Error(`User ${userId} is already verified`);
          err.statusCode = 400;
          err.code = 'USER_ALREADY_VERIFIED';
          return Promise.reject(err);
        }
        return verifyUser(user);
      });
  };

  UserModel.confirmEmail = (userId, token) => {

    return UserModel.findById(userId)
      .then((user) => {
        let err;
        if (!user) {
          err = new Error(`User not found: ${userId}`);
          err.statusCode = 404;
          err.code = 'USER_NOT_FOUND';
          return Promise.reject(err);
        }
        if (user.emailVerified) {
          err = new Error(`User ${userId} is already verified`);
          err.statusCode = 400;
          err.code = 'USER_ALREADY_VERIFIED';
          return Promise.reject(err);
        }
        if (user.verificationToken !== token) {
          err = new Error(`Invalid token: ${token}`);
          err.statusCode = 400;
          err.code = 'INVALID_TOKEN';
          return Promise.reject(err);
        }

        user.verificationToken = null;
        user.emailVerified = true;
        return user.save();
      });
  };

  UserModel.remoteMethod('isRegistered', {
    accepts: [
      {
        arg: 'username',
        type: 'string',
        http: {
          source: 'path'
        },
        description: 'user\'s username or email'
      }
    ],
    returns: { root: true, type: 'boolean' },
    http: { verb: 'get', 'path': '/:username/exists' },
    description: 'Checks for a registered user by username or email'
  });

  UserModel.remoteMethod(
    'verifyEmail',
    {
      description: 'Re-sends a verification email to the current identity',
      accepts: [
        { arg: 'id', type: 'any', http: getUserIdFromRequestContext }
      ],
      http: { verb: 'post', path: '/verify' }
    }
  );

  UserModel.remoteMethod(
    'confirmEmail',
    {
      description: 'Confirm a user registration with identity verification token.',
      accepts: [
        { arg: 'uid', type: 'string', required: true },
        { arg: 'token', type: 'string', required: true },
        { arg: 'redirect', type: 'string' }
      ],
      http: { verb: 'get', path: '/confirm' }
    }
  );

  // Remote method after hooks


  // Strip off protected properties from overrides

  UserModel.observe('before save', (ctx, next) => {
    if (ctx.isNewInstance) {
      // skip new instance
      return next();
    }
    if (!ctx.where && !ctx.instance) {
      return next();
    }

    // prevent  password prop change, unless calling setPassword (via password reset)
    if (!ctx.options.setPassword) {
      if (ctx.data) {
        delete ctx.data.password;
      } else {
        const user = ctx.instance;
        user.password = undefined;
      }
    }
    return next();
  });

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

  // send password reset link when requested
  UserModel.on('resetPasswordRequest', (info) => {

    const publicUrl = app.get('publicUrl');
    const passwordResetUrl = app.get('passwordResetUrl');
    const url = `${publicUrl}${passwordResetUrl}?access_token=${info.accessToken.id}`;
    const fullName = `${info.user.firstName} ${info.user.lastName}`;

    const msg = {
      to: {
        name: fullName,
        email: info.email
      },
      from: {
        name: 'Dukketta',
        email: 'noreply@dukketta.com'
      },
      html: ' ',
      templateId: 'd-f76afd1ed74a431a92fb3573ffbb6be8',
      dynamicTemplateData: {
        fname: info.user.firstName,
        lname: info.user.lastName,
        link: url,
        subject: 'Reset Your Password',
        typeOfAction: 'password reset'
      },
      category: 'transactional'
    };
    sgMail.send(msg)
      .then(() => {
        app.log.info(`[Email] Password Reset sent to ${fullName} <${info.email}> with token: ${info.accessToken.id}`);
      })
      .catch((error) => {
        app.log.error('[Email] Error sending Password Reset', error.toString());
      });
  });

  UserModel.afterRemote('create', (ctx, user, next) => {

    verifyUser(user)
      .then(() => next())
      .catch(next);
  });

  UserModel.afterRemote('confirmEmail', (ctx, inst, next) => {
    if (ctx.args.redirect !== undefined) {
      if (!ctx.res) {
        next(new Error('The transport does not support HTTP redirects.'));
        return;
      }
      ctx.res.location(ctx.args.redirect);
      ctx.res.status(302);
    }
    next();
  });

  UserModel.afterRemote('changePassword', (ctx, user, next) => {

    const userId = ctx.args.id;
    notifyPasswordChange(userId)
      .then(next);
    app.log.info(`Password Changed for user ${userId}`);

  });

  UserModel.afterRemote('setPassword', (ctx, usr, next) => {

    const userId = ctx.args.id;
    notifyPasswordChange(userId)
      .then(next);
    app.log.info(`Password Reset for user ${userId}`);
  });

  // Helper Functions

  /**
   * Generates a token to be used for password recovery or email verification
   */
  function generateToken() {
    return new Promise((resolve, reject) => {
      UserModel.generateVerificationToken(null, null, (err, token) => {
        if (err) {
          reject(err);
          return;
        }
        resolve(token);
      });
    });
  }

  /**
   * Fetch the userId from the context object
   * @param ctx
   * @return {*}
   */
  function getUserIdFromRequestContext(ctx) {
    const token = ctx.req.accessToken;
    if (!token) {
      return null;
    }
    const hasPrincipalType = 'principalType' in token;
    if (hasPrincipalType && token.principalType !== UserModel.modelName) {
      // We have multiple user models related to the same access token model
      // and the token used to authorize reset-password request was created
      // for a different user model.
      const err = new Error('Access Denied');
      err.statusCode = 403;
      throw err;
    }

    return token.userId;
  }

  /**
   * Notify of password change, either via recovery or direct change
   * @param userId
   * @return {*|PromiseLike<T | never>|Promise<T | never>}
   */
  function notifyPasswordChange(userId) {
    return UserModel.findById(userId)
      .then((user) => {

        if (!user) {
          const err = new Error(`User ${userId} not found`);
          Object.assign(err, {
            code: 'USER_NOT_FOUND',
            statusCode: 401
          });
          return Promise.reject(err);
        }

        const fullName = `${user.firstName} ${user.lastName}`;

        const msg = {
          to: {
            name: fullName,
            email: user.email
          },
          from: {
            name: 'Dukketta',
            email: 'noreply@dukketta.com'
          },
          html: ' ',
          templateId: 'd-7e1fa92a827d4edaa80513d446bf3ecc',
          dynamicTemplateData: {
            fname: user.firstName,
            lname: user.lastName,
            subject: 'Your password has changed'
          },
          category: 'transactional'
        };
        return sgMail.send(msg)
          .then(() => {
            app.log.info(`[Email] Password Change notification sent to ${fullName} <${user.email}>`);
          })
          .catch((error) => {
            app.log.error('[Email] Error sending Password Change notification', error.toString());
          });
      });
  }

  /**
   * Regenerates the verification token and sends it to the passed user for confirmation
   * @param user
   * @return {Promise<[ClientResponse , {}] | never | never | never>}
   */
  function verifyUser(user) {
    let verificationToken;
    return generateToken()
      .then((token) => {
        verificationToken = token;
        user.verificationToken = token;
        return user.save();
      })
      .then(() => {

        const publicServerUrl = app.get('publicServerUrl');
        const restApiRoot = app.get('restApiRoot');
        const modelPath = UserModel.http.path;

        const publicUrl = app.get('publicUrl');
        const verifiedPath = app.get('verifiedUrl');
        const verifiedUrl = `${publicUrl}${verifiedPath}`;
        const confirmUserUrl = UserModel.sharedClass.findMethodByName('confirmEmail').http.path; // app.get('confirmUserUrl');
        const url = `${publicServerUrl}${restApiRoot}${modelPath}${confirmUserUrl}?token=${verificationToken}&uid=${user.id}&redirect=${verifiedUrl}`;

        const fullName = `${user.firstName} ${user.lastName}`;

        const msg = {
          to: {
            name: fullName,
            email: user.email
          },
          from: {
            name: 'Dukketta',
            email: 'noreply@dukketta.com'
          },
          html: ' ',
          templateId: 'd-9ff766d1cb204433877ced1bb8b1178e',
          dynamicTemplateData: {
            fname: user.firstName,
            lname: user.lastName,
            link: url,
            subject: 'Welcome to Dukketta! Confirm Your Email'
          },
          category: 'transactional'
        };
        return sgMail.send(msg)
          .then(() => {
            app.log.info(`[Email] Confirm Email notification sent to ${fullName} <${user.email}>`);
          })
          .catch((error) => {
            app.log.error('[Email] Error sending Confirm Email notification', error.toString());
          });
      });
  }

};
