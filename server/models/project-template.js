const Promise = require('bluebird');
const app = require('../server');
const Joi = require('joi');
const common = require('../lib/common');

module.exports = (ProjectTemplate) => {

  const createTemplateRequestSchema = Joi.object().keys({
    projectId: Joi.string().guid().required(),
    name: Joi.string().min(1).max(80).required(),
    description: Joi.string().max(255).allow('').allow(null),
    currency: Joi.string().allow('').allow(null),
    shared: Joi.boolean()
  });

  ProjectTemplate._create = (body, req) => {

    const { error } = Joi.validate(body, createTemplateRequestSchema);
    if (error) {
      error.status = 400;
      return Promise.reject(error);
    }

    const data = {};

    return getProject(body.projectId)
      .then(project => addProject(data, project))
      .then(project => getEntities(data, project)
          .then(() => ({
            data: common.toBase64(JSON.stringify(data)),
            name: body.name,
            description: body.description,
            currency: project.currency,
            shared: body.shared,
            userId: common.getUserId(req)
          })))
      .then(record => ProjectTemplate.create(record));
  };

  function getProject(projectId) {
    const { Project } = app.models;
    return Project.findById(projectId, { include: 'entities' });
  }

  function addProject(data, project) {
    Object.assign(data, {
      name: project.name,
      description: project.description,
      startPeriod: project.startPeriod,
      currency: project.currency
    });
    return project;
  }

  function getEntities(data, project) {
    const { entities } = project.toJSON();
    data.entities = [];
    return Promise.map(entities, (entity) => {
      const jsonEntity = {
        name: entity.name,
        description: entity.description,
        type: entity.type,
        assemblies: []
      };
      data.entities.push(jsonEntity);
      return getAssemblies(entity)
        .then((assemblies) => {
          return Promise.map(assemblies, (assembly) => {
            const jsonAssembly = {
              name: assembly.name,
              description: assembly.description,
              flows: []
            };
            jsonEntity.assemblies.push(jsonAssembly);
            return getFlows(assembly)
              .then((flows) => {
                jsonAssembly.flows = flows.map(flow => ({
                  name: flow.name,
                  description: flow.description,
                  type: flow.type,
                  balanceSheet: flow.balanceSheet,
                  balanceSheetSubcategory: flow.balanceSheetSubcategory,
                  cashFlow: flow.cashFlow,
                  profitLoss: flow.profitLoss,
                  profitLossSubcategory: flow.profitLossSubcategory,
                  // assetUsefulLife: flow.assetUsefulLife,
                  // initialQuantity: flow.initialQuantity,
                  // unitPrice: flow.unitPrice,
                  source: flow.source
                }));
              });
          });
      });
    });
  }

  function getAssemblies(entity) {
    const { Assembly } = app.models;
    return Assembly.find({ entityId: entity.id });
  }

  function getFlows(assembly) {
    const { Flow } = app.models;
    return Flow.find({ assemblyId: assembly.id });
  }

  // Rest Remoting Definitions

  ProjectTemplate.remoteMethod('_create', {
    'accepts': [
      {
        'arg': 'data',
        'type': 'object',
        'http': {
          'source': 'body'
        }
      },
      {
        'arg': 'req',
        'type': 'object',
        'http': {
          'source': 'req'
        }
      }
    ],
    'returns': {
      'root': true,
      'type': 'project-template'
    },
    'http': {
      'verb': 'post',
      'path': '/'
    }
  });

  // Access Control

  // limitToTenant
  ProjectTemplate.observe('access', (ctx, next) => {
    const { accessToken } = ctx.options;
    if (accessToken && accessToken.userId) {
      ctx.query.where = ctx.query.where || {};
      // Ensure records directly belong to user
      ctx.query.where.userId = accessToken.userId;
    }
    next();
  });


};
