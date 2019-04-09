const Promise = require('bluebird');

const common = require('../lib/common');
const app = require('../server');

module.exports = (Project) => {


  Project.observe('before save', (ctx, next) => {

    // Assign current user as userId if new instance
    if (ctx.instance) {
      const { accessToken } = ctx.options;
      if (accessToken && accessToken.userId) {
        ctx.instance.userId = accessToken.userId;
      }
    }
    next();
  });

  Project.observe('after save', (ctx, next) => {

    // force include related entities when not fetched. By default included entities do not work with create() and update.
    // So we polyfill with an empty array.
    if (ctx.instance) {
      Object.keys(Project.relations).forEach((related) => {
        ctx.instance.__data[related] = ctx.instance.__data[related] || [];
      });
    }
    next();
  });

  // If project is created from a template, load template and recreate the hierarchy
  Project.afterRemote('create', (ctx, inst, next) => {

    const { id: projectId, userId, templateId } = inst;

    // If created from a template, build the project hierarchy
    if (!templateId) {
      next();
      return;
    }

    const { ProjectTemplate } = app.models;

    ProjectTemplate.findById(templateId)
      .then((template) => {
        // deserialize and return the template project hierarchy
        return JSON.parse(common.fromBase64(template.data));
      })
      .then((data) => {

        // promise get forked here for each entity
        return Promise.map(data.entities, (entity) => {
          const jsonEntity = {
            name: entity.name,
            description: entity.description,
            type: entity.type,
            projectId,
            userId
          };

          // return createAssemblies(entity.assemblies)
          //   .then((assemblies))
          return createEntity(
            jsonEntity,
            entity.assemblies,
            { accessToken: ctx.req.accessToken }
            );
        });
      })
      // forked entity promises get merge back here
     .then(() => next());
  });

  // Functions

  function createEntity(entity, assemblies, options) {

    const { Entity } = app.models;
    return Entity.create(entity, options);
  }

  // Fetch operations should be constrained to the current user
  // limitToTenant
  Project.observe('access', /* limitToTenant */(ctx, next) => {
    const { accessToken } = ctx.options;
    if (accessToken && accessToken.userId) {
      ctx.query.where = ctx.query.where || {};
      // Ensure records directly belong to user
      // ctx.query.where.userId = accessToken.userId;
    }
    next();
  });
};
