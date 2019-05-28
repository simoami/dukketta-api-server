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
    return Flow.findById(id, { include: ['assembly', 'entity', 'project'] })
      .then(result => ({
        project: result.toJSON().project,
        flow: pruneFlow(result.toJSON())
      }));
  }

  function getFlowContainersByProjectId(projectId, scope) {
    const { Flow, Project } = app.models;

    const flowQuery = scope ? { where: { projectId, entityId: scope, disabled: { neq: true } }, include: ['assembly', 'entity'] } :
      { where: { projectId, disabled: { neq: true } }, include: ['assembly', 'entity'] };
    return Promise.props({
      flows: Flow.find(flowQuery),
      project: Project.findById(projectId)
    }).then(result => ({
      project: result.project.toJSON(),
      flows: result.flows.map(flow => pruneFlow(flow.toJSON()))
    }));
  }

  function pruneFlow(flow) {
    const {
      id,
      name,
      type,
      cashFlow,
      profitLoss,
      profitLossSubcategory,
      balanceSheet,
      balanceSheetSubcategory,
      projectId,
      entityId,
      assemblyId,
      sortOrder,
      startPeriod,
      pricing,
      forecast,
      seasonality,
      loanData,
      createdAt,
      entity: {
        name: entityName,
        createdAt: entityCreatedAt,
        sortOrder: entitySortOrder
      },
      assembly: {
        name: assembyName,
        createdAt: assemblyCreatedAt,
        sortOrder: assemblySortOrder
      }
    } = flow;

    return {
      id,
      name,
      type,
      cashFlow,
      profitLoss,
      profitLossSubcategory,
      balanceSheet,
      balanceSheetSubcategory,
      projectId,
      entityId,
      assemblyId,
      sortOrder,
      startPeriod,
      pricing,
      forecast,
      seasonality,
      loanData,
      createdAt,
      entity: {
        id: entityId,
        name: entityName,
        createdAt: entityCreatedAt,
        sortOrder: entitySortOrder
      },
      assembly: {
        id: assemblyId,
        name: assembyName,
        createdAt: assemblyCreatedAt,
        sortOrder: assemblySortOrder
      }
    };
  }
  Report.getBalanceSheet = (modelType, id, period, scope, minYears, req) => {

    req.setTimeout(0);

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

      fn = getFlowContainersByProjectId(id, scope);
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

  Report.getCashFlow = (modelType, id, period, scope, minYears, req) => {

    req.setTimeout(0);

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

      fn = getFlowContainersByProjectId(id, scope);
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

  Report.getProfitLoss = (modelType, id, period, scope, minYears, req) => {

    req.setTimeout(0);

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

      fn = getFlowContainersByProjectId(id, scope);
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

  Report.getLoanAmortizationSchedule = (data) => {

    const reportingService = app.get('reportingService');
    const url = `${reportingService.url}/reporting/amortizationSchedule`;
    const options = {
      json: data,
      headers: {
        'content-type': 'application/json'
      }
    };
    return request.postAsync(url, options)
      .then((res) => {
        if (res.statusCode >= 300) {
          return common.errorResponse(res.statusCode);
        }
        return res.body;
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
        'arg': 'scope',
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
        'arg': 'scope',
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
        'arg': 'scope',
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
      'type': 'object'
    },
    'http': {
      'verb': 'get',
      'path': '/profitLoss/:modelType/:id'
    }
  });

  Report.remoteMethod('getLoanAmortizationSchedule', {
    'accepts': [
      {
        'arg': 'data',
        'type': 'object',
        'http': {
          'source': 'body'
        }
      }
    ],
    'returns': {
      'root': true,
      'type': 'object'
    },
    'http': {
      'verb': 'post',
      'path': '/amortizationSchedule'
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
