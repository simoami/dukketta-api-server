const request = require('request');
const Promise = require('bluebird');
const common = require('../lib/common');
const app = require('../server');
const Joi = require('joi');

module.exports = (Assembly) => {

  Promise.promisifyAll(request);

  Assembly.validatesLengthOf('name', { min: 1, max: 80 });
  Assembly.validatesLengthOf('description', { min: 1, max: 255 });
  Assembly.validatesPresenceOf('entityId');
  Assembly.validatesPresenceOf('projectId');

  const assemblySchema = Joi.object().keys({
    id: Joi.string().guid(),
    name: Joi.string().min(1).max(80).required(),
    description: Joi.string().max(255).allow('').allow(null),
    entityId: Joi.string().guid().required(),
    projectId: Joi.string().guid().required()
  });

  const updateAssemblySchema = Joi.object().keys({
    id: Joi.string().guid(),
    name: Joi.string().min(1).max(80),
    description: Joi.string().max(255).allow('').allow(null),
    entityId: Joi.string().guid(),
    projectId: Joi.string().guid(),
    sortOrder: Joi.number()
  });

  // Method Implementation

  Assembly._find = (entityId) => {
    const options = {
      json: true,
      headers: {
        'content-type': 'application/json'
      }
    };
    // TODO ensure user owns entity
    return request.getAsync(`https://testapi.dukketta.com/api/v1/entities/${entityId}`, options)
      .then((res) => {
        if (res.statusCode >= 300) {
          return common.errorResponse(res.statusCode);
        }
        return (res.body || []).map(v => Assembly.mapDataToModel(v));
      });
  };

  Assembly._findById = (id) => {
    const options = {
      json: true,
      headers: {
        'content-type': 'application/json'
      }
    };
    // TODO ensure user owns object
    return request.getAsync(`https://testapi.dukketta.com/api/v1/assemblies/${id}`, options)
      .then((res) => {
        if (res.statusCode >= 300) {
          return common.errorResponse(res.statusCode);
        }
        return Assembly.mapDataToModel(res.body);
      });
  };

  Assembly._create = (body, req) => {

    const { error } = Joi.validate(body, assemblySchema);
    if (error) {
      error.status = 400;
      return Promise.reject(error);
    }

    // TODO Ensure user owns entity

    const data = Object.assign({}, body);
    const { Entity } = app.models;

    return appendUser(data, req)
      .then(() => Entity.findById(data.entityId))
      .then((entity) => {

        if (entity.userId !== data.userId || (data.entityId && data.entityId !== entity.id)) {
          const err = new Error('Access Denied');
          err.statusCode = 403;
          err.code = 'ACCESS_DENIED';
          Promise.reject(error);
        }
        data.projectId = entity.projectId;
        return entity;
      })
      .then(() => {

        const options = {
          json: Assembly.mapModelToData(data),
          headers: {
            'content-type': 'application/json'
          }
        };
        // TODO ensure user owns entity and project
        return request.postAsync('https://testapi.dukketta.com/api/v1/assemblies', options)
          .then((res) => {
            if (res.statusCode >= 300) {
              return common.errorResponse(res.statusCode);
            }
            return Assembly.mapDataToModel(res.body);
          });
      });
  };

  Assembly._updateById = (id, body, req) => {

    const { error } = Joi.validate(body, updateAssemblySchema);
    if (error) {
      error.status = 400;
      return Promise.reject(error);
    }

    // TODO Add role owner check to ensure user owns entity
    const userId = common.getUserId(req);
    const data = Object.assign({}, body);
    data.id = id;
    const { Entity } = app.models;

    return Entity.findById(data.entityId)
      .then((entity) => {

        if (entity.userId !== userId || (data.entityId && data.entityId !== entity.id)) {
          const err = new Error('Access Denied');
          err.statusCode = 403;
          err.code = 'ACCESS_DENIED';
          Promise.reject(error);
        }
        data.projectId = entity.projectId;
        return entity;
      })
      .then(() => {

        const options = {
          json: Assembly.mapModelToData(data),
          headers: {
            'content-type': 'application/json'
          }
        };
        return request.putAsync(`https://testapi.dukketta.com/api/v1/assemblies/${id}`, options)
          .then((res) => {
            if (res.statusCode >= 300) {
              return common.errorResponse(res.statusCode);
            }
            return Assembly.mapDataToModel(res.body);
          });
      });
  };

  Assembly._deleteById = (id) => {
    const options = {
      json: true,
      headers: {
        'content-type': 'application/json'
      }
    };
    // TODO ensure user owns object
    return request.deleteAsync(`https://testapi.dukketta.com/api/v1/assemblies/${id}`, options)
      .then((res) => {
        if (res.statusCode >= 300) {
          return common.errorResponse(res.statusCode);
        }
        return res;
      });
  };

  Assembly.find_Flows = (assemblyId) => {

    const { Flow } = app.models;
    const options = {
      json: true,
      headers: {
        'content-type': 'application/json'
      }
    };

    return request.getAsync(`https://testapi.dukketta.com/api/v1/assemblies/${assemblyId}/flows`, options)
      .then((res) => {
        if (res.statusCode >= 300) {
          return common.errorResponse(res.statusCode);
        }
        return (res.body || []).map(v => Flow.mapDataToModel(v));
      });
  };

  Assembly.rearrangeById = (id, data, req) => {

    const { Entity } = app.models;

    // TODO ensure user owns object
    return Assembly
      ._findById(id)
      .then(assembly => Entity.find_Assemblies(assembly.entityId))
      .then((assemblies) => {

        const items = assemblies.slice(0);
        const item = items.splice(data.fromIndex, 1)[0];
        items.splice(data.toIndex, 0, item);

        const promises = items.reduce((arr, obj, idx) => {
          const newData = {
            entityId: obj.entityId,
            sortOrder: idx
          };
          arr.push(Assembly._updateById(obj.id, newData, req));
          return arr;
        }, []);
        return Promise.all(promises);
      });
  };

  // Rest Remoting Definitions

  Assembly.remoteMethod('_find', {
    'accepts': [
      {
        'arg': 'entityId',
        'type': 'string',
        'http': {
          'source': 'query'
        }
      }
    ],
    'returns': {
      'root': true,
      'type': ['assembly']
    },
    'http': {
      'verb': 'get',
      'path': '/'
    }
  });

  Assembly.remoteMethod('_findById', {
    'accepts': [
      {
        'arg': 'id',
        'type': 'string',
        'http': {
          'source': 'path'
        }
      }
    ],
    'returns': {
      'root': true,
      'type': 'assembly'
    },
    'http': {
      'verb': 'get',
      'path': '/:id'
    }
  });

  Assembly.remoteMethod('_create', {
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
      'type': 'assembly'
    },
    'http': {
      'verb': 'post',
      'path': '/'
    }
  });

  Assembly.remoteMethod('_updateById', {
    'accepts': [
      {
        'arg': 'id',
        'type': 'string',
        'http': {
          'source': 'path'
        }
      },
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
      'type': 'assembly'
    },
    'http': {
      'verb': 'put',
      'path': '/:id'
    }
  });

  Assembly.remoteMethod('_deleteById', {
    'accepts': [
      {
        'arg': 'id',
        'type': 'string',
        'http': {
          'source': 'path'
        }
      }
    ],
    'returns': {
      'root': true,
      'type': 'assembly'
    },
    'http': {
      'verb': 'delete',
      'path': '/:id'
    }
  });

  Assembly.remoteMethod('find_Flows', {
    'accepts': [
      {
        'arg': 'id',
        'type': 'string',
        'http': {
          'source': 'path'
        }
      }
    ],
    'returns': {
      'root': true,
      'type': ['flow']
    },
    'http': {
      'verb': 'get',
      'path': '/:id/flows'
    }
  });

  Assembly.remoteMethod('rearrangeById', {
    'accepts': [
      {
        'arg': 'id',
        'type': 'string',
        'http': {
          'source': 'path'
        }
      },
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
      'type': ['assembly']
    },
    'http': {
      'verb': 'put',
      'path': '/:id/rearrange'
    }
  });
  // Hooks

/*
  Assembly.observe('before save', (ctx, next) => {
    const fkBelongToName = 'userId';
    const hasOwnerRelation = !!ctx.Model.definition.properties[fkBelongToName];
    if (!hasOwnerRelation) {
      return next();
    }
    const currentUserId = ctx.options.accessToken.userId;
    // Enforce current userId to prevent unauthorized changes
    const suppliedUserId = ctx.data ? ctx.data[fkBelongToName] : ctx.instance[fkBelongToName];
    if (!suppliedUserId) {
      // user id not supplied. force assign current user
      if (ctx.data) {
        ctx.data[fkBelongToName] = currentUserId;
      } else {
        ctx.instance[fkBelongToName] = currentUserId;
      }
    } else if (suppliedUserId !== currentUserId) {
      const err = new Error();
      err.statusCode = 401;
      err.message = 'Supplied userId reference does not match the current user';
      err.code = 'AUTHORIZATION_REQUIRED';
      return next(err);
    }
    return next();
  });
*/

  function appendUser(model, req) {

    const fkBelongToName = 'userId';
    const userId = common.getUserId(req);
    const modelUserId = model[fkBelongToName];

    if (!modelUserId || modelUserId === userId) {
      model[fkBelongToName] = userId;
    } else {
      const err = new Error();
      err.statusCode = 401;
      err.message = 'Supplied userId reference does not match the current user';
      err.code = 'AUTHORIZATION_REQUIRED';
      return Promise.reject(err);
    }
    return Promise.resolve(model);
  }

  // Utility methods

  Assembly.mapDataToModel = (data) => {
    if (!data) {
      return data;
    }
    const model = {};
    model.id = data.id;
    model.name = data.name;
    model.description = data.description;
    model.projectId = data.project_id;
    model.entityId = data.entity_id;
    model.userId = data.user_id;
    model.createdAt = data.created_at;
    model.updatedAt = data.updated_at;
    model.sortOrder = data.sortOrder || 0;
    return new Assembly(model);
  };

  Assembly.mapModelToData = (model) => {
    if (!model) {
      return model;
    }
    const data = {};
    data.id = model.id;
    data.name = model.name;
    data.description = model.description;
    data.project_id = model.projectId;
    data.entity_id = model.entityId;
    data.user_id = model.userId;
    data.created_at = model.createdAt;
    data.updated_at = model.updatedAt;
    data.sortOrder = model.sortOrder || 0;
    return data;
  };

};
