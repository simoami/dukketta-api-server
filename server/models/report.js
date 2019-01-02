const request = require('request');
const Promise = require('bluebird');
const Joi = require('joi');
const common = require('../lib/common');
// const app = require('../server');

module.exports = (Report) => {

  Promise.promisifyAll(request);

  // Method Implementation

  Report.getBalanceSheet = (modelType, id, source, categorized) => {

    const { error: error1 } = Joi.validate(id, Joi.string().required());
    if (error1) {
      error1.status = 400;
      return Promise.reject(error1);
    }
    const { error: error2 } = Joi.validate(modelType, Joi.string().valid(['flow', 'assembly', 'entity', 'project']).required());
    if (error2) {
      error2.status = 400;
      return Promise.reject(error2);
    }

    const variant = categorized ? '-cat' : '';
    const url = !source || source === 'yearly' ?
      `https://testapi.dukketta.com/api/v1/flows/${id}/annual-bs${variant}` :
      `https://testapi.dukketta.com/api/v1/flows/${id}/monthly-bs${variant}/${source}`;

    const options = {
      json: true,
      headers: {
        'content-type': 'application/json'
      }
    };
    return request.getAsync(url, options)
      .then((res) => {
        if (res.statusCode >= 300) {
          return common.errorResponse(res.statusCode);
        }
        return res.body; // Report.mapDataToModel(res.body);
      });
  };

  Report.getCashFlow = (modelType, id, source, categorized) => {

    const { error: error1 } = Joi.validate(id, Joi.string().required());
    if (error1) {
      error1.status = 400;
      return Promise.reject(error1);
    }
    const { error: error2 } = Joi.validate(modelType, Joi.string().valid(['flow', 'assembly', 'entity', 'project']).required());
    if (error2) {
      error2.status = 400;
      return Promise.reject(error2);
    }

    const variant = categorized ? '-cat' : '';
    const url = !source || source === 'yearly' ?
      `https://testapi.dukketta.com/api/v1/flows/${id}/annual-cf${variant}` :
      `https://testapi.dukketta.com/api/v1/flows/${id}/monthly-cf${variant}/${source}`;

    const options = {
      json: true,
      headers: {
        'content-type': 'application/json'
      }
    };
    return request.getAsync(url, options)
      .then((res) => {
        if (res.statusCode >= 300) {
          return common.errorResponse(res.statusCode);
        }
        return res.body; // Report.mapDataToModel(res.body);
      });
  };

  Report.getProfitLoss = (modelType, id, source, categorized) => {

    const { error: error1 } = Joi.validate(id, Joi.string().required());
    if (error1) {
      error1.status = 400;
      return Promise.reject(error1);
    }
    const { error: error2 } = Joi.validate(modelType, Joi.string().valid(['flow', 'assembly', 'entity', 'project']).required());
    if (error2) {
      error2.status = 400;
      return Promise.reject(error2);
    }

    const variant = categorized ? '-cat' : '';
    const url = !source || source === 'yearly' ?
      `https://testapi.dukketta.com/api/v1/flows/${id}/annual-pl${variant}` :
      `https://testapi.dukketta.com/api/v1/flows/${id}/monthly-pl${variant}/${source}`;

    const options = {
      json: true,
      headers: {
        'content-type': 'application/json'
      }
    };
    return request.getAsync(url, options)
      .then((res) => {
        if (res.statusCode >= 300) {
          return common.errorResponse(res.statusCode);
        }
        return res.body; // Report.mapDataToModel(res.body);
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
        'arg': 'categorized',
        'type': 'boolean',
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
        'arg': 'categorized',
        'type': 'boolean',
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
        'arg': 'categorized',
        'type': 'boolean',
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
