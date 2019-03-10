const { MongoClient } = require('mongodb');
const Promise = require('bluebird');
const assert = require('assert');

// Connection URL
const url = 'mongodb://localhost:27017';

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
          growth: getGrowth(db, flow._id),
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
      reject(new Error('Error occurred'));
      return;
    }
    if (data.growth === null || data.growth.length === 0) {
      console.warn(`[WARN] No Growth found for flow ${flowId}`);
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
      console.warn(`[WARN] ${data.growth.length} Growth records found for flow ${flowId}`);
      reject(new Error('Error occurred'));
      return;
    }
    if (Array.isArray(data.seasonality) && data.seasonality.length > 1) {
      console.warn(`[WARN] ${data.seasonality.length} Seasonality records found for flow ${flowId}`);
      reject(new Error('Error occurred'));
      return;
    }

    const pricing = data.pricing[0];
    const growth = data.growth[0];
    const { seasonality } = data.seasonality[0];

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

    if (!flow.growth) {
      updateData.growth = {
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

    if (skips === 3) {
      console.log(`[INFO] Skipping flow ${flowId}`);
      resolve(null);
      return;
    }

    console.log(`[INFO] Updating flow ${flowId}`);

    collection.updateOne({ _id: { $eq: flowId } }, { $set: updateData }, (err, flows) => {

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

const getGrowth = function(db, flowId) {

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


