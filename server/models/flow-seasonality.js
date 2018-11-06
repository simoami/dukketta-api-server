module.exports = (FlowSeasonality) => {


  FlowSeasonality.mapDataToModel = (data) => {
    if (!data) {
      return data;
    }
    const model = {};
    model.seasonality = data.seasonality || [];

    return new FlowSeasonality(model);
  };

  FlowSeasonality.mapModelToData = (model) => {
    if (!model) {
      return model;
    }
    const data = {};

    data.seasonality = model.seasonality;
    return data;
  };

};
