const { MongoClient } = require('mongodb');
const Promise = require('bluebird');
const assert = require('assert');

// Connection URL
const host = process.env.MONGODB_HOST || 'localhost';
const url = `mongodb://${host}:27017`;

// Database Name
const dbName = 'dukketta';

// Use connect method to connect to the server
MongoClient.connect(url, (err, client) => {
  assert.equal(null, err);
  console.log('Connected successfully to server');

  const db = client.db(dbName);

  loadFlows(db)
    .then((flows) => {
      // console.log('Found the following records');
      // console.log(flows);

      return Promise.map(flows, (flow) => {
        return Promise.props({
          flow: flow,
          pricing: getPricing(db, flow._id),
          forecast: getForecast(db, flow._id),
          seasonality: getSeasonality(db, flow._id)
        })
          .then(data => updateFlow(db, data));
      });
    })
    .then(() => client.close());

});

const updateFlow = (db, data) => {

  const { flow } = data;
  const flowId = flow._id;
  const collection = db.collection('flow');

  return new Promise((resolve, reject) => {

    if (data.pricing === null || data.pricing.length === 0) {
      console.warn(`[WARN] No Pricing found for flow ${flowId}`);
    }
    if (data.growth === null || data.growth.length === 0) {
      console.warn(`[WARN] No Forecast found for flow ${flowId}`);
      reject(new Error('Error occurred'));
    }
    if (data.seasonality === null || data.pricing.length === 0) {
      console.warn(`[WARN] No Seasonality found for flow ${flowId}`);
      reject(new Error('Error occurred'));
      return;
    }
    if (Array.isArray(data.pricing) && data.pricing.length > 1) {
      console.warn(`[WARN] ${data.pricing.length} Pricing records found for flow ${flowId}`);
      reject(new Error('Error occurred'));
      return;
    }
    if (Array.isArray(data.growth) && data.pricing.growth > 1) {
      console.warn(`[WARN] ${data.growth.length} Forecast records found for flow ${flowId}`);
      reject(new Error('Error occurred'));
      return;
    }
    if (Array.isArray(data.seasonality) && data.seasonality.length > 1) {
      console.warn(`[WARN] ${data.seasonality.length} Seasonality records found for flow ${flowId}`);
      reject(new Error('Error occurred'));
      return;
    }

    const pricing = data.pricing && data.pricing.length ? data.pricing[0] : [];
    const growth = data.growth && data.growth.length ? data.growth[0] : [];
    const seasonality = data.seasonality && data.seasonality.length ? data.seasonality[0].seasonality : [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0].fill(100 / 12);

    const updateData = {};
    let skips = 0;

    if (!flow.pricing) {
      updateData.pricing = {
        cash: pricing.cash,
        recognition: pricing.recognition,
        invoice: pricing.invoice
      };
    } else {
      skips++;
    }

    if (!flow.forecast) {
      updateData.forecast = {
        price: growth.price,
        quantity: growth.quantity
      };
    } else {
      skips++;
    }

    if (!flow.seasonality) {
      updateData.seasonality = seasonality;
    } else {
      skips++;
    }
    updateData.forecast = flow.growth;

    if (skips >= 4) {
      console.log(`[INFO] Skipping flow ${flowId}`);
      resolve(null);
      return;
    }

    console.log(`[INFO] Updating flow ${flowId}`);

    collection.updateOne({ _id: { $eq: flowId } }, { $set: updateData, $unset: { growth: 1 } }, (err, flows) => {

      if (err) {
        reject(err);
        return;
      }
      resolve(flows);
    });
  });
};

const loadFlows = (db) => {

  const collection = db.collection('flow');
  return new Promise((resolve, reject) => {
    collection.find({}).toArray((err, flows) => {

      if (err) {
        reject(err);
        return;
      }
      resolve(flows);
    });
  });
};

const getPricing = function(db, flowId) {

  const collection = db.collection('flow-pricing');
  return new Promise((resolve, reject) => {
    collection.find({ flowId: { $eq: flowId } }).toArray((err, pricing) => {
      // assert.notEqual(pricing, null)
      if (err) {
        reject(err);
        return;
      }
      resolve(pricing);
    });
  });
};

const getForecast = function(db, flowId) {

  const collection = db.collection('flow-growth');
  return new Promise((resolve, reject) => {
    collection.find({ flowId: { $eq: flowId } }).toArray((err, growth) => {
      // assert.notEqual(pricing, null)
      if (err) {
        reject(err);
        return;
      }
      resolve(growth);
    });
  });
};

const getSeasonality = function(db, flowId) {

  const collection = db.collection('flow-seasonality');
  return new Promise((resolve, reject) => {
    collection.find({ flowId: { $eq: flowId } }).toArray((err, seasonality) => {
      // assert.notEqual(pricing, null)
      if (err) {
        reject(err);
        return;
      }
      resolve(seasonality);
    });
  });
};


