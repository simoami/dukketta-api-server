module.exports = (FlowForecast) => {


  FlowForecast.mapDataToModel = (data) => {
    if (!data) {
      return data;
    }
    const model = { flowId: data.flowId };
    model.price = data.price || [];
    model.quantity = data.quantity || [];

    const timespan = getTimespan(model) * 12;
    model.price = toFixedValueLength(model.price, timespan);
    model.quantity = toFixedValueLength(model.quantity, timespan);
    return new FlowForecast(model);
  };

  FlowForecast.mapModelToData = (model) => {
    if (!model) {
      return model;
    }
    const timespan = getTimespan(model) * 12;
    const data = {};

    data.price = toFixedValueLength(model.price, timespan);
    data.quantity = toFixedValueLength(model.quantity, timespan);
    return data;
  };

  function toFixedValueLength(arr, len) {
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
    const len = Math.max((model.price || []).length, (model.quantity || []).length);
    for (let i = len; i--;) {
      if (model.price[i] > 0 || model.quantity[i] > 0) {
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
