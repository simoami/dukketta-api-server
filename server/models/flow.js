const request = require('request');
const Promise = require('bluebird');
// const common = require('../lib/common');
const app = require('../server');
const Joi = require('joi');

module.exports = (Flow) => {

  Promise.promisifyAll(request);

  // Validations
  Flow.validatesInclusionOf('type', { in: ['inflow', 'outflow'] });
  Flow.validatesInclusionOf('cashFlow', { in: ['operating', 'investing', 'financing'], message: 'is not allowed' });
  Flow.validatesInclusionOf('profitLoss', { in: ['direct', 'indirect', 'interest', 'other', 'taxes', 'dividends', 'none'], message: 'is not allowed' });
  Flow.validatesInclusionOf('balanceSheet', { in: ['assets', 'liabilities', 'equity', 'retained-earnings'], message: 'is not allowed' });
  Flow.validatesInclusionOf('source', { in: ['preset', 'custom', 'system'], allowNull: true });
  Flow.validatesLengthOf('name', { min: 1, max: 80 });
  Flow.validatesLengthOf('description', {
    min: 1, max: 255, allowBlank: true, allowNull: true
  });

  const flowDuplicateSchema = Joi.object().keys({
    name: Joi.string().min(1).max(80).required(),
    description: Joi.string().max(255).allow('').allow(null)
  });

  // const flowSchema = Joi.object().keys({
  //   id: Joi.string().guid(),
  //   name: Joi.string().min(1).max(80).required(),
  //   description: Joi.string().max(255).allow('').allow(null),
  //   assemblyId: Joi.string().guid().required(),
  //   entityId: Joi.string().guid(),
  //   projectId: Joi.string().guid().required(),
  //   type: Joi.string().valid(['inflow', 'outflow']),
  //   cashFlow: Joi.string().valid(['operating', 'investing', 'financing']).required(),
  //   profitLoss: Joi.string().valid(['direct', 'indirect', 'interest', 'other', 'taxes', 'dividends', 'none']).required(),
  //   profitLossSubcategory: Joi.string().allow('').allow(null),
  //   balanceSheet: Joi.string().valid(['assets', 'liabilities', 'equity', 'retained-earnings']).required(),
  //   balanceSheetSubcategory: Joi.string().allow('').allow(null),
  //   source: Joi.string().valid(['preset', 'custom', 'system']),
  //   initialQuantity: Joi.number(),
  //   unitPrice: Joi.number(),
  //   assetUsefulLife: Joi.number(),
  //   sortOrder: Joi.number()
  // });
  //
  // const updateFlowSchema = Joi.object().keys({
  //   id: Joi.string().guid(),
  //   name: Joi.string().min(1).max(80),
  //   description: Joi.string().max(255).allow('').allow(null),
  //   assemblyId: Joi.string().guid(),
  //   entityId: Joi.string().guid(),
  //   projectId: Joi.string().guid(),
  //   type: Joi.string().valid(['inflow', 'outflow']),
  //   cashFlow: Joi.string().valid(['operating', 'investing', 'financing']),
  //   profitLoss: Joi.string().valid(['direct', 'indirect', 'interest', 'other', 'taxes', 'dividends', 'none']),
  //   profitLossSubcategory: Joi.string().allow('').allow(null),
  //   balanceSheet: Joi.string().valid(['assets', 'liabilities', 'equity', 'retained-earnings']),
  //   balanceSheetSubcategory: Joi.string().allow('').allow(null),
  //   source: Joi.string().valid(['preset', 'custom', 'system']),
  //   initialQuantity: Joi.number(),
  //   unitPrice: Joi.number(),
  //   assetUsefulLife: Joi.number(),
  //   sortOrder: Joi.number()
  // });

  // Method Implementation

  // Flow._findById = (id) => {
  //   const options = {
  //     json: true,
  //     headers: {
  //       'content-type': 'application/json'
  //     }
  //   };
  //   return request.getAsync(`https://testapi.dukketta.com/api/v1/flows/${id}`, options)
  //     .then((res) => {
  //       if (res.statusCode >= 300) {
  //         return common.errorResponse(res.statusCode);
  //       }
  //       return Flow.mapDataToModel(res.body);
  //     });
  // };

  // Flow._create = (body, req) => {
  //
  //   const { error } = Joi.validate(body, flowSchema);
  //   if (error) {
  //     error.status = 400;
  //     return Promise.reject(error);
  //   }
  //
  //   // TODO Ensure user owns entity
  //   const data = Object.assign({}, body);
  //
  //   return appendUser(data, req)
  //     .then((model) => {
  //       const options = {
  //         json: Flow.mapModelToData(model),
  //         headers: {
  //           'content-type': 'application/json'
  //         }
  //       };
  //       return request.postAsync(`https://testapi.dukketta.com/api/v1/assemblies/${data.assemblyId}/flows`, options);
  //     })
  //     .then((res) => {
  //       if (res.statusCode >= 300) {
  //         return common.errorResponse(res.statusCode);
  //       }
  //       return Flow.mapDataToModel(res.body);
  //     });
  // };
  //
  // Flow._updateById = (id, data) => {
  //
  //   const { error } = Joi.validate(data, updateFlowSchema);
  //   if (error) {
  //     error.status = 400;
  //     return Promise.reject(error);
  //   }
  //
  //   // TODO Add role owner check to ensure user owns entity
  //   const model = Object.assign({}, data);
  //   model.id = id;
  //
  //   const options = {
  //     json: Flow.mapModelToData(model),
  //     headers: {
  //       'content-type': 'application/json'
  //     }
  //   };
  //
  //   // TODO Add role owner to check object belongs to user
  //   return request.putAsync(`https://testapi.dukketta.com/api/v1/flows/${id}`, options)
  //     .then((res) => {
  //       if (res.statusCode >= 300) {
  //         return common.errorResponse(res.statusCode);
  //       }
  //       return Flow.mapDataToModel(res.body);
  //     });
  // };
  //
  // Flow._deleteById = (id) => {
  //   const options = {
  //     json: true,
  //     headers: {
  //       'content-type': 'application/json'
  //     }
  //   };
  //   return request.deleteAsync(`https://testapi.dukketta.com/api/v1/flows/${id}`, options)
  //     .then((res) => {
  //       if (res.statusCode >= 300) {
  //         return common.errorResponse(res.statusCode);
  //       }
  //       return Flow.mapDataToModel(res.body);
  //     });
  // };

  Flow.get_Pricing = (id) => {

    console.log(`Fetching Pricing for ${id}`);
    return Flow.findById(id)
      .then(flow => Flow.mapModelToData(flow).pricing);
  };

  Flow.update_Pricing = (id, body) => {

    const { FlowPricing } = app.models;
    const instance = {
      pricing: FlowPricing.mapDataToModel(body).toJSON()
    };
    return Flow.findById(id)
      .then(model => model.updateAttributes(instance))
      .then(data => Flow.mapModelToData(data).pricing);
  };

  Flow.get_Growth = (id) => {

    console.log(`Fetching Growth for ${id}`);
    return Flow.findById(id)
      .then((flow) => {
        const data = Flow.mapModelToData(flow);
        const { pricing, growth } = data;
        // Update first element in price array to the total of pricing cash row
        growth.price[0] = pricing.cash.reduce((a, b) => a + b, 0);
        return growth;
      });
  };

  Flow.update_Growth = (id, body) => {

    const { FlowGrowth } = app.models;
    const instance = {
      growth: FlowGrowth.mapDataToModel(body).toJSON()
    };
    return Flow.findById(id)
      .then(model => model.updateAttributes(instance))
      .then(data => FlowGrowth.mapModelToData(data.growth));
  };

  Flow.get_Seasonality = (id) => {

    console.log(`Fetching Seasonality for ${id}`);
    return Flow.findById(id)
      .then(flow => Flow.mapModelToData(flow).seasonality);
  };

  Flow.update_Seasonality = (id, body) => {

    const instance = {
      seasonality: body || []
    };
    return Flow.findById(id)
      .then(model => model.updateAttributes(instance))
      .then(data => Flow.mapModelToData(data).seasonality);
  };

  Flow.rearrangeById = (id, data, req) => {

    const { fromIndex, toIndex, toAssemblyId } = data;
    // TODO ensure user owns object
    let flow = null;
    return Flow
      .findById(id)
      .then((f) => {
        flow = f.toJSON();
        // check if flow is moved to another assembly
        if (flow.assemblyId === toAssemblyId) {
          return flow;
        }
        // TODO check if target assembly id belongs to user
        return flow;
      })
      .then(() => Flow.find({ where: { assemblyId: toAssemblyId } }))
      .then((flows) => {

        const items = flows.map(f => f.toJSON());
        // Remove source flow if in collection
        if (items.find(item => item.id === flow.id)) {
          items.splice(fromIndex, 1);
        }
        items.splice(toIndex, 0, flow);

        const promises = items.reduce((arr, obj, idx) => {
          const newData = {
            assemblyId: toAssemblyId,
            sortOrder: idx
          };
          arr.push(Flow.updateAll({ id: obj.id }, newData, req));
          return arr;
        }, []);
        return Promise.all(promises);
      });
  };


  Flow.duplicateById = (id, data, req) => {

    const { error } = Joi.validate(data, flowDuplicateSchema);
    if (error) {
      error.status = 400;
      return Promise.reject(error);
    }

    let newFlow = {};

    // TODO Add role owner to check object belongs to user
    return Flow
      .findById(id)
      .then(f => f.toJSON())
      .then((flow) => {
        const f = Object.assign({}, flow);
        f.name = data.name || `${f.name} copy`;
        f.description = data.description;
        delete f.id;
        delete f.userId;
        return Flow.create(f, req);
      })
      .then((flow) => {
        newFlow = flow;
      })
      .then(() => Flow.get_Pricing(id))
      .then(pricing => Flow.update_Pricing(newFlow.id, pricing))
      .then(() => Flow.get_Growth(id))
      .then(growth => Flow.update_Growth(newFlow.id, growth))
      .then(() => Flow.get_Seasonality(id))
      .then(seasonality => Flow.update_Seasonality(newFlow.id, seasonality))
      .then(() => newFlow);
  };

  // Rest Remoting Definitions

  Flow.remoteMethod('_findById', {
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
      'type': 'flow'
    },
    'http': {
      'verb': 'get',
      'path': '/:id'
    }
  });

  // Flow.remoteMethod('_create', {
  //   'accepts': [
  //     {
  //       'arg': 'data',
  //       'type': 'object',
  //       'http': {
  //         'source': 'body'
  //       }
  //     },
  //     {
  //       'arg': 'req',
  //       'type': 'object',
  //       'http': {
  //         'source': 'req'
  //       }
  //     }
  //   ],
  //   'returns': {
  //     'root': true,
  //     'type': 'flow'
  //   },
  //   'http': {
  //     'verb': 'post',
  //     'path': '/'
  //   }
  // });
  //
  // Flow.remoteMethod('_updateById', {
  //   'accepts': [
  //     {
  //       'arg': 'id',
  //       'type': 'string',
  //       'http': {
  //         'source': 'path'
  //       }
  //     },
  //     {
  //       'arg': 'data',
  //       'type': 'object',
  //       'http': {
  //         'source': 'body'
  //       }
  //     },
  //     {
  //       'arg': 'req',
  //       'type': 'object',
  //       'http': {
  //         'source': 'req'
  //       }
  //     }
  //   ],
  //   'returns': {
  //     'root': true,
  //     'type': 'flow'
  //   },
  //   'http': {
  //     'verb': 'put',
  //     'path': '/:id'
  //   }
  // });
  //
  // Flow.remoteMethod('_deleteById', {
  //   'accepts': [
  //     {
  //       'arg': 'id',
  //       'type': 'string',
  //       'http': {
  //         'source': 'path'
  //       }
  //     }
  //   ],
  //   'returns': {
  //     'root': true,
  //     'type': 'flow'
  //   },
  //   'http': {
  //     'verb': 'delete',
  //     'path': '/:id'
  //   }
  // });

  Flow.remoteMethod('get_Pricing', {
    'description': 'Get flow pricing metadata',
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
      'type': 'flow-pricing'
    },
    'http': {
      'verb': 'get',
      'path': '/:id/pricing'
    }
  });

  Flow.remoteMethod('update_Pricing', {
    'description': 'Update flow pricing',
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
        'type': 'flow-pricing',
        'http': {
          'source': 'body'
        }
      }
    ],
    'returns': {
      'root': true,
      'type': 'flow-pricing'
    },
    'http': {
      'verb': 'put',
      'path': '/:id/pricing'
    }
  });

  Flow.remoteMethod('get_Growth', {
    'description': 'Get flow growth',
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
      'type': 'flow-growth'
    },
    'http': {
      'verb': 'get',
      'path': '/:id/growth'
    }
  });

  Flow.remoteMethod('update_Growth', {
    'description': 'Update flow growth',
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
        'type': 'flow-growth',
        'http': {
          'source': 'body'
        }
      }
    ],
    'returns': {
      'root': true,
      'type': 'flow-growth'
    },
    'http': {
      'verb': 'put',
      'path': '/:id/growth'
    }
  });

  Flow.remoteMethod('get_Seasonality', {
    'description': 'Get flow seasonality',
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
      'type': 'flow-seasonality'
    },
    'http': {
      'verb': 'get',
      'path': '/:id/seasonality'
    }
  });

  Flow.remoteMethod('update_Seasonality', {
    'description': 'Update flow seasonality',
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
        'type': 'flow-seasonality',
        'http': {
          'source': 'body'
        }
      }
    ],
    'returns': {
      'root': true,
      'type': 'flow-seasonality'
    },
    'http': {
      'verb': 'put',
      'path': '/:id/seasonality'
    }
  });

  Flow.remoteMethod('rearrangeById', {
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

  Flow.remoteMethod('duplicateById', {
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
      'type': 'flow'
    },
    'http': {
      'verb': 'post',
      'path': '/:id/duplicate'
    }
  });

  // Hooks

  Flow.observe('before save', (ctx, next) => {

    // Assign current user as userId if new instance
    if (ctx.instance) {
      const { accessToken } = ctx.options;
      if (accessToken && accessToken.userId) {
        ctx.instance.userId = accessToken.userId;
      }
    }
    next();
  });

  // Flow.afterRemote('create', (ctx, inst, next) => {
  //
  //   const flowId = inst.id;
  //
  //   const { FlowPricing, FlowGrowth, FlowSeasonality } = app.models;
  //
  //   const defaultPricing = {
  //     flowId,
  //     cash: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  //     recognition: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
  //     invoice: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0]
  //   };
  //
  //   const defaultGrowth = {
  //     flowId,
  //     price: [],
  //     quantity: []
  //   };
  //
  //   const defaultSeasonality = {
  //     flowId,
  //     seasonality: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0].fill(100 / 12)
  //   };
  //
  //   Promise.all([
  //     FlowPricing.create(defaultPricing),
  //     FlowGrowth.create(defaultGrowth),
  //     FlowSeasonality.create(defaultSeasonality)
  //   ])
  //     .then(() => next());
  // });

  // Utility methods
  // function appendUser(model, req) {
  //
  //   const fkBelongToName = 'userId';
  //
  //   const userId = common.getUserId(req);
  //   const modelUserId = model[fkBelongToName];
  //
  //   if (!modelUserId || modelUserId === userId) {
  //     model[fkBelongToName] = userId;
  //   } else {
  //     const err = new Error();
  //     err.statusCode = 401;
  //     err.message = 'Supplied userId reference does not match the current user';
  //     err.code = 'AUTHORIZATION_REQUIRED';
  //     return Promise.reject(err);
  //   }
  //   return Promise.resolve(model);
  // }

  Flow.mapDataToModel = (data) => {
    if (!data) {
      return data;
    }
    const { FlowPricing, FlowGrowth } = app.models;
    const model = {};
    model.id = data.id;
    model.name = data.name;
    model.description = data.description;
    model.type = data.type;
    model.cashFlow = data.cashFlow;
    model.profitLoss = data.profitLoss;
    model.profitLossSubcategory = data.profitLossSubcategory;
    model.balanceSheet = data.balanceSheet;
    model.balanceSheetSubcategory = data.balanceSheetSubcategory;
    model.unitPrice = data.unitPrice || 0;
    model.initialQuantity = data.initialQuantity || 0;
    model.assetUsefulLife = data.assetUsefulLife || 0;
    model.assemblyId = data.assembly_id;
    model.entityId = data.entity_id;
    model.projectId = data.project_id;
    model.userId = data.user_id;
    model.sortOrder = data.sortOrder || 0;
    model.source = data.source || 'system';
    model.pricing = FlowPricing.mapDataToModel(data.pricing);
    model.growth = FlowGrowth.mapDataToModel(data.growth);
    model.seasonality = data.seasonality || [];

    return new Flow(model);
  };

  Flow.mapModelToData = (model) => {
    if (!model) {
      return model;
    }
    const { FlowPricing, FlowGrowth } = app.models;

    const data = {};
    if (model.id) {
      data.id = model.id;
    }
    data.name = model.name;
    data.description = model.description;
    data.type = model.type;
    data.cashFlow = model.cashFlow;
    data.profitLoss = model.profitLoss;
    data.profitLossSubcategory = model.profitLossSubcategory;
    data.balanceSheet = model.balanceSheet;
    data.balanceSheetSubcategory = model.balanceSheetSubcategory;
    data.unitPrice = model.unitPrice || 0;
    data.initialQuantity = model.initialQuantity || 0;
    data.assetUsefulLife = model.assetUsefulLife || 0;
    data.assembly_id = model.assemblyId;
    data.entity_id = model.entityId;
    data.project_id = model.projectId;
    data.user_id = model.userId;
    data.sortOrder = model.sortOrder || 0;
    data.source = model.source || 'system';
    data.pricing = FlowPricing.mapModelToData(model.pricing);
    data.growth = FlowGrowth.mapModelToData(model.growth);
    data.seasonality = model.seasonality || [];
    return data;
  };
};
