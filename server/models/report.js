const request = require('request');
const Promise = require('bluebird');
const Joi = require('joi');
const common = require('../lib/common');
const app = require('../server');

module.exports = (Report) => {

  Promise.promisifyAll(request);

  // Method Implementation

  function getFlowContainerById(id) {
    const { Flow } = app.models;
    return Promise.props({
      flow: Flow.findById(id),
      pricing: Flow.get_Pricing(id),
      growth: Flow.get_Growth(id),
      seasonality: Flow.get_Seasonality(id)
    })
      .then((result) => {
        return {
          flow: {
            ...result.flow.toJSON(),
            pricing: result.pricing,
            forecast: result.growth,
            seasonality: result.seasonality.seasonality
          }
        };
      });
  }

  function getFlowContainersByProjectId(projectId) {
    const { Flow, Project } = app.models;

    return Promise.props({
      flows: Flow.find({ where: { projectId } }),
      project: Project.findById(projectId)
    }).then((result) => {
        return Promise.map(result.flows, (flow) => {
          return Promise.props({
            flow,
            pricing: Flow.get_Pricing(flow.id),
            growth: Flow.get_Growth(flow.id),
            seasonality: Flow.get_Seasonality(flow.id)
          })
            .then((parts) => {
              return {
                ...parts.flow.toJSON(),
                pricing: parts.pricing,
                forecast: parts.growth,
                seasonality: parts.seasonality.seasonality
              };
            });
        })
          .then((flows) => {
            return {
              project: result.project.toJSON(),
              flows
            };
          });
      });
  }

  Report.getBalanceSheet = (modelType, id, period, minYears) => {

    const reportingService = app.get('reportingService');

    const { error: error1 } = Joi.validate(id, Joi.string().required());
    if (error1) {
      error1.status = 400;
      return Promise.reject(error1);
    }
    const { error: error2 } = Joi.validate(modelType, Joi.string().valid(['flow', 'project']).required());
    if (error2) {
      error2.status = 400;
      return Promise.reject(error2);
    }

    const url = `${reportingService.url}/reporting/balanceSheet/${modelType}?period=${period}`;

    let fn;
    if (modelType === 'project') {

      fn = getFlowContainersByProjectId(id);
    } else {

      fn = getFlowContainerById(id);
    }
    return fn.then((data) => {

      const json = Object.assign({ minYears: minYears || 0 }, data);
      const options = {
        json,
        headers: {
          'content-type': 'application/json'
        }
      };
      return request.postAsync(url, options)
        .then((res) => {
          if (res.statusCode >= 300) {
            return common.errorResponse(res.statusCode);
          }
          return res.body; // Report.mapDataToModel(res.body);
        });
    });
  };

  Report.getCashFlow = (modelType, id, period, minYears) => {

    const reportingService = app.get('reportingService');

    const { error: error1 } = Joi.validate(id, Joi.string().required());
    if (error1) {
      error1.status = 400;
      return Promise.reject(error1);
    }
    const { error: error2 } = Joi.validate(modelType, Joi.string().valid(['flow', 'project']).required());
    if (error2) {
      error2.status = 400;
      return Promise.reject(error2);
    }

    const url = `${reportingService.url}/reporting/cashFlow/${modelType}?period=${period}`;

    let fn;
    if (modelType === 'project') {

      fn = getFlowContainersByProjectId(id);
    } else {

      fn = getFlowContainerById(id);
    }
    return fn.then((data) => {

      const json = Object.assign({ minYears: minYears || 0 }, data);
      const options = {
        json,
        headers: {
          'content-type': 'application/json'
        }
      };
      return request.postAsync(url, options)
        .then((res) => {
          if (res.statusCode >= 300) {
            return common.errorResponse(res.statusCode);
          }
          return res.body; // Report.mapDataToModel(res.body);
        });
    });
  };

  Report.getProfitLoss = (modelType, id, period, minYears) => {

    const reportingService = app.get('reportingService');

    const { error: error1 } = Joi.validate(id, Joi.string().required());
    if (error1) {
      error1.status = 400;
      return Promise.reject(error1);
    }
    const { error: error2 } = Joi.validate(modelType, Joi.string().valid(['flow', 'project']).required());
    if (error2) {
      error2.status = 400;
      return Promise.reject(error2);
    }

    const url = `${reportingService.url}/reporting/profitLoss/${modelType}?period=${period}`;

    let fn;
    if (modelType === 'project') {

      fn = getFlowContainersByProjectId(id);
    } else {

      fn = getFlowContainerById(id);
    }
    return fn.then((data) => {

      const json = Object.assign({ minYears: minYears || 0 }, data);
      const options = {
        json,
        headers: {
          'content-type': 'application/json'
        }
      };
      return request.postAsync(url, options)
        .then((res) => {
          if (res.statusCode >= 300) {
            return common.errorResponse(res.statusCode);
          }
          return res.body; // Report.mapDataToModel(res.body);
        });
    });
  };

  // Rest Remoting Definitions

  Report.remoteMethod('getBalanceSheet', {
    'accepts': [
      {
        'arg': 'modelType',
        'type': 'string',
        'http': {
          'source': 'path'
        }
      },
      {
        'arg': 'id',
        'type': 'string',
        'http': {
          'source': 'path'
        }
      },
      {
        'arg': 'period',
        'type': 'string',
        'http': {
          'source': 'query'
        }
      },
      {
        'arg': 'minYears',
        'type': 'number',
        'http': {
          'source': 'query'
        }
      }
    ],
    'returns': {
      'root': true,
      'type': 'object'
    },
    'http': {
      'verb': 'get',
      'path': '/balanceSheet/:modelType/:id'
    }
  });

  Report.remoteMethod('getCashFlow', {
    'accepts': [
      {
        'arg': 'modelType',
        'type': 'string',
        'http': {
          'source': 'path'
        }
      },
      {
        'arg': 'id',
        'type': 'string',
        'http': {
          'source': 'path'
        }
      },
      {
        'arg': 'period',
        'type': 'string',
        'http': {
          'source': 'query'
        }
      },
      {
        'arg': 'minYears',
        'type': 'number',
        'http': {
          'source': 'query'
        }
      }
    ],
    'returns': {
      'root': true,
      'type': 'object'
    },
    'http': {
      'verb': 'get',
      'path': '/cashFlow/:modelType/:id'
    }
  });

  Report.remoteMethod('getProfitLoss', {
    'accepts': [
      {
        'arg': 'modelType',
        'type': 'string',
        'http': {
          'source': 'path'
        }
      },
      {
        'arg': 'id',
        'type': 'string',
        'http': {
          'source': 'path'
        }
      },
      {
        'arg': 'period',
        'type': 'string',
        'http': {
          'source': 'query'
        }
      },
      {
        'arg': 'minYears',
        'type': 'number',
        'http': {
          'source': 'query'
        }
      }
    ],
    'returns': {
      'root': true,
      'type': 'object'
    },
    'http': {
      'verb': 'get',
      'path': '/profitLoss/:modelType/:id'
    }
  });

  Report.mapDataToModel = (data) => {
    if (!data) {
      return data;
    }
    const model = {
      cash: {
        values: data.assets.bs_cash.total
      },
      prepaid: {
        values: data.assets.bs_prepaid.total
      },
      unearned: {
        values: data.liabilities.bs_unearned.total
      },
      receivable: {
        values: data.liabilities.bs_receivable.total
      },
      accrued: {
        values: data.liabilities.bs_accrued.total
      },
      payable: {
        values: data.liabilities.bs_payable.total
      },
      retained: {
        values: data.equity.bs_retained.total
      }
    };
    return new Report(model);
  };

};
