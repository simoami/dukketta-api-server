const request = require('request');
const Promise = require('bluebird');
const common = require('../lib/common');
const app = require('../server');

module.exports = (Entity) => {

  Promise.promisifyAll(request);

  // Assembly Operations

  Entity.find_Assemblies = (entityId) => {

    const { Assembly } = app.models;
    const options = {
      json: true,
      headers: {
        'content-type': 'application/json'
      }
    };

    const promise = request.getAsync(`https://testapi.dukketta.com/api/v1/entities/${entityId}`, options)
      .then((res) => {
        if (res.statusCode >= 300) {
          return common.errorResponse(res.statusCode);
        }
        return (res.body || []).map(v => Assembly.mapDataToModel(v));
      });
      return promise.map(appendFlows);
  };

  Entity.findById_Assemblies = (id, assemblyId) => {

    const { Assembly } = app.models;
    const options = {
      json: true,
      headers: {
        'content-type': 'application/json'
      }
    };

    return request.getAsync(`https://testapi.dukketta.com/api/v1/assemblies/${assemblyId}`, options)
      .then((res) => {
        if (res.statusCode >= 300) {
          return common.errorResponse(res.statusCode);
        }
        return Assembly.mapDataToModel(res.body);
      });
  };

  Entity.create_Assemblies = (id, data, req) => {

    const { Assembly } = app.models;
    const model = Object.assign({}, data);
    model.userId = common.getUserId(req);
    model.entityId = id;

    const options = {
      json: Assembly.mapModelToData(model),
      headers: {
        'content-type': 'application/json'
      }
    };
    return request.postAsync('https://testapi.dukketta.com/api/v1/assemblies', options)
      .then((res) => {
        if (res.statusCode >= 300) {
          return common.errorResponse(res.statusCode);
        }
        return Assembly.mapDataToModel(res.body);
      });
  };

  Entity.updateById_Assemblies = (id, assemblyId, data, req) => {

    const { Assembly } = app.models;
    const model = Object.assign({}, data);
    model.id = assemblyId;
    model.entityId = id;
    model.userId = common.getUserId(req);

    const options = {
      json: Assembly.mapModelToData(model),
      headers: {
        'content-type': 'application/json'
      }
    };
    return request.putAsync(`https://testapi.dukketta.com/api/v1/assemblies/${assemblyId}`, options)
      .then((res) => {
        if (res.statusCode >= 300) {
          return common.errorResponse(res.statusCode);
        }
        return Assembly.mapDataToModel(res.body);
      });
  };

  Entity.deleteById_Assemblies = (id, assemblyId) => {

    const options = {
      json: true,
      headers: {
        'content-type': 'application/json'
      }
    };

    return request.deleteAsync(`https://testapi.dukketta.com/api/v1/assemblies/${assemblyId}`, options)
      .then((res) => {
        if (res.statusCode >= 300) {
          return common.errorResponse(res.statusCode);
        }
        return '';
      });
  };

  // Rest Remoting Definitions

  Entity.remoteMethod('find_Assemblies', {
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
      'type': ['assembly']
    },
    'http': {
      'verb': 'get',
      'path': '/:id/assemblies'
    }
  });

  Entity.remoteMethod('findById_Assemblies', {
    'accepts': [
      {
        'arg': 'id',
        'type': 'string',
        'http': {
          'source': 'path'
        }
      },
      {
        'arg': 'assemblyId',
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
      'path': '/:id/assemblies/:assemblyId'
    }
  });

  Entity.remoteMethod('create_Assemblies', {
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
      'verb': 'post',
      'path': '/:id/assemblies'
    }
  });

  Entity.remoteMethod('updateById_Assemblies', {
    'accepts': [
      {
        'arg': 'id',
        'type': 'string',
        'http': {
          'source': 'path'
        }
      },
      {
        'arg': 'assemblyId',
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
      'path': '/:id/assemblies/:assemblyId'
    }
  });

  Entity.remoteMethod('deleteById_Assemblies', {
    'accepts': [
      {
        'arg': 'id',
        'type': 'string',
        'http': {
          'source': 'path'
        }
      },
      {
        'arg': 'assemblyId',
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
      'status': 204,
      'path': '/:id/assemblies/:assemblyId'
    }
  });



  // Model Hooks

  Entity.observe('before save', (ctx, next) => {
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

  Entity.afterRemote('create', (ctx, inst, next) => {

    // Create the default assembly after Create Entity, if requested.
    if (inst.createDefaultAssembly) {
      Entity
        .create_Assemblies(inst.id, {
          name: 'Default',
          description: ''
        }, ctx.req)
        .then(() => next());
      return;
    }
    next();
  });

    // Functions

  function appendFlows(assembly) {

    const { Assembly } = app.models;
    return Assembly
      .find_Flows(assembly.id)
      .then((flows) => {
        assembly.flows = flows;
        return assembly;
      });
  }

};
