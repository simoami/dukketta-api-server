module.exports = (FlowGrowth) => {


  FlowGrowth.mapDataToModel = (data) => {
    if (!data) {
      return data;
    }
    const model = {};
    model.priceGrowthValues = data.priceGrowthValues || [];
    model.priceGrowthType = data.priceGrowthType || [];
    model.quantityGrowthValues = data.quantityGrowthValues || [];
    model.quantityGrowthType = data.quantityGrowthType || [];
    model.priceValues = data.priceValues || [];
    model.quantityValues = data.quantityValues || [];

    const timespan = getTimespan(model) * 12;
    model.priceGrowthValues = toFixedValueLength(model.priceGrowthValues, timespan);
    model.quantityGrowthValues = toFixedValueLength(model.quantityGrowthValues, timespan);
    model.priceGrowthType = toFixedTypeLength(model.priceGrowthType, timespan);
    model.quantityGrowthType = toFixedTypeLength(model.quantityGrowthType, timespan);
    model.priceValues = toFixedValueLength(model.priceValues, timespan);
    model.quantityValues = toFixedValueLength(model.quantityValues, timespan);
    return new FlowGrowth(model);
  };

  FlowGrowth.mapModelToData = (model) => {
    if (!model) {
      return model;
    }
    const timespan = getTimespan(model) * 12;
    const data = {};

    data.priceGrowthValues = toFixedValueLength(model.priceGrowthValues, timespan);
    data.quantityGrowthValues = toFixedValueLength(model.quantityGrowthValues, timespan);
    data.priceGrowthType = toFixedTypeLength(model.priceGrowthType, timespan);
    data.quantityGrowthType = toFixedTypeLength(model.quantityGrowthType, timespan);
    return data;
  };

  FlowGrowth.regenerateValues = (data, unitPrice, initialQuantity) => {

    const priceArray = [];
    const quantityArray = [];

    data.priceGrowthValues.forEach((v, index) => {

      const priceGrowth = data.priceGrowthValues[index];
      const quantityGrowth = data.quantityGrowthValues[index];
      const priceGrowthType = data.priceGrowthType[index];
      const quantityGrowthType = data.quantityGrowthType[index];

      const priorPrice = index === 0 ? (unitPrice || 0) : priceArray[index - 1];
      const priorQuantity = index === 0 ? (initialQuantity || 0) : quantityArray[index - 1];
      const price = priceGrowthType === 'percent' ? Math.round(priorPrice * (100 + priceGrowth)) / 100 : priorPrice + priceGrowth;
      const quantity = quantityGrowthType === 'percent' ? Math.round(priorQuantity * (100 + quantityGrowth)) / 100 : priorQuantity + quantityGrowth;

      priceArray.push(price);
      quantityArray.push(quantity);
    });
    data.priceValues = priceArray;
    data.quantityValues = quantityArray;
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

  function toFixedTypeLength(arr, len, value = 'percent') {
    const delta = len - arr.length;
    let newArr;
    if (delta < 0) {
      newArr = arr.slice(0, len);
    } else {
      newArr = arr.concat(getZeroArray(delta).fill(value));
    }
    return newArr;
  }

  function maxLen(model) {
    const len = Math.max((model.priceGrowthValues || []).length, (model.quantityGrowthValues || []).length);
    for (let i = len; i--;) {
      if (model.priceGrowthValues[i] > 0 || model.quantityGrowthValues[i] > 0) {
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
