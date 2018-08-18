const debug = require('debug')('app:mixins:timestamp');

const warn = (options, message) => {
  if (!options.silenceWarnings) {
    debug('[WARN]', message);
  }
};

module.exports = (Model, bootOptions = {}) => {

  debug('Timestamp mixin for Model %s', Model.modelName, bootOptions);

  const options = Object.assign({
    createdAt: 'createdAt',
    updatedAt: 'updatedAt',
    createdBy: 'createdBy',
    updatedBy: 'updatedBy',
    required: true,
    validateUpsert: false, // default to turning validation off
    silenceWarnings: false
  }, bootOptions);

  debug('options', options);

  if (options.validateUpsert === false && Model.settings.validateUpsert) {
    Model.settings.validateUpsert = false;
    warn(options, `${Model.pluralModelName} settings.validateUpsert was overriden to false`);
  }

  if (Model.settings.validateUpsert && options.required) {
    warn(
      options,
      `Upserts for ${Model.pluralModelName} will fail when validation is turned on and time stamps are required`
    );
  }

  // Model is the model class
  // options is an object containing the config properties from model definition
  Model.defineProperty(options.createdAt, {
    type: Date,
    required: options.required,
    defaultFn: 'now'
  });

  Model.defineProperty(options.updatedAt, {
    type: Date
    // required: options.required,
  });

  // Operation hook to handle the date info
  // Update createdAt on model creation and updatedAt on model update
  Model.observe('before save', (ctx, next) => {

    if (ctx.options && ctx.options.skipUpdatedAt) {
      debug('ctx.options.skipUpdatedAt is set for model', Model.modelName);
      next();
      return;
    }

    if (ctx.instance) {
      debug(
        '%s.%s before save: %s',
        ctx.Model.modelName,
        options.updatedAt,
        ctx.instance.id
      );
      ctx.instance[options.updatedAt] = new Date();
    } else {
      debug(
        '%s.%s before update matching %j',
        ctx.Model.pluralModelName,
        options.updatedAt,
        ctx.where
      );
      ctx.data[options.updatedAt] = new Date();
    }

    // const isNewInstance = !ctx.instance;
    // // update timestamp
    // if (isNewInstance) {
    //   debug('%s.%s before save: %s', ctx.Model.modelName, options.updatedAt, ctx.instance.id);
    //   ctx.instance[options.createdAt] = new Date();
    // } else {
    //   debug('%s.%s before update matching %j', ctx.Model.pluralModelName, options.updatedAt, ctx.where);
    //   ctx.data[options.updatedAt] = new Date();
    // }

    // Update the user info
    const { accessToken } = ctx.options;
    if (!accessToken) {
      next();
      return;
    }

    if (ctx.instance) {
      ctx.instance[options.createdBy] = accessToken.userId;
    } else {
      ctx.data[options.updatedBy] = accessToken.userId;
    }
    next();
  });

};
