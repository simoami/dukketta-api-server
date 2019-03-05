module.exports = (FlowPricing) => {


  FlowPricing.mapDataToModel = (data) => {
    if (!data) {
      return data;
    }
    const model = { flowId: data.flowId };
    model.cash = data.cash || [];

    model.recognition = data.recognition || [];

    if (typeof data.invoice !== 'undefined') {
      model.invoice = data.invoice || [];
    }
    const timespan = getTimespan(model) * 12;
    model.cash = toFixedLength(model.cash, timespan);
    model.recognition = toFixedLength(model.recognition, timespan);
    if (model.invoice) {
      model.invoice = toFixedLength(model.invoice, timespan);
    }
    return new FlowPricing(model);
  };

  FlowPricing.mapModelToData = (model) => {
    if (!model) {
      return model;
    }
    const timespan = getTimespan(model) * 12;
    const data = {};
    data.cash = toFixedLength(model.cash || [], timespan);
    data.recognition = toFixedLength(model.recognition || [], timespan);
    // if (typeof model.invoice !== 'undefined') {
    data.invoice = toFixedLength(model.invoice || [], timespan);
    // }
    return data;
  };

  function toFixedLength(arr, len) {
    const delta = len - arr.length;
    let newArr;
    if (delta < 0) {
      newArr = arr.slice(0, len);
    } else {
      newArr = arr.concat(getZeroArray(delta));
    }
    return newArr;
  }

  function maxLen(model) {
    const len = Math.max((model.cash || []).length, (model.recognition || []).length, (model.invoice || []).length);
    for (let i = len; i--;) {
      if (model.cash[i] > 0 || model.recognition[i] > 0 || (model.invoice || [])[i] > 0) {
        return i + 1;
      }
    }
    return 0;
  }

  function getTimespan(model) {

    const len = maxLen(model);
    return (len > 0 ? Math.ceil(len / 12) : 1);
  }

  function getZeroArray(size) {
    return Array(...new Array(size)).map(Number.prototype.valueOf, 0);
  }

};
